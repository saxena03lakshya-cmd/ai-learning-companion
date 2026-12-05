'use client';

import { useState } from 'react';

const PSEUDOCODE_LINES = [
  {
    code: 'function binarySearch(array, target):',
    note: 'Starts the iterative search on a sorted, 0-indexed ascending collection with distinct values.',
    why: 'Sorting is the key precondition: without sorted order, comparing against the middle tells you nothing about which half holds the target.',
    example: 'For [2, 5, 9, 14, 18, 21, 27], indices run from 0 to 6.',
    visualizerPresetId: 'found-right',
  },
  {
    code: '  low = 0',
    note: 'Sets the left boundary to index 0, the very start of the array.',
    why: 'All elements at indices < low have already been proven too small and discarded.',
    example: 'At the start of every search, low = 0.',
    visualizerPresetId: 'found-first',
  },
  {
    code: '  high = length(array) - 1',
    note: 'Sets the right boundary to the last valid index (or -1 if the array is empty).',
    why: 'All elements at indices > high have already been proven too large and discarded.',
    example: 'For a 9-element array, high starts at 9 - 1 = 8.',
    visualizerPresetId: 'found-last',
  },
  {
    code: '  while low <= high:',
    note: 'Continues looping as long as at least 1 candidate index remains between low and high.',
    why: 'When low == high, there is still 1 element left to check; once low > high, the search range is empty and the loop stops.',
    example: 'In [1, 4, 7, 10, 13] searching for 6, low becomes 2 and high becomes 1 → loop stops.',
    visualizerPresetId: 'absent',
  },
  {
    code: '    mid = floor((low + high) / 2)',
    note: 'Picks the middle index inside [low, high], rounding down when the count is even.',
    why: 'Splitting at the midpoint guarantees each comparison eliminates roughly half of the remaining candidates, achieving O(log n) speed.',
    example: 'If low = 0 and high = 8, mid = floor(8 / 2) = 4. If low = 5 and high = 8, mid = floor(13 / 2) = 6.',
    visualizerPresetId: 'found-right',
  },
  {
    code: '    if array[mid] == target:',
    note: 'Checks whether the current middle value matches the target.',
    why: 'Best-case match happens immediately in O(1) if the target sits at the center.',
    example: 'In [8] searching for 8, array[0] == 8 on the very first check.',
    visualizerPresetId: 'single',
  },
  {
    code: '      return mid',
    note: 'Returns the exact zero-based index where the target was found.',
    why: 'Terminates the algorithm immediately since all elements are assumed distinct.',
    example: 'Returns the index directly (not the array value!).',
    visualizerPresetId: 'found-right',
  },
  {
    code: '    else if array[mid] < target:',
    note: 'Handles the case where the middle element is strictly smaller than the target.',
    why: 'Every element to the left of mid is even smaller, so the target can only exist strictly to the right of mid.',
    example: 'If array[mid] = 14 and target = 21, 14 < 21 so we discard indices <= mid.',
    visualizerPresetId: 'found-right',
  },
  {
    code: '      low = mid + 1',
    note: 'Moves the left boundary one step past mid.',
    why: 'Using mid + 1 (not mid) ensures we never re-inspect mid and guarantees the search range strictly shrinks each step.',
    example: 'With mid = 3, low becomes 4 while high stays unchanged.',
    visualizerPresetId: 'found-right',
  },
  {
    code: '    else:',
    note: 'Covers the remaining case: array[mid] > target.',
    why: 'Every element from mid onward is larger than the target, so the target can only exist strictly to the left of mid.',
    example: 'If array[mid] = 14 and target = 2, 14 > 2 so we discard the right half.',
    visualizerPresetId: 'found-first',
  },
  {
    code: '      high = mid - 1',
    note: 'Moves the right boundary one step before mid.',
    why: 'Using mid - 1 prevents infinite loops when low and high are adjacent.',
    example: 'With mid = 3, high becomes 2 while low stays unchanged.',
    visualizerPresetId: 'found-first',
  },
  {
    code: '  return -1',
    note: 'Reached only when low > high without finding target.',
    why: 'Signals cleanly that the target does not exist anywhere in the array.',
    example: 'Empty array [] or absent target 6 both return -1.',
    visualizerPresetId: 'absent',
  },
];

