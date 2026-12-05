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

const CHECKPOINTS = [
  'Why Binary Search requires sorted ascending input',
  'How the middle index is calculated: mid = floor((low + high) / 2)',
  'Why one half of the search range can be safely discarded',
  'How low = mid + 1 and high = mid - 1 update boundaries',
  'Why the algorithm terminates when found or when low > high',
] as const;

const LABEL_BADGE_BG: Record<UnderstandingLabel, string> = {
  'Demonstrated Understanding': 'bg-[#c4f4d0]',
  Developing: 'bg-[#ffca0b]',
  'Getting Started': 'bg-[#f2f2f2]',
};

/** Ephemeral in-memory session dashboard showing run metrics and quick links without PII. */
export default function DashboardPanel({
  history,
  onClearHistory,
  onGoToTutor,
  isDark,
}: {
  history: CompletedRunRecord[];
  onClearHistory: () => void;
  onGoToTutor: () => void;
  isDark: boolean;
}) {
  const total = history.length;
  const demonstrated = history.filter((r) => r.label === 'Demonstrated Understanding').length;
  const developing = history.filter((r) => r.label === 'Developing').length;
  const gettingStarted = history.filter((r) => r.label === 'Getting Started').length;
  const avgTurns = total
    ? (history.reduce((sum, r) => sum + r.turns, 0) / total).toFixed(1)
    : '0.0';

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

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onGoToTutor}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-3.5 py-2 text-xs font-extrabold text-[#0f172a] shadow-[2px_2px_0px_#1a1817]"
          >
            Practice in Tutor →
          </button>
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
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#f8f3ca] p-4 text-black">
          <p className="text-[11px] font-bold uppercase text-black/70">Runs</p>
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
          <p className="text-[11px] font-bold uppercase text-black/70">Getting Started</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{gettingStarted}</p>
        </div>
        <div className="col-span-2 rounded-[14px] border-2 border-[#1a1817] bg-white p-4 text-black sm:col-span-1">
          <p className="text-[11px] font-bold uppercase text-black/70">Avg Turns</p>
          <p className="font-display mt-1 text-3xl font-extrabold">{avgTurns}</p>
        </div>
      </div>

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
                    isDark ? 'border-slate-700 bg-slate-800' : 'border-black/15 bg-white'
                  }`}
                >
                  <div className="font-bold">
                    Run #{run.id} · {run.turns} turn{run.turns > 1 ? 's' : ''} · {run.hints} hint
                    {run.hints !== 1 ? 's' : ''}
                    {run.clarificationUsed ? ' · Clarified' : ''}
                    {run.usedFallback ? ' · Fallback' : ''}
                  </div>
                  <span
                    className={`rounded-md px-2.5 py-0.5 font-extrabold text-black ${
                      LABEL_BADGE_BG[run.label]
                    }`}
                  >
                    {run.label}
                  </span>
                </div>
              ))}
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
          <ul className="mt-3 space-y-2.5 text-xs font-medium">
            {CHECKPOINTS.map((cp, i) => (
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

      <div
        className={`mt-6 rounded-[14px] border-2 p-5 ${
          isDark
            ? 'border-slate-600 bg-slate-900 text-slate-100'
            : 'border-[#1a1817]/20 bg-[#faf7ee] text-black'
        }`}
      >
        <h3 className="font-display text-base font-extrabold">
          How Your Understanding Level Is Assigned
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-[10px] border border-black/15 bg-[#c4f4d0] p-3 text-black">
            <p className="font-display font-extrabold">Demonstrated Understanding</p>
            <p className="mt-1 font-medium text-black/80">
              Completed the full trace accurately before receiving any hint (a neutral clarification does not lower this).
            </p>
          </div>
          <div className="rounded-[10px] border border-black/15 bg-[#ffea9f] p-3 text-black">
            <p className="font-display font-extrabold">Developing</p>
            <p className="mt-1 font-medium text-black/80">
              Completed the full trace accurately after receiving 1 or 2 progressive hints.
            </p>
          </div>
          <div className="rounded-[10px] border border-black/15 bg-[#f2f2f2] p-3 text-black">
            <p className="font-display font-extrabold">Getting Started</p>
            <p className="mt-1 font-medium text-black/80">
              Required the worked solution via Show Solution or after reaching the 3-turn limit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
