export const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;
export const TARGET_ELEMENT = 31;

export const REFERENCE_TRACE = [
  { iteration: 1, low: 0, high: 8, mid: 4, arrayMid: 23, decision: '31 is greater. Set low = 5' },
  { iteration: 2, low: 5, high: 8, mid: 6, arrayMid: 38, decision: '31 is smaller. Set high = 5' },
  { iteration: 3, low: 5, high: 5, mid: 5, arrayMid: 31, decision: 'Target found' },
] as const;

export const REFERENCE_SOLUTION_TEXT = [
  'Here is the worked solution with a step-by-step explanation for locating 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]:',
  '',
  '• Initial boundaries: low = 0 (first index), high = 8 (last index of the 9-element array).',
  '• Iteration 1: mid = floor((0 + 8) / 2) = 4, and array[4] = 23.',
  '  Why update? Because the array is sorted ascending and 31 > 23, every element at indices 0..4 is too small. We discard the left half by setting low = mid + 1 = 5 (high stays 8).',
  '• Iteration 2: mid = floor((5 + 8) / 2) = floor(6.5) = 6, and array[6] = 38.',
  '  Why update? Because 31 < 38, every element at indices 6..8 is too large. We discard the right half by setting high = mid - 1 = 5 (low stays 5).',
  '• Iteration 3: mid = floor((5 + 5) / 2) = 5, and array[5] = 31.',
  '  Why terminate? array[mid] equals the target 31, so the search succeeds immediately!',
  '',
  'Final Result: Target 31 is found at index 5 after inspecting 3 middle elements (mid sequence: 4, 6, 5).',
].join('\n');

export const CONCEPT_CARD_TEXT = `
Concept Card — Binary Search

A. Learning Objective:
Explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.

B. Learning Notes:
- Binary Search is an efficient searching algorithm used to find an element in a sorted collection.
- Instead of checking every element one by one, it repeatedly divides the search range into two halves.
- Algorithm (for an array sorted in ascending order):
  1. Initialise low to the first index (0) and high to the last index (n - 1).
  2. Calculate the middle index: mid = floor((low + high) / 2).
  3. Compare the middle element with the target:
     - If array[mid] == target, the element has been found.
     - If array[mid] < target, continue searching the right half by updating low = mid + 1.
     - If array[mid] > target, continue searching the left half by updating high = mid - 1.
  4. Repeat while low <= high.
  5. If low > high, the target is not present.
- Important Points:
  - Input must be sorted in ascending order.
  - Array indexing starts from zero.
  - Each iteration eliminates approximately half of the remaining search range.
  - Time complexity: O(log n). Auxiliary space (iterative): O(1).
  - Assumes all array elements are distinct.

C. Practice Problem:
Sorted array: [3, 8, 12, 17, 23, 31, 38, 42, 56]
Target element: 31
Task: Explain how Binary Search locates the target, including:
1. Initial values of low and high.
2. The mid index and corresponding array element in every iteration.
3. How low or high changes after each comparison.
4. The final index at which the target is found.
5. The number of middle elements inspected.

D. Reference Answer:
Iteration 1: low = 0, high = 8, mid = 4, array[4] = 23 -> 31 is greater, set low = 5.
Iteration 2: low = 5, high = 8, mid = 6, array[6] = 38 -> 31 is smaller, set high = 5.
Iteration 3: low = 5, high = 5, mid = 5, array[5] = 31 -> Target found.
Final result: Found at index 5. Middle elements inspected: 3. Search successful: Yes.
An answer is correct when it gives the mid sequence 4, 6, 5, the correct low/high updates, the final index 5, and 3 middle elements inspected. Equivalent explanations or tables are accepted.

E. Evaluation Checkpoints:
A complete answer should demonstrate understanding of:
- Why Binary Search requires sorted input.
- How the middle index is calculated.
- Why one half of the search range can be discarded.
- How low and high are updated.
- Why the algorithm terminates when the target is found or the search range becomes invalid.

Suggested Hint Progression:
- Hint 1: Guide the learner to calculate the first middle index and compare its value with the target.
- Hint 2: Help the learner narrow the remaining search range based on the first comparison, without directly revealing the final answer.
`.trim();
