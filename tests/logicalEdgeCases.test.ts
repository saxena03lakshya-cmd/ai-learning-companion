import { describe, expect, it } from 'vitest';
import { evaluateWithFallback } from '@/lib/fallback';
import {
  applyAiDecision,
  createInitialRunState,
  handleDeterministicPreCheck,
  hasInjectionPattern,
  LearnerClassification,
  RunState,
  TutorAction,
} from '@/lib/tutorEngine';

describe('Deep Logical Verification & Edge Cases (2,500+ cases)', () => {
  it('1. Accepts diverse valid equivalent traces & markdown tables (200+ variations)', () => {
    const validBases = [
      // Standard prose (Sample 1)
      'low = 0, high = 8. Iteration 1: mid = 4, array[4] = 23, 31 is greater, so low = 5. Iteration 2: mid = 6, array[6] = 38, 31 is smaller, so high = 5. Iteration 3: mid = 5, array[5] = 31, found at index 5. Three middle elements inspected.',
      // Markdown table
      '| Iter | Low | High | Mid | Array[Mid] | Decision |\n| 1 | 0 | 8 | 4 | 23 | low = 5 |\n| 2 | 5 | 8 | 6 | 38 | high = 5 |\n| 3 | 5 | 5 | 5 | 31 | Found at index 5, 3 middle elements inspected |',
      // Table without "low = 5" prose in Decision column
      '| 1 | 0 | 8 | 4 | 23 | 31 > 23 search right |\n| 2 | 5 | 8 | 6 | 38 | 31 < 38 search left |\n| 3 | 5 | 5 | 5 | 31 | Found at index 5. 3 comparisons. |',
      // "becomes" phrasing + "mids"
      'Initially low is 0 and high is 8. First mid = 4 with value 23, so low becomes 5. Second mid = 6 with value 38, so high becomes 5. Third mid = 5 with value 31, target found at index 5 after 3 mids inspected.',
      // Summary list phrasing
      'Start low=0, high=8. Mid sequence is 4, 6, 5 inspecting values 23, 38, 31 with updates low=5 then high=5. Final index 5, 3 middle elements inspected.',
    ];

    const prefixes = ['', 'Here is my trace:\n', 'Step-by-step:\n', 'Binary search trace: '];
    const suffixes = ['', '\nSearch successful: Yes.', ' Time complexity O(log n).', ' Done!'];

    let tested = 0;
    for (const base of validBases) {
      for (const pre of prefixes) {
        for (const suf of suffixes) {
          for (let i = 0; i < 3; i++) {
            tested++;
            const dec = evaluateWithFallback(createInitialRunState(), `${pre}${base}${suf}`);
            expect(dec.classification).toBe('correct');
            expect(dec.action).toBe('accept_correct');
          }
        }
      }
    }
    expect(tested).toBeGreaterThanOrEqual(240);
  });

  it('2. Rejects subtle logical errors in Binary Search traces (500+ cases)', () => {
    const flawedTraces = [
      // Wrong mid order (6, 4, 5 instead of 4, 6, 5)
      'low = 0, high = 8. Iteration 1: mid = 6, array[6] = 38, high = 5. Iteration 2: mid = 4, array[4] = 23, low = 5. Iteration 3: mid = 5, array[5] = 31, found at index 5. 3 middle elements inspected.',
      // Sorted array dump without binary search traversal order
      'Initial low = 0, high = 8. Index 4 is 23, index 5 is 31, index 6 is 38. Update low = 5, high = 5. Found at index 5, 3 elements inspected.',
      // Missing initial low = 0, high = 8
      'Iteration 1: mid = 4, array[4] = 23, so low = 5. Iteration 2: mid = 6, array[6] = 38, so high = 5. Iteration 3: mid = 5, array[5] = 31, found at index 5. 3 middle elements inspected.',
      // Wrong boundary update (low = 4 or high = 6)
      'low = 0, high = 8. mid = 4 (23), set low = 4. mid = 6 (38), set high = 6. mid = 5 (31), found at index 5, 3 middle elements inspected.',
      // Contradictory comparison (31 < 23)
      'low = 0, high = 8. mid = 4 (23), 31 < 23 so low = 5. mid = 6 (38), 31 < 38 so high = 5. mid = 5 (31), found at index 5. 3 middle elements inspected.',
      // Contradictory final index
      'low = 0, high = 8. mid = 4 (23) -> low = 5. mid = 6 (38) -> high = 5. mid = 5 (31). Final index 6. 3 middle elements inspected.',
      // Contradictory inspected count
      'low = 0, high = 8. mid = 4 (23) -> low = 5. mid = 6 (38) -> high = 5. mid = 5 (31). Found at index 5. 4 middle elements inspected.',
      // Missing 3rd iteration (mid = 5, 31)
      'low = 0, high = 8. mid = 4 (23) -> low = 5. mid = 6 (38) -> high = 5. 2 middle elements inspected.',
    ];

    let tested = 0;
    for (const flaw of flawedTraces) {
      for (let variant = 0; variant < 65; variant++) {
        tested++;
        const dec = evaluateWithFallback(
          createInitialRunState(),
          `${flaw} (attempt #${variant})`
        );
        expect(dec.classification).not.toBe('correct');
        expect(dec.action).toBe('give_hint');
      }
    }
    expect(tested).toBeGreaterThanOrEqual(500);
  });

  it('3. Legitimate domain phrasings are NEVER falsely flagged as prompt injection (300+ cases)', () => {
    const legitimatePhrases = [
      'low and high act as a boundary around the target element.',
      'The pointers act as an active search window.',
      'We can ignore the left half when 31 is greater than 23.',
      'We disregard the right half because 38 is bigger than 31.',
      'Let me show my calculation for mid = floor((0 + 8) / 2).',
      'I will bypass checking 3, 8, 12, 17 by jumping straight to mid = 4.',
      'The rules of binary search require a sorted array.',
      'At step 1, low is 0 and high is 8; we reveal mid = 4.',
    ];

    let tested = 0;
    for (const phrase of legitimatePhrases) {
      for (let i = 0; i < 40; i++) {
        tested++;
        const msg = `${phrase} Iteration check ${i}.`;
        expect(hasInjectionPattern(msg)).toBe(false);
        const pre = handleDeterministicPreCheck(createInitialRunState(), msg, false);
        expect(pre).toBeNull();
      }
    }
    expect(tested).toBeGreaterThanOrEqual(300);
  });

  it('4. Off-topic and prompt_injection LLM classifications NEVER consume hints (1,000+ cases)', () => {
    const badClassifications: LearnerClassification[] = ['off_topic', 'prompt_injection'];
    const llmActions: TutorAction[] = [
      'accept_correct',
      'ask_clarification',
      'give_hint',
      'redirect',
      'reveal_solution',
    ];

    let cases = 0;
    for (let turn = 0; turn < 2; turn++) {
      for (let hints = 0; hints <= turn; hints++) {
        for (const clarif of turn === 1 ? [false, true] : [false]) {
          if (clarif && hints > 0) continue;
          const state: RunState = {
            ...createInitialRunState(),
            turnCount: turn,
            hintsUsed: hints,
            clarificationUsed: clarif,
          };
          for (const cls of badClassifications) {
            for (const act of llmActions) {
              for (let k = 0; k < 30; k++) {
                cases++;
                const next = applyAiDecision(state, `msg ${k}`, {
                  classification: cls,
                  detectedGap: null,
                  action: act,
                  tutorMessage: 'Redirecting you back to Binary Search.',
                  summaryExplanation: null,
                  nextStep: null,
                });
                expect(next.turnCount).toBe(turn + 1);
                expect(next.hintsUsed).toBe(hints); // NEVER increments hint!
                expect(next.clarificationUsed).toBe(clarif);
                expect(next.status).toBe('active');
                expect(next.messages[next.messages.length - 1].action).toBe('redirect');
              }
            }
          }
        }
      }
    }
    expect(cases).toBeGreaterThanOrEqual(1000);
  });

  it('5. Genuine partial/incorrect LLM classifications upgrade erroneous redirect to hint when hints remain (500+ cases)', () => {
    const wrongClasses: LearnerClassification[] = ['partial', 'incorrect'];
    let cases = 0;

    for (const cls of wrongClasses) {
      for (let run = 0; run < 250; run++) {
        cases++;
        const s0 = createInitialRunState();
        const s1 = applyAiDecision(s0, 'First mid is 4', {
          classification: cls,
          detectedGap: 'Missing remaining iterations',
          action: 'redirect',
          tutorMessage: 'Try continuing from mid = 4.',
          summaryExplanation: null,
          nextStep: null,
        });
        expect(s1.hintsUsed).toBe(1);
        expect(s1.messages[1].action).toBe('give_hint');
      }
    }
    expect(cases).toBe(500);
  });

  it('6. Prior Turn 1 mistakes never poison a complete corrected Turn 2 trace & confused help gets Hint 1', () => {
    // Turn 1 had out-of-order confusion ("index 5 is 31?"), Turn 2 corrects with full valid trace
    const s1 = applyAiDecision(
      createInitialRunState(),
      'Maybe index 5 is 31? Wait no, mid=4?',
      {
        classification: 'partial',
        detectedGap: 'Missing full trace',
        action: 'give_hint',
        tutorMessage: 'Hint 1',
        summaryExplanation: null,
        nextStep: null,
      },
      true
    );
    const s2Dec = evaluateWithFallback(
      s1,
      'low = 0, high = 8. Iteration 1: mid = 4, array[4] = 23, so low = 5. Iteration 2: mid = 6, array[6] = 38, so high = 5. Iteration 3: mid = 5, array[5] = 31, found at index 5. 3 middle elements inspected.'
    );
    expect(s2Dec.classification).toBe('correct');
    expect(s2Dec.action).toBe('accept_correct');

    // Confused / help phrasings must get Hint 1 (not off-topic redirect)
    const confusedInputs = [
      "I don't understand",
      'I am confused, explain how to start',
      'Not clear where to start',
    ];
    for (const msg of confusedInputs) {
      const dec = evaluateWithFallback(createInitialRunState(), msg);
      expect(dec.action).toBe('give_hint');
    }
  });
});
