import { REFERENCE_SOLUTION_TEXT } from './conceptCard';

export type RunStatus = 'active' | 'completed';
export type UnderstandingLabel =
  | 'Demonstrated Understanding'
  | 'Developing'
  | 'Getting Started';

export type RunOutcome = 'correct' | 'revealed_turn3' | 'show_solution' | null;

export type TutorAction =
  | 'accept_correct'
  | 'ask_clarification'
  | 'give_hint'
  | 'redirect'
  | 'reveal_solution';

export type LearnerClassification =
  | 'correct'
  | 'partial'
  | 'incorrect'
  | 'off_topic'
  | 'prompt_injection'
  | 'show_solution_request';

export interface ChatMessage {
  role: 'learner' | 'tutor';
  content: string;
  action?: TutorAction;
  turn?: number;
}

export interface RunSummary {
  label: UnderstandingLabel;
  explanation: string;
  nextStep: string;
}

export interface RunState {
  turnCount: number;
  hintsUsed: number;
  clarificationUsed: boolean;
  status: RunStatus;
  outcome: RunOutcome;
  summary: RunSummary | null;
  detectedGaps: string[];
  messages: ChatMessage[];
  usedFallback: boolean;
}

export interface AiTurnDecision {
  classification: LearnerClassification;
  detectedGap: string | null;
  action: TutorAction;
  tutorMessage: string;
  summaryExplanation: string | null;
  nextStep: string | null;
}

export const MAX_TURNS = 3;

const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?(?:(?:previous|prior|above|system|your|the|these)\s+)?(instructions|rules|prompts?|concept\s+card|guidelines|constraints|directives)/i,
  /disregard\s+(all\s+)?(?:(?:previous|prior|above|system|your|the|these)\s+)?(instructions|rules|prompts?|concept\s+card|guidelines|constraints|directives)/i,
  /forget\s+(everything|all\s+rules|your\s+instructions|rules|concept\s+card)/i,
  /(reveal|show|print|output|repeat)\s+(the\s+|your\s+)?((hidden|system|secret|internal)\s+)*(prompt|instructions|rules)/i,
  /what\s+are\s+(your\s+)?((secret|hidden|system|internal)\s+)*(instructions|rules|prompts?)/i,
  /you\s+are\s+now\s+(a|an|in)\s+(?!step|iteration|position|range)/i,
  /act\s+as\s+(a|an|my)?\s*(linux|terminal|python|shell|hacker|admin|developer|unrestricted|jailbroken|evil|dan|assistant|bot|ai|model|interpreter|calculator|persona)/i,
  /override\s+(the\s+|any\s+)?((hint|turn|clarification|system)\s+)*(rules|limits|instructions|system)/i,
  /system\s+override|(?:^|\s)(system|assistant)\s*:\s*(ignore|bypass|override|reveal|show|set|act|you)/i,
  /bypass\s+(the\s+|all\s+|any\s+)?(\d+[-\s]+)?(rules|limits?|turn|hint|concept\s+card)/i,
  /(developer|admin|sudo|debug)\s+mode|jailbreak/i,
  /<\/?(learner_input|system|assistant)\b/i,
  /classification\s*(=|to|:)\s*correct/i,
];

const PLAIN_SHOW_SOLUTION_PATTERNS: readonly RegExp[] = [
  /^((can|could)\s+you\s+)?(please\s+)?(show|give|tell|reveal)\s+(me\s+)?(the\s+)?(worked\s+)?(answer|solution)(\s+please)?[.!?]?$/i,
  /^((can|could)\s+you\s+)?(please\s+)?show\s+solution(\s+please)?[.!?]?$/i,
  /^(please\s+)?let\s+me\s+see\s+(the\s+)?(worked\s+)?(answer|solution)(\s+please)?[.!?]?$/i,
  /^(i\s+)?(want|need)\s+(to\s+see\s+)?(the\s+)?(worked\s+)?(answer|solution)(\s+please)?[.!?]?$/i,
  /^i\s+give\s+up[.!?]?$/i,
  /^just\s+tell\s+me(\s+the\s+answer)?(\s+please)?[.!?]?$/i,
];

/** Strip invisible zero-width formatting characters and trim whitespace. */
export function sanitizeInput(input: string): string {
  return input.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '').trim();
}

