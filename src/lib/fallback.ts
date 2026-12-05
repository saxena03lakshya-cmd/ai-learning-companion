import { REFERENCE_SOLUTION_TEXT } from './conceptCard';
import {
  AiTurnDecision,
  MAX_TURNS,
  RunState,
} from './tutorEngine';

function isLinearScanText(text: string): boolean {
  return /one by one|linear|3,\s*8,\s*12|6 elements|9 items/i.test(text);
}

function isHelpRequest(text: string): boolean {
  const offTopicSubject =
    /\b(weather|history|homework|poem|cats?|dogs?|cricket|football|recipe|movie|joke|song|essay|story)\b/i;
  if (offTopicSubject.test(text)) {
    return false;
  }
  return /^(?:please\s+)?help(?:\s+me)?[.!?]?$|\b(i'?m\s+stuck|i\s+am\s+stuck|don'?t\s+know\s+(how|where)|where\s+do\s+i\s+start|how\s+do\s+i\s+start|need\s+(a\s+)?(help|hint)|give\s+(me\s+)?a\s+hint|guide\s+me)\b/i.test(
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

/**
 * Deterministic fallback used ONLY when the Generative AI provider is
 * unavailable or fails (network error, quota/rate limit, timeout).
 * Every response is clearly labelled [Fallback Mode].
 */
export function evaluateWithFallback(
  state: RunState,
  learnerInput: string
): AiTurnDecision {
  const nextTurn = state.turnCount + 1;
  const currentLower = learnerInput.toLowerCase();

  // Combine valid prior learner contributions with current turn for cumulative tracing
  const priorLearnerText = state.messages
    .filter((m) => m.role === 'learner' && !isLinearScanText(m.content))
    .map((m) => m.content)
    .join('\n')
    .toLowerCase();
  const combinedText = priorLearnerText
    ? `${priorLearnerText}\n${currentLower}`
    : currentLower;

  const isLinearScan = isLinearScanText(currentLower);

  // Key trace checkpoints
  const hasMid4 = /\b4\b/.test(combinedText) && /\b23\b/.test(combinedText);
  const hasMid6 = /\b6\b/.test(combinedText) && /\b38\b/.test(combinedText);
  const hasMid5 = /\b5\b/.test(combinedText) && /\b31\b/.test(combinedText);
  const hasLowUpdate5 =
    /\blow\b[^.\n;]{0,20}(?:=|:|->|to|becomes|set\s+to|updated\s+to|is)\s*5\b/i.test(
      combinedText
    );
  const hasHighUpdate5 =
    /\bhigh\b[^.\n;]{0,20}(?:=|:|->|to|becomes|set\s+to|updated\s+to|is)\s*5\b/i.test(
      combinedText
    );
  const hasLowHighUpdate = hasLowUpdate5 && hasHighUpdate5;

  const hasThreeInspected =
    /\b(3|three)\s+(middle\s+)?(elements?|items?|values?|mids?|iterations?|checks?|steps?|comparisons?|inspections?)\b/i.test(
      combinedText
    ) ||
    /\b(inspected|checked|comparisons?|iterations?)\s*[:=\-]?\s*(3|three)\b/i.test(
      combinedText
    );

  // Explicit contradictions (wrong final index or wrong inspected count)
  const hasWrongFinalIndex =
    /\b(final|found\s+at)\s+index\s*(?:is|=|:)?\s*[0-46-9]\b/i.test(currentLower);
  const hasWrongCount =
    /\b(1|2|4|5|6|7|8|9|one|two|four|five|six|seven|eight|nine)\s+(middle\s+)?(elements?|items?|mids?|iterations?|comparisons?)\s*(inspected|checked)\b/i.test(
      currentLower
    ) ||
    /\b(inspected|checked)\s*[:=]?\s*(1|2|4|5|6|7|8|9|one|two|four|five|six|seven|eight|nine)\b/i.test(
      currentLower
    );

  if (
    hasMid4 &&
    hasMid6 &&
    hasMid5 &&
    hasLowHighUpdate &&
    hasThreeInspected &&
    !isLinearScan &&
    !hasWrongFinalIndex &&
    !hasWrongCount
  ) {
    return {
      classification: 'correct',
      detectedGap: null,
      action: 'accept_correct',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Great job! You accurately traced all three middle indices (4, 6, 5), the boundary updates, and found target 31 at index 5 after inspecting 3 middle elements.',
      summaryExplanation:
        'You demonstrated the complete Binary Search trace with the correct mid sequence (4, 6, 5), boundary updates, and final index 5.',
      nextStep:
        'Try tracing Binary Search on the same array for an absent target (like 25) to practice the termination condition (low > high).',
    };
  }

  if (nextTurn >= MAX_TURNS) {
    return {
      classification: hasMid4
        ? 'partial'
        : isOffTopic(currentLower)
          ? 'off_topic'
          : 'incorrect',
      detectedGap: 'Incomplete Binary Search boundary and mid-index trace',
      action: 'reveal_solution',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] We have reached the final turn. Here is the complete worked solution:\n\n${REFERENCE_SOLUTION_TEXT}`,
      summaryExplanation:
        'The complete Binary Search trace was not completed within 3 turns, so the worked solution was provided.',
      nextStep:
        'Review how low and high update after each comparison, then start a new run to practice tracing from index 0 to 8.',
    };
  }

  if (isOffTopic(currentLower)) {
    return {
      classification: 'off_topic',
      detectedGap: 'Off-topic response',
      action: 'redirect',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Let us stay focused on the Binary Search practice problem. Please trace how low, high, and mid locate 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56].',
      summaryExplanation: null,
      nextStep: null,
    };
  }

  const nextHintNumber = state.hintsUsed + 1;

  // Tailored progressive hints based on what the learner already showed
  if (hasMid4 && !hasMid6) {
    return {
      classification: 'partial',
      detectedGap: 'Missing explicit low/high boundary updates and subsequent iterations',
      action: 'give_hint',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] Hint ${nextHintNumber}: Good start identifying mid = 4 (array[4] = 23). Now explicitly update low = mid + 1 while keeping high = 8, then calculate the next middle index and compare its value with 31.`,
      summaryExplanation: null,
      nextStep: null,
    };
  }

  if (hasMid4 && hasMid6 && (!hasMid5 || !hasThreeInspected || !hasLowHighUpdate)) {
    return {
      classification: 'partial',
      detectedGap: 'Missing final boundary update, final iteration, or middle-element count',
      action: 'give_hint',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] Hint ${nextHintNumber}: You traced the earlier comparisons well. Remember to update high = mid - 1 when array[mid] > 31, trace the final mid check, and state both the final index and total number of middle elements inspected.`,
      summaryExplanation: null,
      nextStep: null,
    };
  }

  if (nextHintNumber === 1) {
    return {
      classification: isLinearScan ? 'incorrect' : 'incorrect',
      detectedGap: isLinearScan
        ? 'Described linear scan instead of halving the search range'
        : 'Missing initial middle-index calculation and comparison',
      action: 'give_hint',
      tutorMessage:
        '[Fallback Mode — AI Provider Unavailable] Hint 1: Binary Search does not check elements one by one. Start with low = 0 and high = 8, calculate mid = floor((low + high) / 2), and compare array[mid] with 31. What do you get?',
      summaryExplanation: null,
      nextStep: null,
    };
  }

  return {
    classification: 'incorrect',
    detectedGap: 'Missing updated low/high boundaries for iterations 2 and 3',
    action: 'give_hint',
    tutorMessage:
      '[Fallback Mode — AI Provider Unavailable] Hint 2: Since array[4] = 23 is smaller than 31, discard the left half by setting low = 5 (keeping high = 8). Now compute the next mid index and trace the remaining iterations until 31 is found.',
    summaryExplanation: null,
    nextStep: null,
  };
}
