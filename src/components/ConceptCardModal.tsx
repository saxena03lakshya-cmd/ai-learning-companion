'use client';

import { useEffect } from 'react';

/** Scrollable Concept Card modal detailing Binary Search intuition, steps, and edge cases. */
export default function ConceptCardModal({
  isDark,
  onClose,
}: {
  isDark: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="concept-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-pop figma-card relative max-h-[85vh] w-full max-w-xl overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Concept Card"
          className="absolute right-3.5 top-3.5 transition hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/close.svg"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6"
          />
        </button>

        <div className="flex items-start gap-4 pr-6">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] text-2xl">
            📘
          </div>
          <div>
            <h2
              id="concept-modal-title"
              className="font-display text-2xl font-extrabold tracking-[-0.02em]"
            >
              Concept Card — <span className="text-[#22c58e]">Binary Search</span>
            </h2>
            <p
              className={`mt-1.5 text-sm font-medium leading-relaxed ${
                isDark ? 'text-slate-300' : 'text-black/75'
              }`}
            >
              Instead of checking every item one by one, Binary Search checks the middle
              element of a sorted range and immediately eliminates half of the remaining items.
            </p>
          </div>
        </div>

        <div
          className={`mt-5 rounded-[14px] border p-4 text-xs ${
            isDark
              ? 'border-slate-700 bg-slate-900 text-slate-200'
              : 'border-black/15 bg-[#faf7ee] text-black'
          }`}
        >
          <p className="font-display text-sm font-extrabold">
            Algorithm Steps (0-indexed ascending):
          </p>
          <ol className="mt-2.5 list-inside list-decimal space-y-2 font-medium opacity-90">
            <li>
              Initialize <code className="font-mono font-bold">low = 0</code> and{' '}
              <code className="font-mono font-bold">high = n - 1</code> to cover the entire array.
            </li>
            <li>
              Compute <code className="font-mono font-bold">mid = floor((low + high) / 2)</code>{' '}
              (always round down to an integer index).
            </li>
            <li>
              Compare <code className="font-mono font-bold">array[mid]</code> with <code className="font-mono font-bold">target</code>:
              <ul className="mt-1 list-inside list-disc pl-4 space-y-1">
                <li>If equal → target found at <code className="font-mono font-bold">mid</code>!</li>
                <li>If <code className="font-mono font-bold">array[mid] &lt; target</code> → search right half: <code className="font-mono font-bold">low = mid + 1</code>.</li>
                <li>If <code className="font-mono font-bold">array[mid] &gt; target</code> → search left half: <code className="font-mono font-bold">high = mid - 1</code>.</li>
              </ul>
            </li>
            <li>
              Repeat while <code className="font-mono font-bold">low &lt;= high</code>. If <code className="font-mono font-bold">low &gt; high</code>, the target is absent.
            </li>
          </ol>
        </div>

        <div
          className={`mt-4 rounded-[14px] border p-4 text-xs ${
            isDark
              ? 'border-slate-700 bg-slate-800 text-slate-200'
              : 'border-black/10 bg-[#f5f5f5] text-black/80'
          }`}
        >
          <p className="font-display font-extrabold">Why Sorting &amp; Bounds Matter:</p>
          <p className="mt-1 font-medium leading-relaxed">
            Sorted ascending order guarantees that if <code className="font-mono font-bold">array[mid] &lt; target</code>,
            everything to the left of <code className="font-mono font-bold">mid</code> is also smaller, so discarding half
            never misses the target. Time: <strong>O(log n)</strong> · Space: <strong>O(1)</strong>.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="font-display h-11 w-[170px] rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-5 text-sm font-extrabold tracking-tight text-[#0f172a] shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 active:translate-y-0.5"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
