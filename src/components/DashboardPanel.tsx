'use client';

import { UnderstandingLabel } from '@/lib/tutorEngine';

export interface CompletedRunRecord {
  id: number;
  turns: number;
  hints: number;
  clarificationUsed: boolean;
  label: UnderstandingLabel;
  usedFallback: boolean;
}

export default function DashboardPanel({
  history,
  onClearHistory,
  isDark,
}: {
  history: CompletedRunRecord[];
  onClearHistory: () => void;
  isDark: boolean;
}) {
  const total = history.length;
  const demonstrated = history.filter((r) => r.label === 'Demonstrated Understanding').length;
  const developing = history.filter((r) => r.label === 'Developing').length;
  const gettingStarted = history.filter((r) => r.label === 'Getting Started').length;
  const avgTurns = total
    ? (history.reduce((sum, r) => sum + r.turns, 0) / total).toFixed(1)
    : '0.0';

  const checkpoints = [
    'Why Binary Search requires sorted input',
    'How the middle index is calculated: floor((low + high) / 2)',
    'Why half of the search range is discarded each iteration',
    'How low = mid + 1 and high = mid - 1 update',
    'Why the algorithm terminates when found or low > high',
  ];

  return (
    <div className="figma-card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-display inline-block rounded-lg border border-black/15 bg-[#22c58e]/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
            Ephemeral Session Dashboard
          </span>
          <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            Track Your <span className="text-[#22c58e]">Understanding</span> Progress
          </h2>
          <p className={`mt-1 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-black/70'}`}>
            In-memory only for this browser tab — zero personal data is stored or collected.
          </p>
        </div>

        {total > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-white px-3.5 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#1a1817] hover:bg-[#f2f2f2]"
          >
            Clear Session Stats
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#f8f3ca] p-4 text-black">
          <p className="text-[11px] font-bold uppercase text-black/70">Runs Completed</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{total}</p>
        </div>
        <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#c4f4d0] p-4 text-black">
          <p className="text-[11px] font-bold uppercase text-black/70">Demonstrated</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{demonstrated}</p>
        </div>
        <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#ffea9f] p-4 text-black">
          <p className="text-[11px] font-bold uppercase text-black/70">Developing</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{developing}</p>
        </div>
        <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#f2f2f2] p-4 text-black">
          <p className="text-[11px] font-bold uppercase text-black/70">Avg Turns / Run</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{avgTurns}</p>
        </div>
      </div>

      {/* Run History & Checkpoints */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`rounded-[14px] border-2 p-5 lg:col-span-7 ${
            isDark
              ? 'border-slate-600 bg-slate-900 text-slate-100'
              : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
          }`}
        >
          <h3 className="font-display text-base font-extrabold">Recent Runs</h3>
          {history.length === 0 ? (
            <p className={`mt-3 text-sm font-medium ${isDark ? 'text-slate-400' : 'text-black/65'}`}>
              No completed runs yet. Finish a run in the <strong>Tutor</strong> tab to see your session breakdown here.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {history.map((run) => (
                <div
                  key={run.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-[10px] border px-3.5 py-2.5 text-xs ${
                    isDark
                      ? 'border-slate-700 bg-slate-800'
                      : 'border-black/15 bg-white'
                  }`}
                >
                  <div className="font-bold">
                    Run #{run.id} · {run.turns} turn{run.turns > 1 ? 's' : ''} · {run.hints} hint{run.hints !== 1 ? 's' : ''}
                    {run.usedFallback ? ' (Fallback)' : ''}
                  </div>
                  <span
                    className={`rounded-md px-2.5 py-0.5 font-extrabold text-black ${
                      run.label === 'Demonstrated Understanding'
                        ? 'bg-[#c4f4d0]'
                        : run.label === 'Developing'
                          ? 'bg-[#ffca0b]'
                          : 'bg-[#f2f2f2]'
                    }`}
                  >
                    {run.label}
                  </span>
                </div>
              ))}
              {gettingStarted > 0 && (
                <p className="pt-1 text-xs font-medium opacity-75">
                  Getting Started runs: {gettingStarted}
                </p>
              )}
            </div>
          )}
        </div>

        <div
          className={`rounded-[14px] border-2 p-5 lg:col-span-5 ${
            isDark
              ? 'border-slate-600 bg-slate-900 text-slate-100'
              : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
          }`}
        >
          <h3 className="font-display text-base font-extrabold">
            Concept Card Checkpoints
          </h3>
          <ul className="mt-3 space-y-2 text-xs font-medium">
            {checkpoints.map((cp, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#22c58e] text-[10px] font-black text-[#0f172a]">
                  ✓
                </span>
                <span>{cp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