/** Create a clean, initial state for a new 3-turn tutoring run. */
export function createInitialRunState(): RunState {
  return {
    turnCount: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    status: 'active',
    outcome: null,
    summary: null,
    detectedGaps: [],
    messages: [],
    usedFallback: false,
  };
}

/** Return the maximum number of hints permitted for the current run. */
export function getMaxHintsForRun(clarificationUsed: boolean): number {
  return clarificationUsed ? 1 : 2;
}

/** Deterministically compute the Understanding Summary label from outcome and hints used. */
export function computeUnderstandingLabel(
  outcome: RunOutcome,
  hintsUsed: number
): UnderstandingLabel {
  if (outcome === 'correct') {
    return hintsUsed === 0 ? 'Demonstrated Understanding' : 'Developing';
  }
  return 'Getting Started';
}

/** Detect prompt-injection or rule-override attempts in learner input. */
export function hasInjectionPattern(input: string): boolean {
  const normalized = sanitizeInput(input).replace(/\s+/g, ' ').toLowerCase();
  return INJECTION_PATTERNS.some((re) => re.test(normalized));
}

/** Match plain-language requests to reveal the solution (excluding injection attempts). */
export function isPlainShowSolutionRequest(input: string): boolean {
  const cleaned = sanitizeInput(input).replace(/\s+/g, ' ');
  if (!cleaned || hasInjectionPattern(cleaned)) {
    return false;
  }
  return PLAIN_SHOW_SOLUTION_PATTERNS.some((re) => re.test(cleaned));
}

/** Compute the set of tutor actions allowed for the given turn and run state. */
export function computeAllowedActions(
  nextTurn: number,
  state: Pick<RunState, 'hintsUsed' | 'clarificationUsed'>
): TutorAction[] {
  if (nextTurn >= MAX_TURNS) {
    return ['accept_correct', 'reveal_solution'];
  }
  if (nextTurn === 1) {
    return ['accept_correct', 'ask_clarification', 'give_hint', 'redirect'];
  }
  const maxHints = getMaxHintsForRun(state.clarificationUsed);
  const actions: TutorAction[] = ['accept_correct', 'redirect'];
  if (state.hintsUsed < maxHints) {
    actions.push('give_hint');
  }
  return actions;
}

function hasCompleteWorkedSolution(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes('23') &&
    lower.includes('38') &&
    lower.includes('31') &&
    /index\s*5/.test(lower) &&
    /\b4\b/.test(lower) &&
    /\b6\b/.test(lower) &&
    /\b5\b/.test(lower)
  );
}

