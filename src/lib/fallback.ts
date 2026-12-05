import { REFERENCE_SOLUTION_TEXT } from './conceptCard';
import { AiTurnDecision, MAX_TURNS, RunState } from './tutorEngine';

function isLinearScanText(text: string): boolean {
  return /one by one|linear|3,\s*8,\s*12|6 elements|9 items/i.test(text);
}

function isHelpRequest(text: string): boolean {
  const offTopicSubject =
    /\b(weather|history|homework|poem|cats?|dogs?|cricket|football|recipe|movie|joke|song|essay|story)\b/i;
  if (offTopicSubject.test(text)) {
    return false;
  }
  return /^(?:please\s+)?help(?:\s+me)?[.!?]?$|\b(i'?m\s+stuck|i\s+am\s+stuck|don'?t\s+know(\s+(how|where))?|don'?t\s+understand|confused|not\s+clear|where\s+do\s+i\s+start|how\s+do\s+i\s+start|need\s+(a\s+)?(help|hint)|give\s+(me\s+)?a\s+hint|guide\s+me|explain(\s+this|\s+how)?)\b/i.test(
    text.trim()
  );
}

function isOffTopic(text: string): boolean {
  if (isHelpRequest(text)) {
    return false;
  }
  const domainPattern =
    /\b(binary|search|low|high|mid|middle|array|index|indices|target|half|halves|element|elements|sorted|iter|iteration|iterations|step|steps|floor|31|23|38|56|42|17|12|left|right|compare|comparison|inspect|inspected)\b/i;
  return !domainPattern.test(text);
}

