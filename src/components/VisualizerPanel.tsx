'use client';

import { useState } from 'react';

interface VisualizerPreset {
  id: string;
  label: string;
  array: number[];
  target: number;
}

// Presets drawn from Concept Card Section F (kept separate from active Practice Problem unless completed)
const PRESETS: VisualizerPreset[] = [
  { id: 'found-right', label: 'Found in Right Half (Target 21)', array: [2, 5, 9, 14, 18, 21, 27], target: 21 },
  { id: 'found-left', label: 'Found at Start (Target 2)', array: [2, 5, 9, 14, 18, 21, 27], target: 2 },
  { id: 'absent', label: 'Target Absent (Target 6)', array: [1, 4, 7, 10, 13], target: 6 },
];

interface TraceStep {
  step: number;
  low: number;
  high: number;
  mid: number | null;
  midVal: number | null;
  decision: string;
  found: boolean;
  terminated: boolean;
}

function buildSteps(arr: number[], target: number): TraceStep[] {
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
        found: true,
        terminated: true,
      });
      return steps;
    } else if (val < target) {
      steps.push({
        step: stepNum,
        low,
        high,
        mid,
        midVal: val,
        decision: `array[${mid}] = ${val} < ${target}. Discard left half → set low = ${mid + 1}.`,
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
    decision: `low (${low}) > high (${high}). Search range is empty — target ${target} is not present (-1).`,
    found: false,
    terminated: true,
  });
  return steps;
}

export default function VisualizerPanel({ isDark }: { isDark: boolean }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  const preset = PRESETS[presetIdx];
  const steps = buildSteps(preset.array, preset.target);
  const current = steps[Math.min(stepIdx, steps.length - 1)];

  function selectPreset(idx: number) {
    setPresetIdx(idx);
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
            Uses Concept Card test arrays so your active practice trace stays unspoiled.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(i)}
              className={`font-display rounded-[10px] border-2 px-3 py-1.5 text-xs font-bold transition ${
                i === presetIdx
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

      {/* Pointer Badges */}
      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-extrabold">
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

      {/* 3D Array Tiles with Active Window */}
      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-7">
        {preset.array.map((val, idx) => {
          const inRange = idx >= current.low && idx <= current.high;
          const isMid = current.mid === idx;
          const isFound = isMid && current.found;

          return (
            <div
              key={idx}
              className={`flex flex-col items-center rounded-[12px] border-2 px-2 py-3 transition-all ${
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

      {/* Decision Banner */}
      <div
        className={`mt-6 rounded-[14px] border-2 p-4 text-sm font-semibold ${
          current.found
            ? 'border-emerald-700 bg-[#c4f4d0] text-black'
            : isDark
              ? 'border-slate-600 bg-slate-900 text-slate-100'
              : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
        }`}
      >
        <span className="font-display font-extrabold">
          Step {current.step} of {steps.length}:{' '}
        </span>
        {current.decision}
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-white px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#f8f3ca] disabled:opacity-40"
          >
            ← Previous
          </button>
          <button
            type="button"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => setStepIdx((s) => Math.min(steps.length - 1, s + 1))}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-4 py-2 text-sm font-bold text-[#0f172a] shadow-[2px_2px_0px_#1a1817] transition hover:brightness-105 disabled:opacity-40"
          >
            Next Step →
          </button>
        </div>

        <button
          type="button"
          onClick={() => setStepIdx(0)}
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
