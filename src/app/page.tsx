'use client';

import { useState } from 'react';
import { PRACTICE_ARRAY, TARGET_ELEMENT } from '@/lib/conceptCard';
import {
  createInitialRunState,
  getMaxHintsForRun,
  MAX_TURNS,
  RunState,
  TutorAction,
  UnderstandingLabel,
} from '@/lib/tutorEngine';

interface AlertStyle {
  title: string;
  subtitle: string;
  container: string;
  iconBg: string;
  badge: string;
  icon: 'check' | 'bulb' | 'help' | 'shield' | 'sparkles';
}

function getActionBadge(action?: TutorAction): { label: string; className: string } | null {
  switch (action) {
    case 'accept_correct':
      return {
        label: 'Correct Trace',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'ask_clarification':
      return {
        label: 'Clarifying Question',
        className: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 'give_hint':
      return {
        label: 'Progressive Hint',
        className: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'redirect':
      return {
        label: 'Guardrail Redirect',
        className: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'reveal_solution':
      return {
        label: 'Worked Solution',
        className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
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
        title: 'Trace Verified!',
        subtitle: 'You accurately traced Binary Search. Review your Understanding Summary below.',
        container: 'border-emerald-200 bg-emerald-50/90 text-emerald-950',
        iconBg: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30',
        badge: 'Success',
        icon: 'check',
      };
    case 'give_hint':
      return {
        title: 'Progressive Hint Active',
        subtitle: 'Use this clue to narrow down the missing iterations or boundary updates.',
        container: 'border-amber-200 bg-amber-50/90 text-amber-950',
        iconBg: 'bg-amber-500 text-white shadow-md shadow-amber-500/30',
        badge: 'Hint',
        icon: 'bulb',
      };
    case 'ask_clarification':
      return {
        title: 'Neutral Clarification Requested',
        subtitle: 'Answering this clarification does not lower your Understanding Level.',
        container: 'border-sky-200 bg-sky-50/90 text-sky-950',
        iconBg: 'bg-sky-500 text-white shadow-md shadow-sky-500/30',
        badge: 'Clarify',
        icon: 'help',
      };
    case 'redirect':
      return {
        title: 'Stay Focused on the Concept Card',
        subtitle: 'This turn was counted, and 0 hints were deducted.',
        container: 'border-rose-200 bg-rose-50/90 text-rose-950',
        iconBg: 'bg-rose-500 text-white shadow-md shadow-rose-500/30',
        badge: 'Redirect',
        icon: 'shield',
      };
    case 'reveal_solution':
      return {
        title:
          outcome === 'show_solution'
            ? 'Worked Solution Displayed'
            : 'Final Turn Reached — Solution Revealed',
        subtitle: 'Inspect the step-by-step Binary Search trace and review your summary below.',
        container: 'border-indigo-200 bg-indigo-50/90 text-indigo-950',
        iconBg: 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30',
        badge: 'Solution',
        icon: 'sparkles',
      };
  }
}

function getSummaryTheme(label: UnderstandingLabel) {
  switch (label) {
    case 'Demonstrated Understanding':
      return {
        pill: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/25',
        border: 'border-emerald-200',
        headerBg: 'bg-gradient-to-r from-emerald-50 to-teal-50',
        iconBg: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30',
      };
    case 'Developing':
      return {
        pill: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
        border: 'border-amber-200',
        headerBg: 'bg-gradient-to-r from-amber-50 to-orange-50',
        iconBg: 'bg-amber-500 text-white shadow-lg shadow-amber-500/30',
      };
    case 'Getting Started':
      return {
        pill: 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25',
        border: 'border-indigo-200',
        headerBg: 'bg-gradient-to-r from-indigo-50 to-violet-50',
        iconBg: 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30',
      };
  }
}

function AlertIcon({ type }: { type: AlertStyle['icon'] }) {
  switch (type) {
    case 'check':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'bulb':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18h6m-5 3h4M12 3a6 6 0 00-4 10.47c.64.58 1 1.4 1 2.26V16h6v-.27c0-.86.36-1.68 1-2.26A6 6 0 0012 3z" />
        </svg>
      );
    case 'help':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.23 9a3.5 3.5 0 016.77 1.2c0 2.1-3 2.8-3 4.3m.01 3.5h.01" />
        </svg>
      );
    case 'shield':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3zm0 6v4m0 3h.01" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
        </svg>
      );
  }
}

export default function HomePage() {
  const [runState, setRunState] = useState<RunState>(() => createInitialRunState());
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

      setRunState(data.state);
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
    <div className="relative min-h-screen overflow-x-hidden bg-[#F4F6FB] text-slate-900">
      {/* Ambient 3D Backdrop Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-200/45 blur-3xl" />
        <div className="absolute -right-24 top-16 h-96 w-96 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-violet-200/35 blur-3xl" />
      </div>

      {/* Floating Header Bar */}
      <header className="relative z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            {/* 3D Isometric Prism Emblem */}
            <div className="float-3d flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 border-indigo-800 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z"
                  fill="rgba(255,255,255,0.18)"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 22V12M12 12L20 6.5M12 12L4 6.5"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  AI Learning Companion
                </h1>
                <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-block">
                  Socratic Mode
                </span>
              </div>
              <p className="text-sm text-slate-600">
                Teach, Don&apos;t Tell — Interactive Binary Search Discovery
              </p>
            </div>
          </div>

          {/* 3D Status Counter Pills */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 border-b-2 bg-white px-3 py-1.5 text-slate-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Turn {runState.turnCount} / {MAX_TURNS}
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 border-b-2 bg-amber-50 px-3 py-1.5 text-amber-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Hints {runState.hintsUsed} / {maxHints}
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-sky-200 border-b-2 bg-sky-50 px-3 py-1.5 text-sky-900 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              Clarification: {runState.clarificationUsed ? 'Used' : 'Available (Turn 1)'}
            </div>
            {runState.usedFallback && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 border-b-2 bg-rose-50 px-3 py-1.5 text-rose-800 shadow-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                Fallback Mode (AI Unavailable)
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-column Workspace */}
      <main className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Column: 3D Practice Problem Deck & Concept Card Modal Trigger */}
        <section
          aria-label="Practice Problem and Concept Card"
          className="space-y-5 lg:col-span-5"
        >
          {/* Floating Practice Problem Modal Card */}
          <div className="card-3d rounded-3xl border border-slate-200/90 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-md shadow-indigo-500/30">
                  BS
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Practice Problem
                </h2>
              </div>

              <span className="rounded-xl border-b-2 border-indigo-800 bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1 text-xs font-bold text-white shadow-md shadow-indigo-500/25">
                Target: {TARGET_ELEMENT}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Sorted Array (0-indexed)</span>
              <span>
                {inspectedIdx !== null
                  ? `Array[${inspectedIdx}] = ${PRACTICE_ARRAY[inspectedIdx]}`
                  : 'Tap any 3D tile to inspect'}
              </span>
            </div>

            {/* 3D Tactile Array Keycap Tiles */}
            <div className="mt-3 grid grid-cols-9 gap-1.5 text-center">
              {PRACTICE_ARRAY.map((val, idx) => {
                const isRevealedTarget = isCompleted && idx === 5;
                const isInspected = inspectedIdx === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInspectedIdx(idx)}
                    className={`group flex flex-col items-center rounded-xl border px-1 py-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                      isRevealedTarget
                        ? 'tile-3d-found -translate-y-0.5 border-emerald-500 bg-gradient-to-b from-emerald-50 to-emerald-100 text-emerald-950'
                        : isInspected
                          ? 'tile-3d -translate-y-0.5 border-indigo-400 bg-gradient-to-b from-indigo-50 to-white text-indigo-950'
                          : 'tile-3d border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 hover:-translate-y-1 active:translate-y-0.5'
                    }`}
                    aria-label={`Index ${idx}, value ${val}`}
                  >
                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-indigo-500">
                      {idx}
                    </span>
                    <span className="font-mono text-sm font-bold">{val}</span>
                  </button>
                );
              })}
            </div>

            {/* Required Trace Checklist */}
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-xs text-slate-700">
              <p className="font-bold text-slate-900">
                Your task — explain how Binary Search locates {TARGET_ELEMENT}:
              </p>
              <ol className="mt-2 list-inside list-decimal space-y-1.5">
                <li>
                  Initial values of <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">low</code> and{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">high</code>.
                </li>
                <li>
                  The <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">mid</code> index and{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">array[mid]</code> in every iteration.
                </li>
                <li>
                  How <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">low</code> or{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-indigo-700">high</code> updates after each comparison.
                </li>
                <li>The final index where the target is found.</li>
                <li>The number of middle elements inspected.</li>
              </ol>
            </div>
          </div>

          {/* Concept Card Quick Summary + Popup Modal Trigger */}
          <div className="card-3d rounded-3xl border border-slate-200/90 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Concept Card — Binary Search
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Source of truth for formulas, rules, and checkpoints
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConceptModal(true)}
                className="rounded-xl border border-indigo-200 border-b-3 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 active:translate-y-0.5"
              >
                Open Concept Card
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Elevated Tutoring Modal Workspace */}
        <section
          aria-label="Tutoring Session"
          className="card-3d flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white lg:col-span-7"
        >
          {/* Dynamic Figma-Style Alert Strip */}
          {latestAlert ? (
            <div
              role="status"
              className={`flex items-center gap-3 border-b px-5 py-3.5 transition-colors ${latestAlert.container}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${latestAlert.iconBg}`}
              >
                <AlertIcon type={latestAlert.icon} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold">{latestAlert.title}</p>
                  <span className="rounded-full bg-white/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                    {latestAlert.badge}
                  </span>
                </div>
                <p className="truncate text-xs opacity-85">{latestAlert.subtitle}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
                <AlertIcon type="sparkles" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Interactive Socratic Session Ready
                </p>
                <p className="text-xs text-slate-600">
                  Submit your step-by-step trace below (up to 3 turns, 2 hints max).
                </p>
              </div>
            </div>
          )}

          {/* Conversation Thread */}
          <div
            className="flex-1 space-y-4 overflow-y-auto p-5"
            style={{ minHeight: '320px', maxHeight: '500px' }}
          >
            {runState.messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/50 p-5 text-sm text-slate-700">
                <p className="font-bold text-slate-900">
                  Welcome! Ready to trace Binary Search?
                </p>
                <p className="mt-1 leading-relaxed">
                  Explain how Binary Search locates <strong>{TARGET_ELEMENT}</strong> in
                  the 3D array deck on the left. I will evaluate your reasoning and
                  guide you with progressive hints if needed.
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
                    <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold">
                        {isLearner ? 'You' : 'AI Tutor'}
                        {msg.turn ? ` · Turn ${msg.turn}` : ''}
                      </span>
                      {badge && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      )}
                    </div>
                    <div
                      className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                        isLearner
                          ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-white'
                          : 'border border-slate-200/90 bg-slate-50 text-slate-800'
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
                <div className="flex items-center gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm font-medium text-indigo-800">
                  <span className="h-2 w-2 animate-ping rounded-full bg-indigo-600" />
                  Evaluating your trace...
                </div>
              </div>
            )}
          </div>

          {/* Understanding Summary Result Popup Card */}
          {isCompleted && runState.summary && (() => {
            const theme = getSummaryTheme(runState.summary.label);
            return (
              <div
                className={`modal-pop mx-5 mb-5 overflow-hidden rounded-3xl border bg-white shadow-xl ${theme.border}`}
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 ${theme.headerBg}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl ${theme.iconBg}`}
                    >
                      <AlertIcon
                        type={
                          runState.summary.label === 'Demonstrated Understanding'
                            ? 'check'
                            : runState.summary.label === 'Developing'
                              ? 'bulb'
                              : 'sparkles'
                        }
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Run Complete
                      </p>
                      <h3 className="text-base font-bold text-slate-900">
                        Understanding Summary
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${theme.pill}`}
                  >
                    {runState.summary.label}
                  </span>
                </div>

                <div className="space-y-3 p-5">
                  <p className="text-sm leading-relaxed text-slate-700">
                    {runState.summary.explanation}
                  </p>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                    <span className="font-bold text-slate-900">
                      Recommended Next Step:{' '}
                    </span>
                    <span className="text-slate-700">
                      {runState.summary.nextStep}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartNewRun}
                    className="w-full rounded-2xl border-b-4 border-slate-950 bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 active:translate-y-0.5 active:border-b-2"
                  >
                    Start New Run
                  </button>
                </div>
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
              className="border-t border-slate-200/80 bg-slate-50/50 p-5"
            >
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
                >
                  {errorMsg}
                </div>
              )}

              <label htmlFor="learner-input" className="sr-only">
                Your Binary Search explanation
              </label>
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
                className="w-full rounded-2xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder-slate-400 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:bg-slate-100"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => submitTurn(true)}
                  disabled={isLoading}
                  className="rounded-xl border border-slate-300 border-b-4 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:translate-y-0.5 active:border-b-2 disabled:opacity-50"
                >
                  Show Solution
                </button>

                <div className="flex items-center gap-3">
                  <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                    Ctrl/Cmd + Enter · {input.length}/4000
                  </span>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="rounded-xl border-b-4 border-indigo-800 bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 active:translate-y-0.5 active:border-b-2 disabled:opacity-50"
                  >
                    {isLoading ? 'Submitting...' : 'Submit Attempt'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>
      </main>

      {/* Concept Card Popup Modal */}
      {showConceptModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="concept-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
          onClick={() => setShowConceptModal(false)}
        >
          <div
            className="modal-pop card-3d w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-sky-50 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/25">
                  <AlertIcon type="sparkles" />
                </span>
                <div>
                  <h2 id="concept-modal-title" className="text-base font-bold text-slate-900">
                    Concept Card — Binary Search
                  </h2>
                  <p className="text-xs text-slate-600">
                    Reference rules &amp; checkpoints
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConceptModal(false)}
                aria-label="Close Concept Card"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 p-6 text-sm leading-relaxed text-slate-700">
              <p>
                Binary Search locates an element in a <strong>sorted</strong>{' '}
                collection by repeatedly halving the search range.
              </p>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="font-bold text-slate-900">Algorithm Steps:</p>
                <ol className="mt-2 list-inside list-decimal space-y-1.5">
                  <li>
                    Initialize <code className="font-mono font-semibold">low = 0</code> and{' '}
                    <code className="font-mono font-semibold">high = n - 1</code>.
                  </li>
                  <li>
                    Compute{' '}
                    <code className="font-mono font-semibold">
                      mid = floor((low + high) / 2)
                    </code>
                    .
                  </li>
                  <li>
                    If <code className="font-mono font-semibold">array[mid] == target</code>, found!
                  </li>
                  <li>
                    If <code className="font-mono font-semibold">array[mid] &lt; target</code>, update{' '}
                    <code className="font-mono font-semibold">low = mid + 1</code>.
                  </li>
                  <li>
                    If <code className="font-mono font-semibold">array[mid] &gt; target</code>, update{' '}
                    <code className="font-mono font-semibold">high = mid - 1</code>.
                  </li>
                  <li>
                    Repeat while <code className="font-mono font-semibold">low &lt;= high</code>.
                  </li>
                </ol>
              </div>
              <p className="text-xs text-slate-500">
                Key properties: 0-based indexing, O(log n) time, O(1) iterative space, distinct sorted elements.
              </p>

              <button
                type="button"
                onClick={() => setShowConceptModal(false)}
                className="mt-2 w-full rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 active:translate-y-0.5 active:border-b-2"
              >
                Back to Tutoring Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
