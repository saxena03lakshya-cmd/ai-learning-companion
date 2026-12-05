import { describe, expect, it } from 'vitest';
import { buildBinarySearchSteps, VISUALIZER_PRESETS } from '@/lib/binarySearchTrace';
import { PRACTICE_ARRAY, TARGET_ELEMENT } from '@/lib/conceptCard';
import { aiTurnDecisionSchema } from '@/lib/prompts';
import { getActionBadge, getLatestAlert } from '@/lib/tutorPresentation';

describe('Binary Search Visualizer & Presentation Helpers', () => {
  it('traces all Concept Card Section F test cases accurately', () => {
    // 1. Practice array [3,8,12,17,23,31,38,42,56], target 31 -> index 5 in 3 steps
    const s1 = buildBinarySearchSteps(PRACTICE_ARRAY, TARGET_ELEMENT);
    expect(s1.length).toBe(3);
    expect(s1.map((s) => s.mid)).toEqual([4, 6, 5]);
    expect(s1[2].found).toBe(true);

    // 2. [2,5,9,14,18,21,27], target 2 -> index 0
    const s2 = buildBinarySearchSteps([2, 5, 9, 14, 18, 21, 27], 2);
    expect(s2[s2.length - 1].found).toBe(true);
    expect(s2[s2.length - 1].mid).toBe(0);

    // 3. [2,5,9,14,18,21,27], target 27 -> index 6
    const s3 = buildBinarySearchSteps([2, 5, 9, 14, 18, 21, 27], 27);
    expect(s3[s3.length - 1].found).toBe(true);
    expect(s3[s3.length - 1].mid).toBe(6);

    // 4. [1,4,7,10,13], target 6 -> absent (-1)
    const s4 = buildBinarySearchSteps([1, 4, 7, 10, 13], 6);
    expect(s4[s4.length - 1].found).toBe(false);
    expect(s4[s4.length - 1].terminated).toBe(true);
    expect(s4[s4.length - 1].decision).toContain('-1');

    // 5. Empty array [], target 9 -> immediate termination (-1)
    const s5 = buildBinarySearchSteps([], 9);
    expect(s5.length).toBe(1);
    expect(s5[0].found).toBe(false);
    expect(s5[0].whyExplanation).toContain('empty');

    // 6. Single element [8], target 8 -> index 0 in 1 step
    const s6 = buildBinarySearchSteps([8], 8);
    expect(s6.length).toBe(1);
    expect(s6[0].found).toBe(true);
    expect(s6[0].mid).toBe(0);

    // Every preset in VISUALIZER_PRESETS terminates cleanly with non-empty explanations
    for (const preset of VISUALIZER_PRESETS) {
      const trace = buildBinarySearchSteps(preset.array, preset.target);
      expect(trace.length).toBeGreaterThanOrEqual(1);
      expect(trace[trace.length - 1].terminated).toBe(true);
      for (const step of trace) {
        expect(step.whyExplanation.length).toBeGreaterThan(10);
      }
    }
  });

  it('returns consistent UI badges, alerts, and rejects whitespace-only AI messages', () => {
    expect(getActionBadge(undefined)).toBeNull();
    expect(getActionBadge('give_hint')?.label).toBe('Progressive Hint');
    expect(getLatestAlert('reveal_solution', 'show_solution')?.title).toBe(
      'Worked Solution Revealed'
    );
    expect(getLatestAlert('reveal_solution', 'revealed_turn3')?.title).toBe(
      'Final Turn Reached — Solution Revealed'
    );

    const blankMsgResult = aiTurnDecisionSchema.safeParse({
      classification: 'partial',
      detectedGap: 'gap',
      action: 'give_hint',
      tutorMessage: '    ',
      summaryExplanation: null,
      nextStep: null,
    });
    expect(blankMsgResult.success).toBe(false);
  });
});
