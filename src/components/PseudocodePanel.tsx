'use client';

import { useState } from 'react';

const PSEUDOCODE_LINES = [
  { code: 'function binarySearch(array, target):', note: 'Input array must be sorted in ascending order with distinct elements (0-indexed).' },
  { code: '  low = 0', note: 'Initialize left boundary to the first index.' },
  { code: '  high = length(array) - 1', note: 'Initialize right boundary to the last index.' },
  { code: '  while low <= high:', note: 'Continue searching while the search range is valid (non-empty).' },
  { code: '    mid = floor((low + high) / 2)', note: 'Compute the middle index using integer floor division.' },
  { code: '    if array[mid] == target:', note: 'Target found! Return the zero-based index mid.' },
  { code: '      return mid', note: 'Algorithm terminates immediately on match.' },
  { code: '    else if array[mid] < target:', note: 'Target must be in the right half; discard left half including mid.' },
  { code: '      low = mid + 1', note: 'Move left boundary just past mid.' },
  { code: '    else:', note: 'array[mid] > target, so target must be in the left half.' },
  { code: '      high = mid - 1', note: 'Move right boundary just before mid.' },
  { code: '  return -1', note: 'Loop ended with low > high; target is not in the array.' },
];

export default function PseudocodePanel({ isDark }: { isDark: boolean }) {
  const [selectedLine, setSelectedLine] = useState<number>(4);
  const [copied, setCopied] = useState(false);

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
            Iterative <span className="text-[#22c58e]">Pseudocode</span> &amp; Complexity
          </h2>
          <p className={`mt-1 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-black/70'}`}>
            Click any line below to inspect how it maps to the Binary Search Concept Card.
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
        {/* Code Block */}
        <div className="overflow-hidden rounded-[14px] border-2 border-[#1a1817] bg-[#0f172a] p-4 font-mono text-xs text-slate-100 lg:col-span-7">
          {PSEUDOCODE_LINES.map((item, idx) => {
            const active = selectedLine === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedLine(idx)}
                className={`flex w-full items-center gap-3 rounded-md px-2.5 py-1.5 text-left transition ${
                  active
                    ? 'bg-[#22c58e]/25 text-[#22c58e]'
                    : 'hover:bg-slate-800/80'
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

        {/* Line Inspector + Complexity */}
        <div className="space-y-4 lg:col-span-5">
          <div
            className={`rounded-[14px] border-2 p-5 ${
              isDark
                ? 'border-slate-600 bg-slate-900 text-slate-100'
                : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
            }`}
          >
            <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
              Line {selectedLine + 1} Explanation
            </p>
            <p className="mt-2 font-mono text-xs font-bold">
              {PSEUDOCODE_LINES[selectedLine].code.trim()}
            </p>
            <p className={`mt-2 text-sm font-medium leading-relaxed ${isDark ? 'text-slate-300' : 'text-black/75'}`}>
              {PSEUDOCODE_LINES[selectedLine].note}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#c4f4d0] p-4 text-black">
              <p className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                Time Complexity
              </p>
              <p className="font-display mt-1 text-xl font-extrabold">O(log n)</p>
              <p className="mt-1 text-xs font-medium text-black/75">
                Halves search range each step.
              </p>
            </div>
            <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#ffea9f] p-4 text-black">
              <p className="text-[11px] font-bold uppercase tracking-wider text-black/70">
                Auxiliary Space
              </p>
              <p className="font-display mt-1 text-xl font-extrabold">O(1)</p>
              <p className="mt-1 text-xs font-medium text-black/75">
                Constant pointers: low, high, mid.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