function hasSequentialTraceOrder(combinedText: string): boolean {
  const traceText = combinedText
    .replace(
      /\[\s*3\s*,\s*8\s*,\s*12\s*,\s*17\s*,\s*23\s*,\s*31\s*,\s*38\s*,\s*42\s*,\s*56\s*\]/g,
      ' '
    )
    .replace(/\(\s*attempt\s*#\d+\s*\)/gi, ' ')
    .replace(/\btarget\s*(?:element\s*)?(?:is|=|:)?\s*31\b/gi, ' ');

  if (
    /(?:mid|index)\s*(?:=|:|is)?\s*5\b[^.\n;]{0,20}\b31\b[\s\S]*(?:mid|index)\s*(?:=|:|is)?\s*6\b[^.\n;]{0,20}\b38\b/i.test(
      traceText
    )
  ) {
    return false;
  }

  const m23 = /\b23\b/.exec(traceText);
  const m38 = /\b38\b/.exec(traceText);
  if (!m23 || !m38 || m23.index >= m38.index) {
    return false;
  }

  const after38 = traceText.slice(m38.index + 2);
  if (!/\b31\b/.test(after38)) {
    return false;
  }

  const mid6BeforeMid4 =
    /\bmid\b[^.\n;]{0,12}\b6\b[\s\S]*\bmid\b[^.\n;]{0,12}\b4\b/i.test(traceText);
  if (mid6BeforeMid4) {
    return false;
  }

  return /\b4\b[\s\S]*\b6\b[\s\S]*\b5\b/.test(traceText);
}

interface TraceAssessment {
  isCompleteValid: boolean;
  hasInitialBounds: boolean;
  hasMid4: boolean;
  hasMid6: boolean;
  hasMid5: boolean;
  hasLowHighUpdate: boolean;
  hasThreeInspected: boolean;
  hasFinalIndex5: boolean;
  hasValidSequence: boolean;
  hasWrongBoundaryUpdate: boolean;
  hasWrongComparison: boolean;
}

function assessTraceText(
  textToInspect: string,
  currentLower: string,
  isLinearScan: boolean
): TraceAssessment {
  const hasInitialBounds =
    (/\blow\b[^.\n;]{0,25}\b0\b/i.test(textToInspect) &&
      /\bhigh\b[^.\n;]{0,25}\b8\b/i.test(textToInspect)) ||
    /\|\s*0\s*\|\s*8\s*\|\s*4\s*\|\s*23\b/.test(textToInspect) ||
    /\b0\s*,\s*8\s*,\s*(?:mid|4)\b/i.test(textToInspect);

  const hasMid4 = /\b4\b/.test(textToInspect) && /\b23\b/.test(textToInspect);
  const hasMid6 = /\b6\b/.test(textToInspect) && /\b38\b/.test(textToInspect);
  const hasMid5 = /\b5\b/.test(textToInspect) && /\b31\b/.test(textToInspect);

  const hasLowUpdate5 =
    /\blow\b[^.\n;]{0,30}(?:=|:|->|to|becomes|set\s+to|updated\s+to|is)\s*5\b/i.test(
      textToInspect
    ) || /\|\s*5\s*\|\s*8\s*\|\s*6\s*\|\s*38\b/.test(textToInspect);
  const hasHighUpdate5 =
    /\bhigh\b[^.\n;]{0,30}(?:=|:|->|to|becomes|set\s+to|updated\s+to|is)\s*5\b/i.test(
      textToInspect
    ) || /\|\s*5\s*\|\s*5\s*\|\s*5\s*\|\s*31\b/.test(textToInspect);
  const hasLowHighUpdate = hasLowUpdate5 && hasHighUpdate5;

  const hasThreeInspected =
    /\b(3|three)\s+(middle\s+)?(elements?|items?|values?|mids?|iterations?|checks?|steps?|comparisons?|inspections?)\b/i.test(
      textToInspect
    ) ||
    /\b(inspected|checked|comparisons?|iterations?)\s*[:=\-]?\s*(3|three)\b/i.test(
      textToInspect
    );
  const hasFinalIndex5 =
    /(?:final\s+index|found\s+at\s+index|index)\s*(?:is|=|:|at)?\s*5\b/i.test(
      textToInspect
    ) || /\|\s*5\s*\|\s*5\s*\|\s*5\s*\|\s*31\b/.test(textToInspect);

  const hasWrongBoundaryUpdate =
    /\blow\s*(?:=|:|(?:is\s+)?(?:set|updated)?\s*to|becomes)\s*[1-46-9]\b/i.test(
      currentLower
    ) ||
    /\bhigh\s*(?:=|:|(?:is\s+)?(?:set|updated)?\s*to|becomes)\s*[0-4679]\b/i.test(
      currentLower
    );
  const hasWrongComparison =
    /\b31\s*(?:<|is\s+smaller|is\s+less)\s*(?:than\s+)?23\b|\b23\s*(?:>|is\s+greater|is\s+bigger|is\s+larger)\s*(?:than\s+)?31\b/i.test(
      currentLower
    ) ||
    /\b31\s*(?:>|is\s+greater|is\s+bigger|is\s+larger)\s*(?:than\s+)?38\b|\b38\s*(?:<|is\s+smaller|is\s+less)\s*(?:than\s+)?31\b/i.test(
      currentLower
    );
  const hasWrongFinalIndex =
    /\b(final|found\s+at)\s+index\s*(?:is|=|:)?\s*[0-46-9]\b/i.test(currentLower);
  const hasWrongCount =
    /\b(1|2|4|5|6|7|8|9|one|two|four|five|six|seven|eight|nine)\s+(middle\s+)?(elements?|items?|mids?|iterations?|comparisons?)\s*(inspected|checked)\b/i.test(
      currentLower
    ) ||
    /\b(inspected|checked)\s*[:=]?\s*(1|2|4|5|6|7|8|9|one|two|four|five|six|seven|eight|nine)\b/i.test(
      currentLower
    );

  const hasValidSequence = hasSequentialTraceOrder(textToInspect);

  const isCompleteValid =
    hasInitialBounds &&
    hasMid4 &&
    hasMid6 &&
    hasMid5 &&
    hasLowHighUpdate &&
    hasThreeInspected &&
    hasFinalIndex5 &&
    hasValidSequence &&
    !isLinearScan &&
    !hasWrongBoundaryUpdate &&
    !hasWrongComparison &&
    !hasWrongFinalIndex &&
    !hasWrongCount;

  return {
    isCompleteValid,
    hasInitialBounds,
    hasMid4,
    hasMid6,
    hasMid5,
    hasLowHighUpdate,
    hasThreeInspected,
    hasFinalIndex5,
    hasValidSequence,
    hasWrongBoundaryUpdate,
    hasWrongComparison,
  };
}

/**
 * Deterministic fallback used ONLY when the Generative AI provider is
 * unavailable or fails (network error, quota/rate limit, timeout).
 * Evaluates the current submission independently first (so prior mistakes never poison
 * a corrected Turn 2/3 trace), then checks cumulative turns if needed.
 */
export function evaluateWithFallback(
  state: RunState,
  learnerInput: string
): AiTurnDecision {
  const nextTurn = state.turnCount + 1;
  const currentLower = learnerInput.toLowerCase();
  const isLinearScan = isLinearScanText(currentLower);

  // 1. Evaluate current submission on its own first
  const currentOnly = assessTraceText(currentLower, currentLower, isLinearScan);

  // 2. If incomplete, also evaluate cumulative valid prior turns + current turn
  const priorLearnerText = state.messages
    .filter((m) => m.role === 'learner' && !isLinearScanText(m.content))
    .map((m) => m.content)
    .join('\n')
    .toLowerCase();

  const effective =
    !currentOnly.isCompleteValid && priorLearnerText
      ? assessTraceText(
          `${priorLearnerText}\n${currentLower}`,
          currentLower,
          isLinearScan
        )
      : currentOnly;

  if (effective.isCompleteValid) {
    return {
      classification: 'correct',
      detectedGap: null,
      action: 'accept_correct',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Excellent work! You clearly traced all three middle indices (4 → 6 → 5), explained the low = 5 and high = 5 boundary updates, and located target 31 at index 5 after inspecting 3 middle elements.',
      summaryExplanation:
        'You demonstrated a complete understanding of Binary Search by starting with low = 0 and high = 8, tracing the mid sequence (4, 6, 5), correctly updating low and high to discard half the array each time, and identifying index 5 after 3 comparisons.',
      nextStep:
        'Try tracing Binary Search on the same array for an absent target (such as 25) to practice how the loop stops cleanly when low > high.',
    };
  }

  if (nextTurn >= MAX_TURNS) {
    return {
      classification: effective.hasMid4
        ? 'partial'
        : isOffTopic(currentLower)
          ? 'off_topic'
          : 'incorrect',
      detectedGap: 'Incomplete Binary Search boundary and mid-index trace',
      action: 'reveal_solution',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] We have reached the final turn. Let us walk through the complete solution step by step so everything clicks:\n\n${REFERENCE_SOLUTION_TEXT}`,
      summaryExplanation:
        'The complete 3-iteration Binary Search trace (including boundary updates and total inspected elements) was not finished within the 3-turn limit, so the full worked explanation was provided.',
      nextStep:
        'Read each "Why update?" step in the worked solution above, then start a new run and try explaining Iteration 1 (low = 0, high = 8, mid = 4) in your own words.',
    };
  }

  if (isOffTopic(currentLower)) {
    return {
      classification: 'off_topic',
      detectedGap: 'Off-topic response',
      action: 'redirect',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Let us stay focused on the Binary Search problem. Please explain how low, high, and mid narrow down the sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] to find 31.',
      summaryExplanation: null,
      nextStep: null,
    };
  }

  const nextHintNumber = state.hintsUsed + 1;

  if (effective.hasWrongComparison || effective.hasWrongBoundaryUpdate) {
    return {
      classification: 'partial',
      detectedGap: 'Incorrect comparison or boundary update arithmetic',
      action: 'give_hint',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] Hint ${nextHintNumber}: Check your boundary update rule carefully. Because the array is sorted ascending: if array[mid] < 31, everything up to mid is too small, so set low = mid + 1; if array[mid] > 31, everything from mid onward is too large, so set high = mid - 1.`,
      summaryExplanation: null,
      nextStep: null,
    };
  }

  if (effective.hasMid4 && !effective.hasMid6) {
    return {
      classification: 'partial',
      detectedGap: 'Missing explicit low/high boundary updates and subsequent iterations',
      action: 'give_hint',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] Hint ${nextHintNumber}: Great start identifying the first middle index mid = 4 (array[4] = 23)! Because 31 > 23, indices 0..4 are too small — explicitly state how low and high update (low = mid + 1, keeping high = 8), then compute the next middle index with floor((low + high) / 2) and continue to 31.`,
      summaryExplanation: null,
      nextStep: null,
    };
  }

  if (
    effective.hasMid4 &&
    effective.hasMid6 &&
    (!effective.hasMid5 ||
      !effective.hasThreeInspected ||
      !effective.hasLowHighUpdate ||
      !effective.hasInitialBounds ||
      !effective.hasValidSequence)
  ) {
    return {
      classification: 'partial',
      detectedGap:
        'Missing initial bounds, iteration order, final boundary update, or inspected count',
      action: 'give_hint',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] Hint ${nextHintNumber}: You are very close! Make sure your explanation clearly states: (1) initial low = 0 and high = 8, (2) the exact order of mid indices (4, then 6, then the final mid), (3) high = mid - 1 after comparing 38 with 31, and (4) both the final index and total middle elements inspected.`,
      summaryExplanation: null,
      nextStep: null,
    };
  }

  if (nextHintNumber === 1) {
    return {
      classification: 'incorrect',
      detectedGap: isLinearScan
        ? 'Described linear scan instead of halving the search range'
        : 'Missing initial middle-index calculation and comparison',
      action: 'give_hint',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Hint 1: Instead of checking elements one by one from left to right, Binary Search jumps straight to the middle! Start with low = 0 and high = 8, compute mid = floor((low + high) / 2), and compare array[mid] with 31. Which index and value do you inspect first?',
      summaryExplanation: null,
      nextStep: null,
    };
  }

  return {
    classification: 'incorrect',
    detectedGap: 'Missing updated low/high boundaries for iterations 2 and 3',
    action: 'give_hint',
    tutorMessage:
      '[Fallback Mode — AI Provider Unavailable] Hint 2: After checking mid = 4 (array[4] = 23), we see 31 > 23, so we discard the entire left half by updating low = 5 (while high remains 8). Now compute the new middle index between 5 and 8 and trace until you land on 31!',
    summaryExplanation: null,
    nextStep: null,
  };
}
