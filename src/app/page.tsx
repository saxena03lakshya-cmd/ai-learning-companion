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
  iconBg: string;
  emoji: string;
  badgeText: string;
  badgeClass: string;
}

function getActionBadge(action?: TutorAction): { label: string; className: string } | null {
  switch (action) {
    case 'accept_correct':
      return {
        label: 'Correct Trace',
        className: 'bg-[#c4f4d0] text-black border-black/20',
      };
    case 'ask_clarification':
      return {
        label: 'Clarifying Question',
        className: 'bg-[#ffea9f] text-black border-black/20',
      };
    case 'give_hint':
      return {
        label: 'Progressive Hint',
        className: 'bg-[#ffca0b] text-black border-black/25',
      };
    case 'redirect':
      return {
        label: 'Guardrail Redirect',
        className: 'bg-[#f2f2f2] text-[#374151] border-black/20',
      };
    case 'reveal_solution':
      return {
        label: 'Worked Solution',
        className: 'bg-black text-[#ffca0b] border-black',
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
        iconBg: 'bg-[#ffea9f]',
        emoji: '🤨',
        badgeText: 'Clarify',
        badgeClass: 'bg-[#ffea9f] text-black',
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
        badgeClass: 'bg-black text-[#ffca0b]',
      };
  }
}

