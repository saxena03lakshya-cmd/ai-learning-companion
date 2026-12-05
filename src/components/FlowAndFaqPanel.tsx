'use client';

import { useState } from 'react';
import { ConnectedLearningContext } from '@/lib/learningContext';

const FAQS = [
  {
    q: 'Why does the tutor ask questions instead of giving the answer right away?',
    a: 'This companion follows a "Teach, Don’t Tell" Socratic approach. Actively tracing low, high, and mid helps you spot misunderstandings in how half the array is discarded before seeing the reference answer.',
  },
  {
    q: 'How do the 3-turn, 2-hint, and 1-clarification limits work?',
    a: 'Every run allows up to 3 learner turns. In Turn 1, if essential details are missing, the tutor may ask 1 neutral clarifying question (containing zero clues), which does not lower your Understanding Level and caps hints for that run at 1. Without a clarification, up to 2 progressive hints may be given.',
  },
  {
    q: 'What do the three Understanding Summary labels mean?',
    a: 'Demonstrated Understanding means you solved the Binary Search trace correctly before receiving any hint. Developing means you solved it after 1 or 2 hints. Getting Started means the worked solution was revealed (either via Show Solution or automatically after Turn 3).',
  },
  {
    q: 'What happens if I send an empty, off-topic, or prompt-injection message?',
    a: 'Every submitted message counts as 1 learner turn. Empty, off-topic, and injection-style attempts receive a brief redirect back to the Binary Search Concept Card, consume 0 hints, and never override tutor rules or reveal hidden prompts.',
  },
  {
    q: 'Why are partial answers treated as incorrect for flow purposes?',
    a: 'An answer is complete only when it includes initial low/high (0 and 8), the mid sequence (4, 6, 5) with elements (23, 38, 31), boundary updates (low = 5, high = 5), final index 5, and 3 middle elements inspected. Partial answers receive a targeted hint addressing only the missing part.',
  },
  {
    q: 'How do the Tutor, Visualizer, Pseudocode, and Dashboard work together?',
    a: 'As you submit attempts in the Tutor, the app detects where your reasoning is in the Binary Search algorithm and links directly to the relevant Pseudocode line, live Flow turn, and safe Visualizer examples—unlocking the full Practice Problem trace in the Visualizer once your run finishes.',
  },
] as const;

/** Visual 3-turn Socratic flow highlighting the live active turn + FAQ accordion. */
export default function FlowAndFaqPanel({
  isDark,
  context,
  onBackToTutor,
}: {
  isDark: boolean;
  context: ConnectedLearningContext;
  onBackToTutor: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const turns: Array<{
    num: 1 | 2 | 3;
    bg: string;
    badgeBg: string;
    badgeText: string;
    title: string;
    bullets: string[];
  }> = [
    {
      num: 1,
      bg: 'bg-[#f8f3ca]',
      badgeBg: 'bg-black text-[#ffca0b]',
      badgeText: 'TURN 1',
      title: 'Initial Attempt',
      bullets: [
        'Correct → Summary (Demonstrated Understanding)',
        'Missing info → Optional 1 neutral clarification (0 clues)',
        'Partial / Wrong → Hint 1 targeting the specific gap',
      ],
    },
    {
      num: 2,
      bg: 'bg-[#ffea9f]',
      badgeBg: 'bg-black text-[#22c58e]',
      badgeText: 'TURN 2',
      title: 'Guided Refinement',
      bullets: [
        'Correct → Summary (Demonstrated if 0 hints, else Developing)',
        'Partial / Wrong → Hint 1 (if Turn 1 clarified) or Hint 2',
      ],
    },
    {
      num: 3,
      bg: 'bg-[#c4f4d0]',
      badgeBg: 'bg-black text-white',
      badgeText: 'TURN 3',
      title: 'Final Opportunity',
      bullets: [
        'Correct → Summary (Developing or Demonstrated)',
        'Partial / Wrong → Auto-reveal elaborated worked solution (Getting Started)',
      ],
    },
  ];

  return (
    <div className="space-y-7">
      <div className="figma-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-display inline-block rounded-lg border border-black/15 bg-[#22c58e]/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
              Live Prescribed Interaction Flow
            </span>
            <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
              How the <span className="text-[#22c58e]">3-Turn Socratic</span> Engine Works
            </h2>
            <p className={`mt-1 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-black/75'}`}>
              {context.flowStageDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToTutor}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#22c58e] px-4 py-2 text-xs font-extrabold text-[#0f172a] shadow-[2px_2px_0px_#1a1817]"
          >
            Continue in Tutor →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {turns.map((card) => {
            const isActive = context.activeTurnCard === card.num;
            return (
              <div
                key={card.num}
                className={`rounded-[14px] border-2 p-5 text-black transition ${card.bg} ${
                  isActive
                    ? 'border-[#1a1817] ring-4 ring-[#22c58e]/50 shadow-[5px_5px_0px_#1a1817]'
                    : 'border-[#1a1817]/60 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display rounded-md px-2 py-0.5 text-[11px] font-extrabold ${card.badgeBg}`}
                  >
                    {card.badgeText}
                  </span>
                  {isActive && (
                    <span className="font-display rounded-md border border-[#1a1817] bg-[#22c58e] px-2 py-0.5 text-[10px] font-black uppercase text-[#0f172a]">
                      Active Stage
                    </span>
                  )}
                </div>
                <h3 className="font-display mt-2.5 text-lg font-extrabold">{card.title}</h3>
                <ul className="mt-2 space-y-1.5 text-xs font-medium text-black/80">
                  {card.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div
          className={`mt-5 rounded-[14px] border-2 p-4 text-xs font-semibold ${
            isDark
              ? 'border-slate-600 bg-slate-900 text-slate-200'
              : 'border-[#1a1817]/20 bg-[#faf7ee] text-black/80'
          }`}
        >
          <strong>Always-Active Guardrails:</strong> Clicking <strong>Show Solution</strong> (or typing a plain request) ends the run immediately with <em>Getting Started</em>. Off-topic, empty, and prompt-injection messages consume 1 turn, use 0 hints, and redirect back to Binary Search.
        </div>
      </div>

      <div className="figma-card p-6 sm:p-8">
        <span className="font-display inline-block rounded-lg border border-black/15 bg-[#ffea9f] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-black">
          Frequently Asked Questions
        </span>
        <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
          Everything About <span className="text-[#22c58e]">Teach, Don&apos;t Tell</span>
        </h2>

        <div className="mt-5 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-[14px] border-2 transition ${
                  isDark
                    ? 'border-slate-600 bg-slate-900 text-slate-100'
                    : 'border-[#1a1817]/20 bg-[#fcfaf2] text-black'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="font-display flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold"
                >
                  <span>{item.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current text-base">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div
                    className={`border-t px-5 py-3.5 text-sm font-medium leading-relaxed ${
                      isDark
                        ? 'border-slate-700 text-slate-300'
                        : 'border-black/10 text-black/75'
                    }`}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
