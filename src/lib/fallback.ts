import { REFERENCE_SOLUTION_TEXT } from './conceptCard';
import {
  AiTurnDecision,
  MAX_TURNS,
  RunState,
} from './tutorEngine';

function isOffTopic(text: string): boolean {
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
  const text = learnerInput.toLowerCase();

  // Check if the learner's response contains the key trace elements
  const hasMid4 = /\b4\b/.test(text) && /\b23\b/.test(text);
  const hasMid6 = /\b6\b/.test(text) && /\b38\b/.test(text);
  const hasMid5 = /\b5\b/.test(text) && /\b31\b/.test(text);
  const hasLowHighUpdate =
    /low\s*=\s*5|low\s+to\s+5/.test(text) &&
    /high\s*=\s*5|high\s+to\s+5/.test(text);
  const hasThreeInspected =
    /\b(3|three)\s+(middle|elements|iterations|checks|steps|comparisons)\b/i.test(
      text
    ) || /inspected\s*[:=]?\s*(3|three)\b/i.test(text);
  const isLinearScan =
    /one by one|linear|3,\s*8,\s*12|6 elements|9 items/i.test(text);

  if (
    hasMid4 &&
    hasMid6 &&
    hasMid5 &&
    hasLowHighUpdate &&
    hasThreeInspected &&
    !isLinearScan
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
      classification: hasMid4 ? 'partial' : isOffTopic(text) ? 'off_topic' : 'incorrect',
      detectedGap: 'Incomplete Binary Search boundary and mid-index trace',
      action: 'reveal_solution',
      tutorMessage: `[Fallback Mode — AI Provider Unavailable] We have reached the final turn. Here is the complete worked solution:\n\n${REFERENCE_SOLUTION_TEXT}`,
      summaryExplanation:
        'The complete Binary Search trace was not completed within 3 turns, so the worked solution was provided.',
      nextStep:
        'Review how low and high update after each comparison, then start a new run to practice tracing from index 0 to 8.',
    };
  }

  if (isOffTopic(text)) {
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
  if (nextHintNumber === 1) {
    return {
      classification: isLinearScan ? 'incorrect' : hasMid4 ? 'partial' : 'incorrect',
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
    classification: hasMid4 ? 'partial' : 'incorrect',
    detectedGap: 'Missing updated low/high boundaries for iterations 2 and 3',
    action: 'give_hint',
    tutorMessage:
      '[Fallback Mode — AI Provider Unavailable] Hint 2: Since array[4] = 23 is smaller than 31, discard the left half by setting low = 5 (keeping high = 8). Now compute the next mid index and continue until you find 31.',
    summaryExplanation: null,
    nextStep: null,
  };
}
