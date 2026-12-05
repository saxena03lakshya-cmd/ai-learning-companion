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

function getActionBadge(action?: TutorAction): { label: string; className: string } | null {
  switch (action) {
    case 'accept_correct':
      return {
        label: 'Correct Trace',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
    case 'ask_clarification':
      return {
        label: 'Clarifying Question',
        className: 'bg-sky-100 text-sky-800 border-sky-200',
      };
    case 'give_hint':
      return {
        label: 'Progressive Hint',
        className: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    case 'redirect':
      return {
        label: 'Redirect',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
      };
    case 'reveal_solution':
      return {
        label: 'Worked Solution',
        className: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      };
    default:
      return null;
  }
}

function getSummaryBadgeStyle(label: UnderstandingLabel): string {
  switch (label) {
    case 'Demonstrated Understanding':
      return 'bg-emerald-600 text-white';
    case 'Developing':
      return 'bg-amber-500 text-white';
    case 'Getting Started':
      return 'bg-indigo-600 text-white';
  }
}

export default function HomePage() {
  const [runState, setRunState] = useState<RunState>(() => createInitialRunState());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);

  const maxHints = getMaxHintsForRun(runState.clarificationUsed);
  const isCompleted = runState.status === 'completed';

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
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              AI Learning Companion
            </h1>
            <p className="text-sm text-slate-600">
              Teach, Don&apos;t Tell — Socratic Binary Search Tutor
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-slate-800">
              Turn {runState.turnCount} / {MAX_TURNS}
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">
              Hints {runState.hintsUsed} / {maxHints}
            </span>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sky-800">
              Clarification: {runState.clarificationUsed ? 'Used' : 'Available (Turn 1)'}
            </span>
            {runState.usedFallback && (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-800">
                Fallback Mode (AI Unavailable)
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-column Workspace */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Column: Always-Visible Practice Problem + Concept Card */}
        <section
          aria-label="Practice Problem and Concept Card"
          className="space-y-4 lg:col-span-5"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Practice Problem
              </h2>
              <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                Target: {TARGET_ELEMENT}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Sorted array (0-indexed):
            </p>

            <div className="mt-3 grid grid-cols-9 gap-1.5 text-center">
              {PRACTICE_ARRAY.map((val, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 py-1.5"
                >
                  <span className="text-[10px] font-medium text-slate-500">
                    {idx}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-900">
                    {val}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">
                Your task — explain how Binary Search locates {TARGET_ELEMENT}:
              </p>
              <ol className="mt-1.5 list-inside list-decimal space-y-1">
                <li>
                  Initial values of <code className="font-mono">low</code> and{' '}
                  <code className="font-mono">high</code>.
                </li>
                <li>
                  The <code className="font-mono">mid</code> index and{' '}
                  <code className="font-mono">array[mid]</code> in every iteration.
                </li>
                <li>
                  How <code className="font-mono">low</code> or{' '}
                  <code className="font-mono">high</code> updates after each comparison.
                </li>
                <li>The final index where the target is found.</li>
                <li>The number of middle elements inspected.</li>
              </ol>
            </div>
          </div>

          {/* Collapsible Concept Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <button
              type="button"
              onClick={() => setShowNotes((prev) => !prev)}
              className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-900"
              aria-expanded={showNotes}
            >
              <span>Concept Card — Binary Search Notes</span>
              <span className="text-xs font-medium text-indigo-600">
                {showNotes ? 'Hide' : 'Show'}
              </span>
            </button>

            {showNotes && (
              <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700">
                <p>
                  Binary Search finds an element in a <strong>sorted</strong>{' '}
                  collection by repeatedly dividing the search range in half.
                </p>
                <ul className="list-inside list-disc space-y-1">
                  <li>
                    Initialize <code className="font-mono">low = 0</code> and{' '}
                    <code className="font-mono">high = n - 1</code>.
                  </li>
                  <li>
                    Compute{' '}
                    <code className="font-mono">
                      mid = floor((low + high) / 2)
                    </code>
                    .
                  </li>
                  <li>
                    If <code className="font-mono">array[mid] == target</code>,
                    found!
                  </li>
                  <li>
                    If <code className="font-mono">array[mid] &lt; target</code>,
                    search right half: <code className="font-mono">low = mid + 1</code>.
                  </li>
                  <li>
                    If <code className="font-mono">array[mid] &gt; target</code>,
                    search left half: <code className="font-mono">high = mid - 1</code>.
                  </li>
                  <li>
                    Repeat while <code className="font-mono">low &lt;= high</code>.
                  </li>
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Tutoring Thread, Input & Understanding Summary */}
        <section
          aria-label="Tutoring Session"
          className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-7"
        >
          {/* Conversation History */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5" style={{ minHeight: '340px', maxHeight: '540px' }}>
            {runState.messages.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                <p className="font-medium text-slate-900">
                  Welcome! Ready to trace Binary Search?
                </p>
                <p className="mt-1">
                  Explain how Binary Search locates <strong>{TARGET_ELEMENT}</strong> in
                  the array on the left. You have up to <strong>3 turns</strong>.
                </p>
              </div>
            ) : (
              runState.messages.map((msg, i) => {
                const isLearner = msg.role === 'learner';
                const badge = !isLearner ? getActionBadge(msg.action) : null;

                return (
                  <div
                    key={i}
                    className={`flex flex-col ${
                      isLearner ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium">
                        {isLearner ? 'You' : 'AI Tutor'}
                        {msg.turn ? ` · Turn ${msg.turn}` : ''}
                      </span>
                      {badge && (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      )}
                    </div>
                    <div
                      className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        isLearner
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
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
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  Evaluating your trace...
                </div>
              </div>
            )}
          </div>

          {/* Understanding Summary Card */}
          {isCompleted && runState.summary && (
            <div className="mx-5 mb-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Understanding Summary
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getSummaryBadgeStyle(
                    runState.summary.label
                  )}`}
                >
                  {runState.summary.label}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                {runState.summary.explanation}
              </p>
              <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-sm">
                <span className="font-semibold text-slate-900">
                  Recommended Next Step:{' '}
                </span>
                <span className="text-slate-700">
                  {runState.summary.nextStep}
                </span>
              </div>
              <button
                type="button"
                onClick={handleStartNewRun}
                className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Start New Run
              </button>
            </div>
          )}

          {/* Input Area (Active Run Only) */}
          {!isCompleted && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitTurn(false);
              }}
              className="border-t border-slate-200 p-4"
            >
              {errorMsg && (
                <p className="mb-2 text-xs font-medium text-rose-600" role="alert">
                  {errorMsg}
                </p>
              )}

              <label htmlFor="learner-input" className="sr-only">
                Your Binary Search explanation
              </label>
              <textarea
                id="learner-input"
                rows={3}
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
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => submitTurn(true)}
                  disabled={isLoading}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Show Solution
                </button>

                <div className="flex items-center gap-3">
                  <span className="hidden text-xs text-slate-400 sm:inline">
                    Ctrl/Cmd + Enter to submit
                  </span>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isLoading ? 'Submitting...' : 'Submit Attempt'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
