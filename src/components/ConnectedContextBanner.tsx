'use client';

import { ConnectedLearningContext } from '@/lib/learningContext';
import { ActiveTab } from '@/lib/tutorPresentation';

/**
 * Shared connected banner rendered across non-Tutor views so learners can see
 * how their current Tutor turn, detected gap, pseudocode line, and visualizer relate.
 */
export default function ConnectedContextBanner({
  context,
  activeTab,
  isDark,
  onNavigate,
}: {
  context: ConnectedLearningContext;
  activeTab: ActiveTab;
  isDark: boolean;
  onNavigate: (tab: ActiveTab, opts?: { line?: number; presetId?: string }) => void;
}) {
  return (
    <div
      className={`mb-6 rounded-[16px] border-2 p-4 sm:p-5 ${
        isDark
          ? 'border-slate-600 bg-slate-900/95 text-slate-100'
          : 'border-[#1a1817] bg-[#faf4dc] text-black shadow-[6px_6px_0px_rgba(26,24,23,0.16)]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display rounded-md border border-[#1a1817] bg-[#22c58e] px-2 py-0.5 text-[11px] font-extrabold text-[#0f172a]">
              CONNECTED FLOW
            </span>
            <span className="font-display text-sm font-extrabold">
              {context.flowStageTitle}
            </span>
          </div>
          <p
            className={`mt-1.5 text-xs font-medium leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-black/80'
            }`}
          >
            {context.elaboratedConceptBridge}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('tutor')}
            className="font-display rounded-[10px] border-2 border-[#1a1817] bg-black px-3 py-1.5 text-xs font-bold text-[#ffca0b] transition hover:-translate-y-0.5"
          >
            ← Back to Tutor
          </button>

          {activeTab !== 'pseudocode' && (
            <button
              type="button"
              onClick={() =>
                onNavigate('pseudocode', { line: context.recommendedPseudocodeLine })
              }
              className="font-display rounded-[10px] border-2 border-[#1a1817] bg-white px-3 py-1.5 text-xs font-bold text-black transition hover:bg-[#ffea9f]"
            >
              Pseudocode Line {context.recommendedPseudocodeLine + 1} →
            </button>
          )}

          {activeTab !== 'visualizer' && (
            <button
              type="button"
              onClick={() =>
                onNavigate('visualizer', { presetId: context.recommendedVisualizerPresetId })
              }
              className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#c4f4d0] px-3 py-1.5 text-xs font-bold text-black transition hover:brightness-95"
            >
              {context.canViewPracticeVisualizer
                ? 'Replay Practice Trace →'
                : 'Open Visualizer →'}
            </button>
          )}

          {activeTab !== 'flow' && (
            <button
              type="button"
              onClick={() => onNavigate('flow')}
              className="font-display rounded-[10px] border-2 border-[#1a1817] bg-[#ffea9f] px-3 py-1.5 text-xs font-bold text-black transition hover:bg-[#ffca0b]"
            >
              Turn {context.activeTurnCard} in Flow →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
