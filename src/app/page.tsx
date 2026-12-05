'use client';

import { useState } from 'react';
import DashboardPanel, { CompletedRunRecord } from '@/components/DashboardPanel';
import FlowAndFaqPanel from '@/components/FlowAndFaqPanel';
import PseudocodePanel from '@/components/PseudocodePanel';
import VisualizerPanel from '@/components/VisualizerPanel';
import { PRACTICE_ARRAY, TARGET_ELEMENT } from '@/lib/conceptCard';
import {
  createInitialRunState,
  getMaxHintsForRun,
  MAX_TURNS,
  RunState,
  TutorAction,
  UnderstandingLabel,
} from '@/lib/tutorEngine';

type ActiveTab = 'tutor' | 'visualizer' | 'pseudocode' | 'dashboard' | 'flow';

interface AlertStyle {
  title: string;
  subtitle: string;
  iconBg: string;
  emoji: string;
  badgeText: string;
  badgeClass: string;
}

function CartoonCloud({
  className = '',
  width = 210,
  isDark = false,
}: {
  className?: string;
  width?: number;
  isDark?: boolean;
}) {
  return (
    <svg
      width={width}
      height={Math.round(width * 0.44)}
      viewBox="0 0 220 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M28 76C15 76 8 68 10 57C12 46 24 41 36 44C42 26 62 16 84 22C94 10 116 7 132 18C149 11 172 20 179 38C194 37 208 46 209 59C210 70 200 76 186 76H28Z"
        fill={isDark ? '#334155' : '#F8F3CA'}
        stroke={isDark ? '#64748B' : '#1A1817'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M58 58H82M62 63H76M118 42H144M124 47H138M156 62H180"
        stroke={isDark ? '#94A3B8' : '#1A1817'}
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getActionBadge(action?: TutorAction): { label: string; className: string } | null {
  switch (action) {
    case 'accept_correct':
      return {
        label: 'Correct Trace',
        className: 'bg-[#c4f4d0] text-black border-black/25',
      };
    case 'ask_clarification':
      return {
        label: 'Clarifying Question',
        className: 'bg-[#f8f3ca] text-black border-black/25',
      };
    case 'give_hint':
      return {
        label: 'Progressive Hint',
        className: 'bg-[#ffca0b] text-black border-black/30',
      };
    case 'redirect':
      return {
        label: 'Guardrail Redirect',
        className: 'bg-[#f2f2f2] text-[#374151] border-black/25',
      };
    case 'reveal_solution':
      return {
        label: 'Worked Solution',
        className: 'bg-[#215145] text-[#f8f3ca] border-black',
      };
    default:
      return null;
  }
}

function getLatestAlert(action?: TutorAction, outcome?: RunState['outcome']): AlertStyle | null {
  if (!action) return null;
  switch (action) {
    case 'accept_correct':
      return {
        title: 'Trace Verified Successfully!',
        subtitle: 'All Binary Search iterations and counts matched the Concept Card.',
        iconBg: 'bg-[#c4f4d0]',
        emoji: '✅',
        badgeText: 'Success',
        badgeClass: 'bg-[#c4f4d0] text-black',
      };
    case 'give_hint':
      return {
        title: 'Progressive Hint Unlocked',
        subtitle: 'Use this clue to resolve the missing or incorrect step.',
        iconBg: 'bg-[#ffea9f]',
        emoji: '💡',
        badgeText: 'Hint',
        badgeClass: 'bg-[#ffca0b] text-black',
      };
    case 'ask_clarification':
      return {
        title: 'Neutral Clarification Requested',
        subtitle: 'Answering this does not lower your Understanding Level.',
        iconBg: 'bg-[#f8f3ca]',
        emoji: '🤨',
        badgeText: 'Clarify',
        badgeClass: 'bg-[#f8f3ca] text-black',
      };
    case 'redirect':
      return {
        title: 'Stay on the Binary Search Concept Card',
        subtitle: 'This message consumed 1 turn and 0 hints.',
        iconBg: 'bg-[#f2f2f2]',
        emoji: '🛡️',
        badgeText: 'Redirect',
        badgeClass: 'bg-[#f2f2f2] text-black',
      };
    case 'reveal_solution':
      return {
        title:
          outcome === 'show_solution'
            ? 'Worked Solution Revealed'
            : 'Final Turn Reached — Solution Revealed',
        subtitle: 'Review the reference trace below and start a fresh run anytime.',
        iconBg: 'bg-[#ffea9f]',
        emoji: '🎉',
        badgeText: 'Solution',
        badgeClass: 'bg-[#c9373d] text-white',
      };
  }
}

function getSummaryTheme(label: UnderstandingLabel) {
  switch (label) {
    case 'Demonstrated Understanding':
      return {
        iconBg: 'bg-[#c4f4d0]',
        emoji: '🎉',
        pill: 'bg-[#c4f4d0] text-black border-2 border-black/20',
      };
    case 'Developing':
      return {
        iconBg: 'bg-[#ffea9f]',
        emoji: '👍',
        pill: 'bg-[#ffca0b] text-black border-2 border-black/20',
      };
    case 'Getting Started':
      return {
        iconBg: 'bg-[#f8f3ca]',
        emoji: '📘',
        pill: 'bg-[#f2f2f2] text-black border-2 border-black/20',
      };
  }
}

const NAV_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'tutor', label: 'Tutor' },
  { id: 'visualizer', label: 'Visualizer' },
  { id: 'pseudocode', label: 'Pseudocode' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'flow', label: 'Flow & FAQ' },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tutor');
  const [isDark, setIsDark] = useState(false);
  const [runState, setRunState] = useState<RunState>(() => createInitialRunState());
  const [runHistory, setRunHistory] = useState<CompletedRunRecord[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showConceptModal, setShowConceptModal] = useState(false);
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);

  const maxHints = getMaxHintsForRun(runState.clarificationUsed);
  const isCompleted = runState.status === 'completed';

  const latestTutorMsg = [...runState.messages]
    .reverse()
    .find((m) => m.role === 'tutor');
  const latestAlert = getLatestAlert(latestTutorMsg?.action, runState.outcome);

  async function submitTurn(explicitShowSolution = false) {
    if (isLoading || isCompleted) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          state: runState,
          message: explicitShowSolution ? '' : input,
          explicitShowSolution,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Something went wrong. Please try again.');
        return;
      }

      const nextState: RunState = data.state;
      setRunState(nextState);

      if (nextState.status === 'completed' && nextState.summary) {
        setRunHistory((prev) => [
          {
            id: prev.length + 1,
            turns: nextState.turnCount,
            hints: nextState.hintsUsed,
            clarificationUsed: nextState.clarificationUsed,
            label: nextState.summary!.label,
            usedFallback: nextState.usedFallback,
          },
          ...prev,
        ]);
      }

      if (!explicitShowSolution) {
        setInput('');
      }
    } catch {
      setErrorMsg('Network error while contacting the tutor. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleStartNewRun() {
    setRunState(createInitialRunState());
    setInput('');
    setErrorMsg(null);
    setInspectedIdx(null);
  }

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden transition-colors duration-300 ${
        isDark
          ? 'dark-theme sky-dark text-slate-100'
          : 'sky-light text-[#0f172a]'
      }`}
    >
      {/* Cartoon Sky & Floating Comic Clouds Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <CartoonCloud
          width={230}
          isDark={isDark}
          className="cloud-drift-1 absolute left-[4%] top-4 opacity-95"
        />
        <CartoonCloud
          width={180}
          isDark={isDark}
          className="cloud-drift-2 absolute left-[36%] top-2 hidden opacity-90 md:block"
        />
        <CartoonCloud
          width={240}
          isDark={isDark}
          className="cloud-drift-1 absolute right-[5%] top-5 opacity-95"
        />
        <CartoonCloud
          width={150}
          isDark={isDark}
          className="cloud-drift-2 absolute left-[18%] top-32 opacity-75"
        />
        <CartoonCloud
          width={165}
          isDark={isDark}
          className="cloud-drift-1 absolute right-[24%] top-28 hidden opacity-75 lg:block"
        />

        {/* Illustrated Street Sidewalk & Horizon Ground Line */}
        <div
          className={`absolute inset-x-0 bottom-0 h-16 border-t-2 ${
            isDark
              ? 'border-slate-700 bg-slate-900'
              : 'border-[#1a1817] bg-[#d6d0c0]'
          }`}
        />
        <div
          className={`absolute inset-x-0 bottom-16 h-4 border-t-2 ${
            isDark
              ? 'border-slate-700 bg-slate-800/80'
              : 'border-[#1a1817] bg-[#8d7f6a]/55'
          }`}
        />
      </div>

      {/* Sky-Zone Header: 3D Cube + Dual-Tone Emerald Headline + Theme Toggle */}
      <header className="relative z-10 pt-5 pb-2">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-5">
              {/* Enlarged True CSS 3D Interactive Rotating Cube (76x76) */}
              <div className="cube-wrapper shrink-0" aria-hidden="true">
                <div
                  className="cube-scene cursor-pointer"
                  title="Interactive 3D Binary Search Cube"
                >
                  <div className="cube-3d">
                    <div className="cube-face cube-face-front">31</div>
                    <div className="cube-face cube-face-back">mid</div>
                    <div className="cube-face cube-face-right">O(log n)</div>
                    <div className="cube-face cube-face-left">BS</div>
                    <div className="cube-face cube-face-top">0..8</div>
                    <div className="cube-face cube-face-bottom">✓</div>
                  </div>
                </div>
                <div className="cube-shadow" />
              </div>

              {/* Dual-Tone Typography Card Inspired by Reference Image */}
              <div
                className={`concentric-rings rounded-[18px] border-2 px-5 py-3.5 shadow-[6px_6px_0px_rgba(26,24,23,0.22)] ${
                  isDark
                    ? 'border-slate-600 bg-slate-900/95'
                    : 'border-[#1a1817] bg-[#faf4dc]/95'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-3xl">
                    Master <span className="text-[#22c58e]">Binary Search</span>{' '}
                    With <span className="text-[#22c58e]">Socratic</span> Guidance
                  </h1>
                </div>
                <p
                  className={`mt-1.5 text-xs font-semibold sm:text-sm ${
                    isDark ? 'text-slate-300' : 'text-[#4b3e33]'
                  }`}
                >
                  AI Learning Companion · Teach, Don&apos;t Tell · 3-Turn Guided Discovery
                </p>
              </div>
            </div>

            {/* Right Controls: Theme Toggle + Counter Badges */}
            <div className="flex flex-col items-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label="Toggle Light and Dark Theme"
                className={`font-display rounded-[12px] border-2 px-3.5 py-1.5 text-xs font-extrabold shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 ${
                  isDark
                    ? 'border-slate-500 bg-slate-800 text-[#ffca0b]'
                    : 'border-[#1a1817] bg-white text-[#0f172a]'
                }`}
              >
                {isDark ? '☀️ Light Theme' : '🌙 Dark Theme'}
              </button>

              <div className="font-display flex flex-wrap items-center justify-end gap-2 text-xs font-bold tracking-tight">
                <span className="rounded-[12px] border-2 border-[#1a1817] bg-white px-3 py-1 text-black shadow-[2px_2px_0px_#1a1817]">
                  Turn {runState.turnCount} / {MAX_TURNS}
                </span>
                <span className="rounded-[12px] border-2 border-[#1a1817] bg-[#ffea9f] px-3 py-1 text-black shadow-[2px_2px_0px_#1a1817]">
                  Hints {runState.hintsUsed} / {maxHints}
                </span>
                <span className="rounded-[12px] border-2 border-[#1a1817] bg-[#c4f4d0] px-3 py-1 text-black shadow-[2px_2px_0px_#1a1817]">
                  Clarify: {runState.clarificationUsed ? 'Used' : 'Ready'}
                </span>
                {runState.usedFallback && (
                  <span className="rounded-[12px] border-2 border-[#1a1817] bg-[#215145] px-3 py-1 text-[#f8f3ca]">
                    Fallback Mode
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Multi-Page Navigation Tabs */}
          <nav
            aria-label="Workspace Pages"
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`font-display rounded-[12px] border-2 px-4 py-2 text-xs font-extrabold tracking-tight transition sm:text-sm ${
                    active
                      ? 'border-[#1a1817] bg-[#22c58e] text-[#0f172a] shadow-[3px_3px_0px_#1a1817]'
                      : isDark
                        ? 'border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800'
                        : 'border-[#1a1817] bg-white/90 text-[#0f172a] hover:bg-[#f8f3ca]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6">
        {activeTab === 'visualizer' && <VisualizerPanel isDark={isDark} />}
        {activeTab === 'pseudocode' && <PseudocodePanel isDark={isDark} />}
        {activeTab === 'dashboard' && (
          <DashboardPanel
            history={runHistory}
            onClearHistory={() => setRunHistory([])}
            isDark={isDark}
          />
        )}
        {activeTab === 'flow' && <FlowAndFaqPanel isDark={isDark} />}

        {activeTab === 'tutor' && (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* BUILDING 1 (Left): Warm Terracotta Study House */}
            <section
              aria-label="Practice Problem and Concept Card"
              className="space-y-6 lg:col-span-5"
            >
              <div className="building-shell building-terracotta-facade">
                <div className="building-cornice flex items-center justify-between px-5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-2.5 w-2.5 rounded-full border border-black bg-[#22c58e]" />
                    <span
                      className={`font-display text-xs font-extrabold uppercase tracking-wider ${
                        isDark ? 'text-slate-100' : 'text-[#4b3e33]'
                      }`}
                    >
                      Study House · Binary Search
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      isDark ? 'text-slate-300' : 'text-[#6e5a49]'
                    }`}
                  >
                    NO. 1102
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <div className="figma-card p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] text-2xl shadow-[2px_2px_0px_#1a1817]">
                          🏮
                        </div>
                        <div>
                          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">
                            Practice <span className="text-[#22c58e]">Problem</span>
                          </h2>
                          <p
                            className={`mt-0.5 text-xs font-medium ${
                              isDark ? 'text-slate-300' : 'text-black/65'
                            }`}
                          >
                            Sorted 0-indexed array · Distinct elements
                          </p>
                        </div>
                      </div>

                      <div className="clay-3d-badge font-display shrink-0 rounded-[12px] px-3.5 py-1.5 text-xs font-extrabold tracking-tight text-black">
                        Target: {TARGET_ELEMENT}
                      </div>
                    </div>

                    <div
                      className={`mt-5 flex items-center justify-between text-xs font-bold tracking-tight ${
                        isDark ? 'text-slate-300' : 'text-[#374151]'
                      }`}
                    >
                      <span>Window-Pane 3D Array</span>
                      <span className="rounded-md border border-black/15 bg-[#f8f3ca] px-2.5 py-0.5 font-mono text-[11px] font-bold text-black">
                        {inspectedIdx !== null
                          ? `array[${inspectedIdx}] = ${PRACTICE_ARRAY[inspectedIdx]}`
                          : 'Click a tile to inspect'}
                      </span>
                    </div>

                    {/* 3D Keycap Tiles */}
                    <div className="mt-3 grid grid-cols-9 gap-1.5 text-center">
                      {PRACTICE_ARRAY.map((val, idx) => {
                        const isRevealedTarget = isCompleted && idx === 5;
                        const isInspected = inspectedIdx === idx;

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setInspectedIdx(idx)}
                            aria-label={`Index ${idx}, value ${val}`}
                            className={`flex flex-col items-center rounded-[10px] border-2 border-[#1a1817] px-1 py-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#22c58e] ${
                              isRevealedTarget
                                ? 'tile-keycap-found -translate-y-0.5 border-emerald-700 bg-[#c4f4d0] text-black'
                                : isInspected
                                  ? 'tile-keycap -translate-y-0.5 bg-[#ffea9f] text-black'
                                  : 'tile-keycap bg-[#fcfaf2] text-black hover:-translate-y-1 hover:bg-[#ffea9f]/65 active:translate-y-0.5'
                            }`}
                          >
                            <span className="text-[11px] font-bold text-[#4f4f4f]">
                              {idx}
                            </span>
                            <span className="font-mono text-base font-extrabold text-black">
                              {val}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Task Checklist */}
                    <div
                      className={`mt-5 rounded-[14px] border p-4 text-xs ${
                        isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-200'
                          : 'border-black/15 bg-[#faf7ee] text-black'
                      }`}
                    >
                      <p className="font-display text-sm font-extrabold tracking-tight">
                        Explain how Binary Search locates {TARGET_ELEMENT}:
                      </p>
                      <ol
                        className={`mt-2.5 list-inside list-decimal space-y-1.5 font-medium ${
                          isDark ? 'text-slate-300' : 'text-black/80'
                        }`}
                      >
                        <li>
                          Initial values of <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">low</code> and{' '}
                          <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">high</code>.
                        </li>
                        <li>
                          The <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">mid</code> index and{' '}
                          <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">array[mid]</code> in every iteration.
                        </li>
                        <li>
                          How <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">low</code> or{' '}
                          <code className="rounded bg-black/10 px-1 py-0.5 font-mono font-bold">high</code> changes after each comparison.
                        </li>
                        <li>The final index where the target is found.</li>
                        <li>The number of middle elements inspected.</li>
                      </ol>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t-2 border-[#1a1817] bg-[#7c3c27] px-5 py-2.5 text-[11px] font-bold text-[#f8f3ca]">
                  <span>🌳 0-Indexed Sorted Array</span>
                  <span>O(log n) Time · O(1) Space</span>
                </div>
              </div>

              {/* Cozy Doorway Concept Card Bar */}
              <div className="figma-alert-sm flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1a1817] bg-[#527d73] text-xl text-white">
                    📘
                  </div>
                  <div>
                    <p className="font-display text-sm font-extrabold tracking-tight">
                      Binary Search Concept Card
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        isDark ? 'text-slate-300' : 'text-black/65'
                      }`}
                    >
                      Formula, rules &amp; checkpoints
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowConceptModal(true)}
                  className="font-display shrink-0 rounded-[10px] border-2 border-[#1a1817] bg-[#f8f3ca] px-4 py-2 text-sm font-extrabold text-black shadow-[2px_2px_0px_#1a1817] transition hover:bg-[#ffca0b] active:translate-y-0.5"
                >
                  Open
                </button>
              </div>
            </section>

            {/* BUILDING 2 (Right): Forest-Teal Bookshop Tutor */}
            <section
              aria-label="Tutoring Session"
              className="building-shell building-teal-facade flex flex-col lg:col-span-7"
            >
              <div className="building-cornice flex items-center justify-between px-5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full border border-black bg-[#22c58e]" />
                  <span
                    className={`font-display text-xs font-extrabold uppercase tracking-wider ${
                      isDark ? 'text-slate-100' : 'text-[#215145]'
                    }`}
                  >
                    1104 Tutor&apos;s Bookshop
                  </span>
                </div>
                <span className="font-display rounded-[6px] border border-[#1a1817] bg-[#c9373d] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  Open · Socratic AI
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="figma-card flex flex-col overflow-hidden">
                  {/* Bold Alert Header Strip */}
                  {latestAlert ? (
                    <div
                      role="status"
                      className={`flex items-center justify-between gap-4 border-b-2 px-6 py-4 ${
                        isDark
                          ? 'border-slate-700 bg-slate-800'
                          : 'border-[#1a1817]/15 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1a1817] text-2xl ${latestAlert.iconBg}`}
                        >
                          {latestAlert.emoji}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-lg font-extrabold tracking-tight">
                              {latestAlert.title}
                            </p>
                            <span
                              className={`font-display rounded-[8px] border border-[#1a1817]/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${latestAlert.badgeClass}`}
                            >
                              {latestAlert.badgeText}
                            </span>
                          </div>
                          <p
                            className={`mt-0.5 text-xs font-medium ${
                              isDark ? 'text-slate-300' : 'text-black/70'
                            }`}
                          >
                            {latestAlert.subtitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center gap-4 border-b-2 px-6 py-4 ${
                        isDark
                          ? 'border-slate-700 bg-slate-800'
                          : 'border-[#1a1817]/15 bg-white'
                      }`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] text-2xl">
                        👍
                      </div>
                      <div>
                        <p className="font-display text-lg font-extrabold tracking-tight">
                          Socratic Tutoring Session Ready
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium ${
                            isDark ? 'text-slate-300' : 'text-black/70'
                          }`}
                        >
                          Submit your trace below — up to 3 turns and 2 progressive hints.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Conversation Thread */}
                  <div
                    className={`flex-1 space-y-4 overflow-y-auto p-6 ${
                      isDark ? 'bg-slate-900' : 'bg-[#fcfaf2]'
                    }`}
                    style={{ minHeight: '300px', maxHeight: '450px' }}
                  >
                    {runState.messages.length === 0 ? (
                      <div
                        className={`rounded-[14px] border-2 border-dashed p-5 text-sm ${
                          isDark
                            ? 'border-slate-600 bg-slate-800 text-slate-100'
                            : 'border-[#1a1817]/25 bg-white text-black'
                        }`}
                      >
                        <p className="font-display text-base font-extrabold tracking-tight">
                          Step inside &amp; trace <span className="text-[#22c58e]">Binary Search</span>!
                        </p>
                        <p
                          className={`mt-1.5 font-medium leading-relaxed ${
                            isDark ? 'text-slate-300' : 'text-black/75'
                          }`}
                        >
                          Write your explanation of how Binary Search locates{' '}
                          <strong>{TARGET_ELEMENT}</strong> in the array on the left. Include{' '}
                          <code className="font-mono font-bold">low</code>,{' '}
                          <code className="font-mono font-bold">high</code>,{' '}
                          <code className="font-mono font-bold">mid</code>, updates, final index, and
                          middle elements inspected.
                        </p>
                      </div>
                    ) : (
                      runState.messages.map((msg, i) => {
                        const isLearner = msg.role === 'learner';
                        const badge = !isLearner ? getActionBadge(msg.action) : null;

                        return (
                          <div
                            key={i}
                            className={`modal-pop flex flex-col ${
                              isLearner ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div className="mb-1.5 flex items-center gap-2 text-xs">
                              <span className="font-display font-extrabold">
                                {isLearner ? 'You' : 'AI Tutor'}
                                {msg.turn ? ` · Turn ${msg.turn}` : ''}
                              </span>
                              {badge && (
                                <span
                                  className={`font-display rounded-[8px] border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              )}
                            </div>
                            <div
                              className={`max-w-[90%] whitespace-pre-wrap rounded-[14px] px-4 py-3.5 text-sm font-medium leading-relaxed ${
                                isLearner
                                  ? 'border-2 border-[#1a1817] bg-[#1a1817] text-[#fcfaf2]'
                                  : isDark
                                    ? 'border-2 border-slate-700 bg-slate-800 text-slate-100'
                                    : 'border-2 border-[#1a1817]/15 bg-white text-black shadow-sm'
                              }`}
                            >
                              {msg.content}
                            </div>
                          </div>
                        );
                      })
                    )}

                    {isLoading && (
                      <div className="flex items-start">
                        <div className="font-display rounded-[12px] border-2 border-[#1a1817]/20 bg-white px-4 py-3 text-sm font-bold text-[#215145]">
                          Evaluating your Binary Search trace...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Understanding Summary Result Card */}
                  {isCompleted && runState.summary && (() => {
                    const theme = getSummaryTheme(runState.summary.label);
                    return (
                      <div
                        className={`modal-pop border-t-2 p-6 sm:p-7 ${
                          isDark
                            ? 'border-slate-700 bg-slate-800'
                            : 'border-[#1a1817]/15 bg-white'
                        }`}
                      >
                        <div className="flex flex-col items-center text-center">
                          <div
                            className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#1a1817] text-3xl shadow-[3px_3px_0px_#1a1817] ${theme.iconBg}`}
                          >
                            {theme.emoji}
                          </div>

                          <h3 className="font-display mt-4 text-2xl font-extrabold tracking-[-0.02em]">
                            Understanding Summary
                          </h3>

                          <span
                            className={`font-display mt-2.5 rounded-[12px] px-4 py-1 text-xs font-extrabold tracking-tight ${theme.pill}`}
                          >
                            {runState.summary.label}
                          </span>

                          <p
                            className={`mt-3 max-w-lg text-sm font-medium leading-relaxed ${
                              isDark ? 'text-slate-300' : 'text-black/75'
                            }`}
                          >
                            {runState.summary.explanation}
                          </p>
                        </div>

                        <div
                          className={`mt-5 rounded-[14px] border p-4 text-sm ${
                            isDark
                              ? 'border-slate-600 bg-slate-900 text-slate-200'
                              : 'border-black/15 bg-[#faf7ee] text-black'
                          }`}
                        >
                          <span className="font-display font-extrabold">
                            Recommended Next Step:{' '}
                          </span>
                          <span className="font-medium opacity-90">
                            {runState.summary.nextStep}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleStartNewRun}
                          className="font-display mt-5 h-12 w-full rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-5 text-base font-extrabold tracking-tight text-[#0f172a] shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 active:translate-y-0.5"
                        >
                          Start New Run
                        </button>
                      </div>
                    );
                  })()}

                  {/* Active Input Form */}
                  {!isCompleted && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitTurn(false);
                      }}
                      className={`border-t-2 p-6 ${
                        isDark
                          ? 'border-slate-700 bg-slate-800'
                          : 'border-[#1a1817]/15 bg-white'
                      }`}
                    >
                      {errorMsg && (
                        <div
                          role="alert"
                          className="mb-3 rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] px-3.5 py-2 text-xs font-bold text-black"
                        >
                          {errorMsg}
                        </div>
                      )}

                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="learner-input"
                          className="font-display text-sm font-bold"
                        >
                          Your Binary Search trace
                        </label>
                        <span
                          className={`text-xs font-semibold ${
                            isDark ? 'text-slate-400' : 'text-[#6b7280]'
                          }`}
                        >
                          Ctrl/Cmd + Enter · {input.length}/4000
                        </span>
                      </div>

                      <textarea
                        id="learner-input"
                        rows={3}
                        maxLength={4000}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                            e.preventDefault();
                            submitTurn(false);
                          }
                        }}
                        placeholder="Write your Binary Search trace here (e.g., low = 0, high = 8, mid = 4...)"
                        disabled={isLoading}
                        className={`w-full rounded-[10px] border-2 px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22c58e] ${
                          isDark
                            ? 'border-slate-600 bg-slate-900 text-slate-100 placeholder-slate-500'
                            : 'border-[#1a1817] bg-[#fcfaf2] text-black placeholder-[#9ca3af] focus:bg-white'
                        }`}
                      />

                      <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
                        <button
                          type="button"
                          onClick={() => submitTurn(true)}
                          disabled={isLoading}
                          className="font-display h-12 min-w-[155px] rounded-[10px] border-2 border-[#1a1817] bg-white px-5 text-sm font-bold tracking-tight text-black shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 hover:bg-[#f8f3ca] active:translate-y-0.5 disabled:opacity-50"
                        >
                          Show Solution
                        </button>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="font-display h-12 min-w-[175px] rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-5 text-sm font-extrabold tracking-tight text-[#0f172a] shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 disabled:opacity-50"
                        >
                          {isLoading ? 'Submitting...' : 'Submit Attempt'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Fixed Scrollable Concept Card Popup Modal */}
      {showConceptModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="concept-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowConceptModal(false)}
        >
          <div
            className="modal-pop figma-card relative max-h-[85vh] w-full max-w-xl overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowConceptModal(false)}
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
                  Binary Search finds an element in a sorted array by repeatedly
                  dividing the search range in half.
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
              <ol className="mt-2.5 list-inside list-decimal space-y-1.5 font-medium opacity-90">
                <li>
                  Initialize <code className="font-mono font-bold">low = 0</code> and{' '}
                  <code className="font-mono font-bold">high = n - 1</code>.
                </li>
                <li>
                  Compute{' '}
                  <code className="font-mono font-bold">
                    mid = floor((low + high) / 2)
                  </code>
                  .
                </li>
                <li>
                  If <code className="font-mono font-bold">array[mid] == target</code>, found!
                </li>
                <li>
                  If <code className="font-mono font-bold">array[mid] &lt; target</code>, set{' '}
                  <code className="font-mono font-bold">low = mid + 1</code>.
                </li>
                <li>
                  If <code className="font-mono font-bold">array[mid] &gt; target</code>, set{' '}
                  <code className="font-mono font-bold">high = mid - 1</code>.
                </li>
                <li>
                  Repeat while <code className="font-mono font-bold">low &lt;= high</code>.
                </li>
              </ol>
            </div>

            <p
              className={`mt-4 text-xs font-semibold ${
                isDark ? 'text-slate-300' : 'text-black/70'
              }`}
            >
              Important: Input must be sorted ascending · Distinct elements · Time O(log n) · Space O(1).
            </p>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowConceptModal(false)}
                className="font-display h-11 w-[170px] rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-5 text-sm font-extrabold tracking-tight text-[#0f172a] shadow-[3px_3px_0px_#1a1817] transition hover:-translate-y-0.5 active:translate-y-0.5"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
