'use client';

import { useState } from 'react';

const FAQS = [
  {
    q: 'Why does the tutor ask questions instead of giving the answer right away?',
    a: 'This companion follows a "Teach, Don’t Tell" Socratic approach. Active reasoning helps you spot gaps in boundary updates and middle-index calculations before seeing the worked trace.',
  },
  {
    q: 'How do the 3-turn, 2-hint, and 1-clarification limits work?',
    a: 'Every run allows up to 3 learner turns. If you need a neutral clarifying question in Turn 1, it does not lower your score, and at most 1 hint can be given afterward. Without a clarification, up to 2 progressive hints are available.',
  },
  {
    q: 'What do the three Understanding Summary labels mean?',
    a: 'Demonstrated Understanding means you solved the trace before receiving any hint. Developing means you solved it after 1 or 2 hints. Getting Started means the worked solution was revealed (either via Show Solution or after Turn 3).',
  },
  {
    q: 'What happens if I send an empty, off-topic, or prompt-injection message?',
    a: 'It consumes 1 learner turn and receives a brief redirect back to the Binary Search Concept Card, while consuming 0 hints and never overriding tutor rules.',
  },
  {
    q: 'What is Fallback Mode?',
    a: 'Generative AI (Gemini) powers the primary tutoring experience. Only if the AI provider is unavailable or rate-limited does the app switch to a clearly labelled deterministic fallback so your session never crashes.',
  },
];

export default function FlowAndFaqPanel({ isDark }: { isDark: boolean }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-7">
      {/* Problem & Tutoring Flow Architecture */}
      <div className="figma-card p-6 sm:p-8">
        <span className="font-display inline-block rounded-lg border border-black/15 bg-[#22c58e]/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#10b981]">
          Prescribed Interaction Flow
        </span>
        <h2 className="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
          How the <span className="text-[#22c58e]">3-Turn Socratic</span> Engine Works
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#f8f3ca] p-5 text-black">
            <span className="font-display rounded-md bg-black px-2 py-0.5 text-[11px] font-extrabold text-[#ffca0b]">
              TURN 1
            </span>
            <h3 className="font-display mt-2.5 text-lg font-extrabold">
              Initial Attempt
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs font-medium text-black/80">
              <li>• Correct → Summary (<strong>Demonstrated Understanding</strong>)</li>
              <li>• Missing info → Optional 1 neutral clarification (0 clues)</li>
              <li>• Partial / Wrong → <strong>Hint 1</strong> targeting the gap</li>
            </ul>
          </div>

          <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#ffea9f] p-5 text-black">
            <span className="font-display rounded-md bg-black px-2 py-0.5 text-[11px] font-extrabold text-[#22c58e]">
              TURN 2
            </span>
            <h3 className="font-display mt-2.5 text-lg font-extrabold">
              Guided Refinement
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs font-medium text-black/80">
              <li>• Correct → Summary (<strong>Demonstrated</strong> if 0 hints, else <strong>Developing</strong>)</li>
              <li>• Partial / Wrong → Next applicable hint (<strong>Hint 1</strong> if Turn 1 clarified, else <strong>Hint 2</strong>)</li>
            </ul>
          </div>

          <div className="rounded-[14px] border-2 border-[#1a1817] bg-[#c4f4d0] p-5 text-black">
            <span className="font-display rounded-md bg-black px-2 py-0.5 text-[11px] font-extrabold text-white">
              TURN 3
            </span>
            <h3 className="font-display mt-2.5 text-lg font-extrabold">
              Final Opportunity
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs font-medium text-black/80">
              <li>• Correct → Summary (<strong>Developing</strong> or <strong>Demonstrated</strong>)</li>
              <li>• Partial / Wrong → Auto-reveal worked solution + Summary (<strong>Getting Started</strong>)</li>
            </ul>
          </div>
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

      {/* FAQ Accordion */}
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
