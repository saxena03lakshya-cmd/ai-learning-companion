'use client';

import { useEffect, useState } from 'react';
import {
  buildBinarySearchSteps,
  PRACTICE_UNLOCKED_PRESET,
  VISUALIZER_PRESETS,
} from '@/lib/binarySearchTrace';

/** Interactive step-by-step Binary Search visualizer connected to Pseudocode lines and run status. */
export default function VisualizerPanel({
  isDark,
  selectedPresetId,
  onSelectPresetId,
  canViewPractice,
  onInspectPseudocodeLine,
}: {
  isDark: boolean;
  selectedPresetId: string;
  onSelectPresetId: (id: string) => void;
  canViewPractice: boolean;
  onInspectPseudocodeLine: (lineIdx: number) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const presets = canViewPractice
    ? [PRACTICE_UNLOCKED_PRESET, ...VISUALIZER_PRESETS]
    : [...VISUALIZER_PRESETS];

  const preset = presets.find((p) => p.id === selectedPresetId) ?? presets[0];
  const steps = buildBinarySearchSteps(preset.array, preset.target);
  const safeStepIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeStepIdx];
  const activelyPlaying = isPlaying && safeStepIdx < steps.length - 1;

  useEffect(() => {
    if (!activelyPlaying) return;
    const timer = setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(steps.length - 1, prev + 1);
        if (next >= steps.length - 1) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 1100);
    return () => clearTimeout(timer);
  }, [activelyPlaying, steps.length]);

  function selectPreset(id: string) {
    setIsPlaying(false);
    onSelectPresetId(id);
    setStepIdx(0);
  }

  return (
    <div className="figma-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-display inline-block rounded-lg border border-black/15 bg-[#22c58e]/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
            Interactive Visualizer
          </span>
          <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            Watch <span className="text-[#22c58e]">Binary Search</span> Narrow the Range
          </h2>
          <p className={`mt-1 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-black/70'}`}>
            {canViewPractice
              ? 'Practice Problem (Target 31) is unlocked! Step through every pointer change and linked pseudocode line.'
              : 'Explore Concept Card edge cases below. Complete your Tutor run to unlock the Practice Problem replay.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p.id)}
              className={`font-display rounded-[10px] border-2 px-3 py-1.5 text-xs font-bold transition ${
                p.id === preset.id
                  ? 'border-[#1a1817] bg-[#22c58e] text-[#0f172a] shadow-[2px_2px_0px_#1a1817]'
                  : isDark
                    ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-[#1a1817]/20 bg-[#f5f5f5] text-black hover:bg-[#ffea9f]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pointer Badges + Linked Pseudocode Button */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold">
          <span className="rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] px-3 py-1 text-black">
            low = {current.low}
          </span>
          <span className="rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-3 py-1 text-[#0f172a]">
            mid = {current.mid !== null ? current.mid : '—'}
          </span>
          <span className="rounded-[10px] border-2 border-[#1a1817] bg-[#ffca0b] px-3 py-1 text-black">
            high = {current.high}
          </span>
          <span className="rounded-[10px] border-2 border-[#1a1817] bg-[#f8f3ca] px-3 py-1 text-black">
            Target = {preset.target}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspectPseudocodeLine(current.pseudocodeLine)}
          className="font-display rounded-[10px] border-2 border-[#1a1817] bg-white px-3 py-1 text-xs font-extrabold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#ffea9f]"
        >
          Inspect Pseudocode Line {current.pseudocodeLine + 1} →
        </button>
      </div>

      {/* Array Visualization */}
      {preset.array.length === 0 ? (
        <div
          className={`mt-5 rounded-[14px] border-2 border-dashed p-6 text-center text-sm font-bold ${
            isDark
              ? 'border-slate-600 bg-slate-900 text-slate-300'
              : 'border-[#1a1817]/30 bg-[#faf7ee] text-black/80'
          }`}
        >
          <code>[]</code> — Empty Array (length 0): <code>low = 0</code> and <code>high = -1</code>, so <code>low &gt; high</code> immediately.
        </div>
      ) : (
        <div
          className={`mt-5 grid gap-2 ${
            preset.array.length > 7 ? 'grid-cols-5 sm:grid-cols-9' : 'grid-cols-5 sm:grid-cols-7'
          }`}
        >
          {preset.array.map((val, idx) => {
            const inRange = idx >= current.low && idx <= current.high;
            const isMid = current.mid === idx;
            const isFound = isMid && current.found;

            return (
              <div
                key={idx}
                className={`flex flex-col items-center rounded-[12px] border-2 px-1.5 py-3 transition-all ${
                  isFound
                    ? 'tile-keycap-found border-emerald-700 bg-[#c4f4d0] text-black'
                    : isMid
                      ? 'tile-keycap -translate-y-1 border-[#1a1817] bg-[#22c58e] text-[#0f172a]'
                      : inRange
                        ? 'tile-keycap border-[#1a1817] bg-white text-black'
                        : isDark
                          ? 'border-slate-700 bg-slate-800/60 text-slate-500 opacity-45'
                          : 'border-black/15 bg-slate-100 text-slate-400 opacity-50'
                }`}
              >
                <span className="text-[11px] font-bold">idx {idx}</span>
                <span className="font-mono text-lg font-extrabold">{val}</span>
                <div className="mt-1 flex gap-1 text-[10px] font-extrabold uppercase">
                  {idx === current.low && <span className="rounded bg-[#ffea9f] px-1 text-black">L</span>}
                  {isMid && <span className="rounded bg-black px-1 text-[#22c58e]">M</span>}
                  {idx === current.high && <span className="rounded bg-[#ffca0b] px-1 text-black">H</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Decision & Elaborated Explanation */}
      <div
        className={`mt-6 space-y-2 rounded-[14px] border-2 p-4 ${
          current.found
            ? 'border-emerald-700 bg-[#c4f4d0] text-black'
            : isDark
              ? 'border-slate-600 bg-slate-900 text-slate-100'
              : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
        }`}
      >
        <p className="text-sm font-bold">
          <span className="font-display font-extrabold">
            Step {current.step} of {steps.length}:{' '}
          </span>
          {current.decision}
        </p>
        <p
          className={`text-xs font-medium leading-relaxed ${
            current.found ? 'text-black/80' : isDark ? 'text-slate-300' : 'text-black/75'
          }`}
        >
          <strong>Why:</strong> {current.whyExplanation}
        </p>
      </div>

      {/* Live Progressive Trace Table */}
      <div className="mt-5 overflow-x-auto rounded-[14px] border-2 border-[#1a1817]">
        <table className="w-full text-left text-xs">
          <thead
            className={`font-display text-[11px] uppercase tracking-wider ${
              isDark ? 'bg-slate-800 text-slate-200' : 'bg-[#f8f3ca] text-black'
            }`}
          >
            <tr>
              <th className="px-3 py-2">Step</th>
              <th className="px-3 py-2">low</th>
              <th className="px-3 py-2">high</th>
              <th className="px-3 py-2">mid</th>
              <th className="px-3 py-2">array[mid]</th>
              <th className="px-3 py-2">Outcome</th>
            </tr>
          </thead>
          <tbody className={isDark ? 'bg-slate-900 text-slate-200' : 'bg-white text-black'}>
            {steps.slice(0, safeStepIdx + 1).map((s) => (
              <tr
                key={s.step}
                className={`border-t ${isDark ? 'border-slate-800' : 'border-black/10'} ${
                  s.step === current.step
                    ? isDark
                      ? 'bg-[#22c58e]/15'
                      : 'bg-[#c4f4d0]/40'
                    : ''
                }`}
              >
                <td className="px-3 py-2 font-bold">{s.step}</td>
                <td className="px-3 py-2 font-mono">{s.low}</td>
                <td className="px-3 py-2 font-mono">{s.high}</td>
                <td className="px-3 py-2 font-mono font-bold">{s.mid ?? '—'}</td>
                <td className="px-3 py-2 font-mono font-bold">{s.midVal ?? '—'}</td>
                <td className="px-3 py-2 font-medium">{s.decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={safeStepIdx === 0}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-white px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#f8f3ca] disabled:opacity-40"
          >
            ← Previous
          </button>
          <button
            type="button"
            disabled={safeStepIdx >= steps.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.min(steps.length - 1, s + 1));
            }}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-4 py-2 text-sm font-bold text-[#0f172a] shadow-[2px_2px_0px_#1a1817] transition hover:brightness-105 disabled:opacity-40"
          >
            Next Step →
          </button>
          <button
            type="button"
            disabled={steps.length <= 1}
            onClick={() => {
              if (safeStepIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#ffca0b] disabled:opacity-40"
          >
            {activelyPlaying ? 'Pause' : 'Auto-Play'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setStepIdx(0);
          }}
          className={`font-display rounded-[10px] border-2 px-4 py-2 text-xs font-bold ${
            isDark
              ? 'border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'border-[#1a1817]/25 bg-[#f2f2f2] text-black hover:bg-[#e5e5e5]'
          }`}
        >
          Reset Visualizer
        </button>
      </div>
    </div>
  );
}
