import { PRACTICE_ARRAY, TARGET_ELEMENT } from './conceptCard';

export interface TraceStep {
  step: number;
  low: number;
  high: number;
  mid: number | null;
  midVal: number | null;
  decision: string;
  whyExplanation: string;
  pseudocodeLine: number;
  found: boolean;
  terminated: boolean;
}

export interface VisualizerPreset {
  id: string;
  label: string;
  array: number[];
  target: number;
}

/**
 * Sample cases from Concept Card Section F (excluding the active practice problem
 * so the learner's practice trace is never spoiled during an active run).
 */
export const VISUALIZER_PRESETS: readonly VisualizerPreset[] = [
  { id: 'found-right', label: 'Right Half (Target 21)', array: [2, 5, 9, 14, 18, 21, 27], target: 21 },
  { id: 'found-first', label: 'First Element (Target 2)', array: [2, 5, 9, 14, 18, 21, 27], target: 2 },
  { id: 'found-last', label: 'Last Element (Target 27)', array: [2, 5, 9, 14, 18, 21, 27], target: 27 },
  { id: 'absent', label: 'Absent Target (Target 6)', array: [1, 4, 7, 10, 13], target: 6 },
  { id: 'single', label: 'Single Element (Target 8)', array: [8], target: 8 },
  { id: 'empty', label: 'Empty Array (Target 9)', array: [], target: 9 },
];

/** Unlocked in the Visualizer ONLY after a tutoring run has completed. */
export const PRACTICE_UNLOCKED_PRESET: VisualizerPreset = {
  id: 'practice-31',
  label: 'Practice Problem Trace (Target 31)',
  array: [...PRACTICE_ARRAY],
  target: TARGET_ELEMENT,
};

/**
 * Generate a complete, step-by-step Binary Search trace with beginner-friendly
 * explanations and linked pseudocode line numbers for each comparison.
 */
export function buildBinarySearchSteps(arr: readonly number[], target: number): TraceStep[] {
  const steps: TraceStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  let stepNum = 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const val = arr[mid];

    if (val === target) {
      steps.push({
        step: stepNum,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] == ${target}. Target found at index ${mid}!`,
        whyExplanation: `We calculated mid = floor((${low} + ${high}) / 2) = ${mid}. Because array[${mid}] equals ${target}, no more comparisons are needed and we return index ${mid}.`,
        pseudocodeLine: 6, // return mid
        found: true,
        terminated: true,
      });
      return steps;
    }

    if (val < target) {
      steps.push({
        step: stepNum,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] = ${val} < ${target}. Discard left half → set low = ${mid + 1}.`,
        whyExplanation: `Since the array is sorted in ascending order and ${val} is smaller than ${target}, every element from index ${low} through ${mid} is also smaller than ${target}. We safely skip indices ${low}..${mid} by moving low to ${mid + 1}.`,
        pseudocodeLine: 8, // low = mid + 1
        found: false,
        terminated: false,
      });
      low = mid + 1;
    } else {
      steps.push({
        step: stepNum,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] = ${val} > ${target}. Discard right half → set high = ${mid - 1}.`,
        whyExplanation: `Since the array is sorted in ascending order and ${val} is larger than ${target}, every element from index ${mid} through ${high} is also larger than ${target}. We safely skip indices ${mid}..${high} by moving high to ${mid - 1}.`,
        pseudocodeLine: 10, // high = mid - 1
        found: false,
        terminated: false,
      });
      high = mid - 1;
    }
    stepNum++;
  }

  steps.push({
    step: stepNum,
    low,
    high,
    mid: null,
    midVal: null,
    decision: `low (${low}) > high (${high}). Target ${target} is not present — return -1.`,
    whyExplanation:
      arr.length === 0
        ? `The array is empty (length 0), so low = 0 and high = -1 from the start. Because low > high immediately, the loop never runs and we return -1.`
        : `All candidate indices have been eliminated because low (${low}) crossed past high (${high}). Therefore ${target} does not exist in this sorted array, and we return -1.`,
    pseudocodeLine: 11, // return -1
    found: false,
    terminated: true,
  });

  return steps;
}