/** Interactive line-by-line Binary Search pseudocode connected to Visualizer presets. */
export default function PseudocodePanel({
  isDark,
  selectedLine,
  onSelectLine,
  onOpenInVisualizer,
}: {
  isDark: boolean;
  selectedLine: number;
  onSelectLine: (idx: number) => void;
  onOpenInVisualizer: (presetId: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const activeLine = PSEUDOCODE_LINES[selectedLine] ?? PSEUDOCODE_LINES[0];

  async function copyPseudocode() {
    try {
      await navigator.clipboard.writeText(PSEUDOCODE_LINES.map((l) => l.code).join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="figma-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-display inline-block rounded-lg border border-black/15 bg-[#22c58e]/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
            Concept Card Reference
          </span>
          <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            Iterative <span className="text-[#22c58e]">Pseudocode</span> &amp; Intuition
          </h2>
          <p className={`mt-1 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-black/70'}`}>
            Click any line to see what it does, why it matters, and jump straight to a live Visualizer example.
          </p>
        </div>

        <button
          type="button"
          onClick={copyPseudocode}
          className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] px-4 py-2 text-xs font-extrabold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#ffca0b]"
        >
          {copied ? 'Copied!' : 'Copy Pseudocode'}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`overflow-hidden rounded-[14px] border-2 p-4 font-mono text-xs text-slate-100 lg:col-span-7 ${
            isDark ? 'border-slate-600 bg-slate-950' : 'border-[#1a1817] bg-[#0f172a]'
          }`}
        >
          {PSEUDOCODE_LINES.map((item, idx) => {
            const active = selectedLine === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectLine(idx)}
                className={`flex w-full items-center gap-3 rounded-md px-2.5 py-1.5 text-left transition ${
                  active ? 'bg-[#22c58e]/25 text-[#22c58e]' : 'hover:bg-slate-800/80'
                }`}
              >
                <span className="w-5 shrink-0 select-none text-[11px] text-slate-500">
                  {idx + 1}
                </span>
                <span className="whitespace-pre font-semibold">{item.code}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div
            className={`rounded-[14px] border-2 p-5 ${
              isDark
                ? 'border-slate-600 bg-slate-900 text-slate-100'
                : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
            }`}
          >
            <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
              Line {selectedLine + 1} Breakdown
            </p>
            <p className="mt-2 font-mono text-xs font-bold">{activeLine.code.trim()}</p>
            <p className={`mt-2.5 text-sm font-medium leading-relaxed ${isDark ? 'text-slate-200' : 'text-black/85'}`}>
              <strong>What it does:</strong> {activeLine.note}
            </p>
            <p className={`mt-2 text-xs font-medium leading-relaxed ${isDark ? 'text-slate-300' : 'text-black/75'}`}>
              <strong>Why it matters:</strong> {activeLine.why}
            </p>
            <p className={`mt-2 text-xs font-medium leading-relaxed ${isDark ? 'text-slate-300' : 'text-black/75'}`}>
              <strong>Example:</strong> {activeLine.example}
            </p>
            <button
              type="button"
              onClick={() => onOpenInVisualizer(activeLine.visualizerPresetId)}
              className="font-display mt-4 w-full rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-3 py-2 text-xs font-extrabold text-[#0f172a] shadow-[2px_2px_0px_#1a1817] transition hover:brightness-105"
            >
              See This Line in Visualizer →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#c4f4d0] p-4 text-black">
              <p className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                Time Complexity
              </p>
              <p className="font-display mt-1 text-xl font-extrabold">O(log n)</p>
              <p className="mt-1 text-xs font-medium text-black/75">
                Halves remaining items each step (1,000 items take at most 10 checks).
              </p>
            </div>
            <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#ffea9f] p-4 text-black">
              <p className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                Auxiliary Space
              </p>
              <p className="font-display mt-1 text-xl font-extrabold">O(1)</p>
              <p className="mt-1 text-xs font-medium text-black/75">
                Iterative loop tracks only low, high, and mid.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