function getSummaryTheme(label: UnderstandingLabel) {
  switch (label) {
    case 'Demonstrated Understanding':
      return {
        iconBg: 'bg-[#c4f4d0]',
        emoji: '🎉',
        pill: 'bg-[#c4f4d0] text-black border-2 border-black/15',
      };
    case 'Developing':
      return {
        iconBg: 'bg-[#ffea9f]',
        emoji: '👍',
        pill: 'bg-[#ffca0b] text-black border-2 border-black/15',
      };
    case 'Getting Started':
      return {
        iconBg: 'bg-[#ffea9f]',
        emoji: '📘',
        pill: 'bg-[#f2f2f2] text-black border-2 border-black/15',
      };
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
    <div className="min-h-screen bg-[#f5f5f5] text-black">
      {/* Bold #FFCA0B Figma Cover-Inspired Top Accent Banner */}
      <header className="border-b-2 border-black bg-[#ffca0b]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-4 py-5 sm:px-6">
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

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-black sm:text-3xl">
                  AI Learning Companion
                </h1>
                <span className="font-display rounded-[10px] bg-black px-3 py-1 text-xs font-extrabold tracking-tight text-[#ffca0b]">
                  Teach, Don&apos;t Tell
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-black/80">
                Socratic Binary Search Tutor · Progressive Hints &amp; Live Evaluation
              </p>
            </div>
          </div>

          {/* Floating Bold Counter Chips */}
          <div className="font-display flex flex-wrap items-center gap-2.5 text-xs font-bold tracking-tight">
            <span className="rounded-[12px] border-2 border-black bg-white px-3.5 py-1.5 text-black shadow-[3px_3px_0px_#000]">
              Turn {runState.turnCount} / {MAX_TURNS}
            </span>
            <span className="rounded-[12px] border-2 border-black bg-[#ffea9f] px-3.5 py-1.5 text-black shadow-[3px_3px_0px_#000]">
              Hints {runState.hintsUsed} / {maxHints}
            </span>
            <span className="rounded-[12px] border-2 border-black bg-[#f2f2f2] px-3.5 py-1.5 text-black shadow-[3px_3px_0px_#000]">
              Clarification: {runState.clarificationUsed ? 'Used' : 'Available'}
            </span>
            {runState.usedFallback && (
              <span className="rounded-[12px] border-2 border-black bg-black px-3.5 py-1.5 text-[#ffca0b] shadow-[3px_3px_0px_rgba(0,0,0,0.3)]">
                Fallback Mode
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-column Workspace */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left Column: Practice Problem Modal Card + Concept Card Alert */}
        <section
          aria-label="Practice Problem and Concept Card"
          className="space-y-6 lg:col-span-5"
        >
          {/* Practice Problem Card */}
          <div className="figma-card p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[10px] border border-black/10 bg-[#ffea9f] text-2xl">
                  🎯
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-black">
                    Practice Problem
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-black/65">
                    Sorted 0-indexed array · Distinct elements
                  </p>
                </div>
              </div>

              {/* 3D Claymorphic Target Badge */}
              <div className="clay-3d-badge font-display shrink-0 rounded-[12px] px-3.5 py-1.5 text-xs font-extrabold tracking-tight text-black">
                Target: {TARGET_ELEMENT}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-xs font-bold tracking-tight text-[#374151]">
              <span>Interactive 3D Array Deck</span>
              <span className="rounded-md bg-[#f2f2f2] px-2 py-0.5 font-mono text-[11px] font-bold text-black">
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
                    className={`flex flex-col items-center rounded-[10px] border-2 border-black px-1 py-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black ${
                      isRevealedTarget
                        ? 'tile-keycap-found -translate-y-0.5 border-emerald-700 bg-[#c4f4d0] text-black'
                        : isInspected
                          ? 'tile-keycap -translate-y-0.5 bg-[#ffea9f] text-black'
                          : 'tile-keycap bg-white text-black hover:-translate-y-1 hover:bg-[#ffea9f]/45 active:translate-y-0.5'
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
            <div className="mt-6 rounded-[14px] border border-black/10 bg-[#f5f5f5] p-4 text-xs text-black">
              <p className="font-display text-sm font-extrabold tracking-tight text-black">
                Explain how Binary Search locates {TARGET_ELEMENT}:
              </p>
              <ol className="mt-2.5 list-inside list-decimal space-y-1.5 font-medium text-black/80">
                <li>
                  Initial values of <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">low</code> and{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">high</code>.
                </li>
                <li>
                  The <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">mid</code> index and{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">array[mid]</code> in every iteration.
                </li>
                <li>
                  How <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">low</code> or{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono font-bold text-black">high</code> changes after each comparison.
                </li>
                <li>The final index where the target is found.</li>
                <li>The number of middle elements inspected.</li>
              </ol>
            </div>
          </div>

          {/* Figma Alert-Style Concept Card Trigger */}
          <div className="figma-alert-sm flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-black/10 bg-[#ffea9f] text-xl">
                📘
              </div>
              <div>
                <p className="font-display text-sm font-extrabold tracking-tight text-black">
                  Binary Search Concept Card
                </p>
                <p className="text-xs font-medium text-black/65">
                  Formula, rules &amp; checkpoints
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowConceptModal(true)}
              className="font-display shrink-0 rounded-[12px] border border-black/15 bg-[#f2f2f2] px-4 py-2.5 text-sm font-bold text-black transition hover:bg-[#e5e5e5] active:translate-y-0.5"
            >
              Open
            </button>
          </div>
        </section>

        {/* Right Column: Main Tutoring Popup Card */}
        <section
          aria-label="Tutoring Session"
          className="figma-card flex flex-col overflow-hidden lg:col-span-7"
        >
          {/* Bold Figma Alert Header Strip */}
          {latestAlert ? (
            <div
              role="status"
              className="flex items-center justify-between gap-4 border-b border-black/10 bg-white px-6 py-4"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-black/10 text-2xl ${latestAlert.iconBg}`}
                >
                  {latestAlert.emoji}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-extrabold tracking-tight text-black">
                      {latestAlert.title}
                    </p>
                    <span
                      className={`font-display rounded-[8px] border border-black/10 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${latestAlert.badgeClass}`}
                    >
                      {latestAlert.badgeText}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-black/65">
                    {latestAlert.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 border-b border-black/10 bg-white px-6 py-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-black/10 bg-[#ffea9f] text-2xl">
                👍
              </div>
              <div>
                <p className="font-display text-lg font-extrabold tracking-tight text-black">
                  Socratic Tutoring Session Ready
                </p>
                <p className="mt-0.5 text-xs font-medium text-black/65">
                  Submit your trace below — up to 3 turns and 2 progressive hints.
                </p>
              </div>
            </div>
          )}

          {/* Conversation Thread */}
          <div
            className="flex-1 space-y-4 overflow-y-auto bg-[#fafafa] p-6"
            style={{ minHeight: '320px', maxHeight: '480px' }}
          >
            {runState.messages.length === 0 ? (
              <div className="rounded-[14px] border-2 border-dashed border-black/20 bg-white p-5 text-sm text-black">
                <p className="font-display text-base font-extrabold tracking-tight text-black">
                  Ready to discover Binary Search?
                </p>
                <p className="mt-1.5 font-medium leading-relaxed text-black/70">
                  Write your explanation of how Binary Search locates{' '}
                  <strong className="font-extrabold text-black">{TARGET_ELEMENT}</strong> in the
                  array on the left. Include <code className="font-mono font-bold">low</code>,{' '}
                  <code className="font-mono font-bold">high</code>, <code className="font-mono font-bold">mid</code>, updates,
                  final index, and middle elements inspected.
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
                    <div className="mb-1.5 flex items-center gap-2 text-xs text-[#4f4f4f]">
                      <span className="font-display font-extrabold text-black">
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
                          ? 'bg-black text-[#f5f5f5]'
                          : 'border border-black/15 bg-white text-black shadow-sm'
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
                <div className="font-display rounded-[12px] border border-black/15 bg-white px-4 py-3 text-sm font-bold text-[#374151]">
                  Evaluating your Binary Search trace...
                </div>
              </div>
            )}
          </div>

          {/* Bold Understanding Summary Result Modal Card */}
          {isCompleted && runState.summary && (() => {
            const theme = getSummaryTheme(runState.summary.label);
            return (
              <div className="modal-pop border-t border-black/10 bg-white p-6 sm:p-7">
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-18 w-18 items-center justify-center rounded-full border-2 border-black/15 text-3xl shadow-sm ${theme.iconBg}`}
                  >
                    {theme.emoji}
                  </div>

                  <h3 className="font-display mt-4 text-2xl font-extrabold tracking-[-0.02em] text-black">
                    Understanding Summary
                  </h3>

                  <span
                    className={`font-display mt-2.5 rounded-[12px] px-4 py-1 text-xs font-extrabold tracking-tight ${theme.pill}`}
                  >
                    {runState.summary.label}
                  </span>

                  <p className="mt-3 max-w-lg text-sm font-medium leading-relaxed text-black/75">
                    {runState.summary.explanation}
                  </p>
                </div>

                <div className="mt-5 rounded-[14px] border border-black/15 bg-[#f5f5f5] p-4 text-sm text-black">
                  <span className="font-display font-extrabold">Recommended Next Step: </span>
                  <span className="font-medium text-[#374151]">
                    {runState.summary.nextStep}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleStartNewRun}
                  className="font-display mt-5 h-12 w-full rounded-[10px] border-2 border-black bg-black px-5 text-base font-bold tracking-tight text-[#f5f5f5] transition hover:-translate-y-0.5 hover:bg-black/90 active:translate-y-0.5"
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
              className="border-t border-black/10 bg-white p-6"
            >
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-3 rounded-[10px] border border-black/20 bg-[#ffea9f] px-3.5 py-2 text-xs font-bold text-black"
                >
                  {errorMsg}
                </div>
              )}

              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="learner-input"
                  className="font-display text-sm font-bold text-black"
                >
                  Your Binary Search trace
                </label>
                <span className="text-xs font-semibold text-[#6b7280]">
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
                className="w-full rounded-[10px] border-2 border-black bg-white px-4 py-3 text-sm font-medium text-black placeholder-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#ffca0b] disabled:bg-[#f5f5f5]"
              />

              <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={() => submitTurn(true)}
                  disabled={isLoading}
                  className="font-display h-12 min-w-[155px] rounded-[10px] border-2 border-black bg-white px-5 text-sm font-bold tracking-tight text-black transition hover:-translate-y-0.5 hover:bg-[#f5f5f5] active:translate-y-0.5 disabled:opacity-50"
                >
                  Show Solution
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="font-display h-12 min-w-[175px] rounded-[10px] border-2 border-black bg-black px-5 text-sm font-bold tracking-tight text-[#f5f5f5] transition hover:-translate-y-0.5 hover:bg-black/90 active:translate-y-0.5 disabled:opacity-50"
                >
                  {isLoading ? 'Submitting...' : 'Submit Attempt'}
                </button>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => setShowConceptModal(false)}
        >
          <div
            className="modal-pop figma-card relative w-full max-w-xl p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowConceptModal(false)}
              aria-label="Close Concept Card"
              className="absolute right-3 top-3 transition hover:opacity-80"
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

            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] border border-black/10 bg-[#ffea9f] text-2xl">
                📘
              </div>
              <div>
                <h2
                  id="concept-modal-title"
                  className="font-display text-2xl font-extrabold tracking-[-0.02em] text-black"
                >
                  Concept Card — Binary Search
                </h2>
                <p className="mt-2 text-sm font-medium leading-relaxed text-black/70">
                  Binary Search finds an element in a sorted array by repeatedly
                  dividing the search range in half.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[14px] border border-black/15 bg-[#f5f5f5] p-4 text-xs text-black">
              <p className="font-display text-sm font-extrabold">
                Algorithm Steps (0-indexed ascending):
              </p>
              <ol className="mt-2.5 list-inside list-decimal space-y-1.5 font-medium text-[#374151]">
                <li>
                  Initialize <code className="font-mono font-bold text-black">low = 0</code> and{' '}
                  <code className="font-mono font-bold text-black">high = n - 1</code>.
                </li>
                <li>
                  Compute{' '}
                  <code className="font-mono font-bold text-black">
                    mid = floor((low + high) / 2)
                  </code>
                  .
                </li>
                <li>
                  If <code className="font-mono font-bold text-black">array[mid] == target</code>, found!
                </li>
                <li>
                  If <code className="font-mono font-bold text-black">array[mid] &lt; target</code>, set{' '}
                  <code className="font-mono font-bold text-black">low = mid + 1</code>.
                </li>
                <li>
                  If <code className="font-mono font-bold text-black">array[mid] &gt; target</code>, set{' '}
                  <code className="font-mono font-bold text-black">high = mid - 1</code>.
                </li>
                <li>
                  Repeat while <code className="font-mono font-bold text-black">low &lt;= high</code>.
                </li>
              </ol>
            </div>

            <p className="mt-4 text-xs font-semibold text-black/70">
              Important: Input must be sorted ascending · Distinct elements · Time O(log n) · Space O(1).
            </p>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => setShowConceptModal(false)}
                className="font-display h-12 w-[180px] rounded-[10px] border-2 border-black bg-black px-5 text-base font-bold tracking-tight text-[#f5f5f5] transition hover:-translate-y-0.5 active:translate-y-0.5"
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