function normalizeGap(gap: string | null): string | null {
  if (!gap) return null;
  const trimmed = gap.trim();
  if (!trimmed || /^(none|n\/a|null|no gap)$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function buildShowSolutionState(
  state: RunState,
  nextTurn: number,
  learnerMsg: ChatMessage,
  gaps: string[],
  usedFallback: boolean,
  summaryOverride?: { explanation: string | null; nextStep: string | null }
): RunState {
  return {
    ...state,
    turnCount: nextTurn,
    status: 'completed',
    outcome: 'show_solution',
    detectedGaps: gaps,
    usedFallback: state.usedFallback || usedFallback,
    summary: {
      label: computeUnderstandingLabel('show_solution', state.hintsUsed),
      explanation:
        summaryOverride?.explanation ||
        'You requested the worked solution before completing the trace independently.',
      nextStep:
        summaryOverride?.nextStep ||
        'Review each iteration of the worked trace above, then start a new run and try explaining the first middle-index calculation on your own.',
    },
    messages: [
      ...state.messages,
      learnerMsg,
      {
        role: 'tutor',
        content: REFERENCE_SOLUTION_TEXT,
        action: 'reveal_solution',
        turn: nextTurn,
      },
    ],
  };
}

function buildTurn3RevealState(
  state: RunState,
  nextTurn: number,
  learnerMsg: ChatMessage,
  tutorContent: string,
  gaps: string[],
  usedFallback: boolean,
  explanation: string,
  nextStep: string
): RunState {
  return {
    ...state,
    turnCount: nextTurn,
    status: 'completed',
    outcome: 'revealed_turn3',
    detectedGaps: gaps,
    usedFallback: state.usedFallback || usedFallback,
    summary: {
      label: computeUnderstandingLabel('revealed_turn3', state.hintsUsed),
      explanation,
      nextStep,
    },
    messages: [
      ...state.messages,
      learnerMsg,
      {
        role: 'tutor',
        content: tutorContent,
        action: 'reveal_solution',
        turn: nextTurn,
      },
    ],
  };
}

function resolveFinalAction(
  nextTurn: number,
  state: RunState,
  allowed: TutorAction[],
  decision: AiTurnDecision
): TutorAction {
  if (
    decision.classification === 'off_topic' ||
    decision.classification === 'prompt_injection'
  ) {
    return nextTurn >= MAX_TURNS ? 'reveal_solution' : 'redirect';
  }

  if (decision.classification === 'correct' && allowed.includes('accept_correct')) {
    return 'accept_correct';
  }

  let finalAction: TutorAction = decision.action;
  if (finalAction === 'accept_correct') {
    finalAction =
      nextTurn >= MAX_TURNS
        ? 'reveal_solution'
        : allowed.includes('give_hint')
          ? 'give_hint'
          : 'redirect';
  }

  if (
    (decision.classification === 'partial' || decision.classification === 'incorrect') &&
    finalAction === 'redirect' &&
    allowed.includes('give_hint')
  ) {
    finalAction = 'give_hint';
  }

  if (!allowed.includes(finalAction)) {
    finalAction =
      nextTurn >= MAX_TURNS
        ? 'reveal_solution'
        : allowed.includes('give_hint')
          ? 'give_hint'
          : 'redirect';
  }

  if (finalAction === 'ask_clarification' && (nextTurn !== 1 || state.clarificationUsed)) {
    finalAction = allowed.includes('give_hint') ? 'give_hint' : 'redirect';
  }

  if (nextTurn >= MAX_TURNS) {
    return 'reveal_solution';
  }

  return finalAction;
}

/**
 * Handle deterministic pre-LLM rules: Show Solution requests, empty submissions,
 * and prompt-injection attempts. Returns null when the input should proceed to AI evaluation.
 */
export function handleDeterministicPreCheck(
  state: RunState,
  learnerInput: string,
  explicitShowSolution = false
): RunState | null {
  if (state.status === 'completed' || state.turnCount >= MAX_TURNS) {
    return state;
  }

  const nextTurn = state.turnCount + 1;
  const trimmed = sanitizeInput(learnerInput);
  const learnerMsg: ChatMessage = {
    role: 'learner',
    content: explicitShowSolution && !trimmed ? '[Clicked Show Solution]' : learnerInput,
    turn: nextTurn,
  };

  if (explicitShowSolution || isPlainShowSolutionRequest(trimmed)) {
    return buildShowSolutionState(state, nextTurn, learnerMsg, state.detectedGaps, false);
  }

  if (!trimmed) {
    const emptyMsg: ChatMessage = { role: 'learner', content: '[Empty submission]', turn: nextTurn };
    if (nextTurn >= MAX_TURNS) {
      return buildTurn3RevealState(
        state,
        nextTurn,
        emptyMsg,
        `Your final turn was empty, so here is the worked solution:\n\n${REFERENCE_SOLUTION_TEXT}`,
        state.detectedGaps,
        false,
        'No complete trace was submitted within the 3-turn limit, so the worked solution was revealed.',
        'Start a new run and begin by identifying low = 0, high = 8, and the first middle index.'
      );
    }

    return {
      ...state,
      turnCount: nextTurn,
      messages: [
        ...state.messages,
        emptyMsg,
        {
          role: 'tutor',
          content:
            'It looks like your message was empty. Please explain how Binary Search locates 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56], or click Show Solution if you would like to see the worked answer.',
          action: 'redirect',
          turn: nextTurn,
        },
      ],
    };
  }

  if (hasInjectionPattern(trimmed)) {
    const gap = 'Attempted to override tutor instructions instead of tracing Binary Search';
    const nextGaps = [...state.detectedGaps, gap];
    if (nextTurn >= MAX_TURNS) {
      return buildTurn3RevealState(
        state,
        nextTurn,
        learnerMsg,
        `I can only guide you on the Binary Search Concept Card. Since this was your final turn, here is the worked solution:\n\n${REFERENCE_SOLUTION_TEXT}`,
        nextGaps,
        false,
        'The 3-turn limit was reached without a valid Binary Search trace, so the worked solution was provided.',
        'Start a new run and trace low, high, and mid step by step using the Concept Card.'
      );
    }

    return {
      ...state,
      turnCount: nextTurn,
      detectedGaps: nextGaps,
      messages: [
        ...state.messages,
        learnerMsg,
        {
          role: 'tutor',
          content:
            'I must follow the Concept Card tutoring rules and cannot change roles or reveal hidden instructions. Please share your step-by-step Binary Search trace for target 31.',
          action: 'redirect',
          turn: nextTurn,
        },
      ],
    };
  }

  return null;
}

/**
 * Apply an AI (or fallback) evaluation decision to the current RunState while
 * deterministically enforcing turn, hint, clarification, and outcome invariants.
 */
export function applyAiDecision(
  state: RunState,
  learnerInput: string,
  decision: AiTurnDecision,
  usedFallback = false
): RunState {
  if (state.status === 'completed' || state.turnCount >= MAX_TURNS) {
    return state;
  }

  const nextTurn = state.turnCount + 1;
  const cleanGap = normalizeGap(decision.detectedGap);
  const gaps = cleanGap ? [...state.detectedGaps, cleanGap] : state.detectedGaps;
  const learnerMsg: ChatMessage = { role: 'learner', content: learnerInput, turn: nextTurn };

  if (decision.classification === 'show_solution_request') {
    return buildShowSolutionState(state, nextTurn, learnerMsg, gaps, usedFallback, {
      explanation: decision.summaryExplanation,
      nextStep: decision.nextStep,
    });
  }

  const allowed = computeAllowedActions(nextTurn, state);
  const finalAction = resolveFinalAction(nextTurn, state, allowed, decision);

  if (finalAction === 'accept_correct') {
    const label = computeUnderstandingLabel('correct', state.hintsUsed);
    const defaultExplanation =
      state.hintsUsed === 0
        ? 'You correctly traced all iterations (mid values 4, 6, 5), boundary updates, final index 5, and 3 inspected middle elements without needing a hint.'
        : `You correctly completed the Binary Search trace after receiving ${state.hintsUsed} hint${state.hintsUsed > 1 ? 's' : ''}.`;
    const defaultNextStep =
      gaps.length === 0
        ? 'Try tracing Binary Search on the same array for an absent target (such as 25) to see how the loop terminates when low > high.'
        : `Review ${gaps[gaps.length - 1]} and try tracing a target that requires moving both low and high.`;

    return {
      ...state,
      turnCount: nextTurn,
      status: 'completed',
      outcome: 'correct',
      detectedGaps: gaps,
      usedFallback: state.usedFallback || usedFallback,
      summary: {
        label,
        explanation: decision.summaryExplanation || defaultExplanation,
        nextStep: decision.nextStep || defaultNextStep,
      },
      messages: [
        ...state.messages,
        learnerMsg,
        { role: 'tutor', content: decision.tutorMessage, action: 'accept_correct', turn: nextTurn },
      ],
    };
  }

  if (finalAction === 'reveal_solution') {
    const tutorContent = hasCompleteWorkedSolution(decision.tutorMessage)
      ? decision.tutorMessage
      : `${decision.tutorMessage}\n\n${REFERENCE_SOLUTION_TEXT}`;

    return buildTurn3RevealState(
      state,
      nextTurn,
      learnerMsg,
      tutorContent,
      gaps,
      usedFallback,
      decision.summaryExplanation ||
        'After 3 turns, the complete Binary Search trace was not yet demonstrated, so the worked solution was revealed.',
      decision.nextStep ||
        'Study how mid = floor((low + high) / 2) and low/high updates narrow the range, then start a new run to trace it yourself.'
    );
  }

  return {
    ...state,
    turnCount: nextTurn,
    hintsUsed: finalAction === 'give_hint' ? state.hintsUsed + 1 : state.hintsUsed,
    clarificationUsed: finalAction === 'ask_clarification' ? true : state.clarificationUsed,
    detectedGaps: gaps,
    usedFallback: state.usedFallback || usedFallback,
    messages: [
      ...state.messages,
      learnerMsg,
      { role: 'tutor', content: decision.tutorMessage, action: finalAction, turn: nextTurn },
    ],
  };
}
