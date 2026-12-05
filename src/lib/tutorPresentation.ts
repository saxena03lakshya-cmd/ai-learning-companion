import { RunOutcome, TutorAction, UnderstandingLabel } from './tutorEngine';

export type ActiveTab = 'tutor' | 'visualizer' | 'pseudocode' | 'dashboard' | 'flow';

export interface AlertStyle {
  title: string;
  subtitle: string;
  iconBg: string;
  emoji: string;
  badgeText: string;
  badgeClass: string;
}

export const NAV_TABS: readonly { id: ActiveTab; label: string }[] = [
  { id: 'tutor', label: 'Tutor' },
  { id: 'visualizer', label: 'Visualizer' },
  { id: 'pseudocode', label: 'Pseudocode' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'flow', label: 'Flow & FAQ' },
];

export const ACTION_BADGE_MAP: Record<TutorAction, { label: string; className: string }> = {
  accept_correct: {
    label: 'Correct Trace',
    className: 'bg-[#c4f4d0] text-black border-black/25',
  },
  ask_clarification: {
    label: 'Clarifying Question',
    className: 'bg-[#f8f3ca] text-black border-black/25',
  },
  give_hint: {
    label: 'Progressive Hint',
    className: 'bg-[#ffca0b] text-black border-black/30',
  },
  redirect: {
    label: 'Guardrail Redirect',
    className: 'bg-[#f2f2f2] text-[#374151] border-black/25',
  },
  reveal_solution: {
    label: 'Worked Solution',
    className: 'bg-[#215145] text-[#f8f3ca] border-black',
  },
};

export const SUMMARY_THEME_MAP: Record<
  UnderstandingLabel,
  { iconBg: string; emoji: string; pill: string }
> = {
  'Demonstrated Understanding': {
    iconBg: 'bg-[#c4f4d0]',
    emoji: '🎉',
    pill: 'bg-[#c4f4d0] text-black border-2 border-black/20',
  },
  Developing: {
    iconBg: 'bg-[#ffea9f]',
    emoji: '👍',
    pill: 'bg-[#ffca0b] text-black border-2 border-black/20',
  },
  'Getting Started': {
    iconBg: 'bg-[#f8f3ca]',
    emoji: '📘',
    pill: 'bg-[#f2f2f2] text-black border-2 border-black/20',
  },
};

const ALERT_MAP: Record<Exclude<TutorAction, 'reveal_solution'>, AlertStyle> = {
  accept_correct: {
    title: 'Trace Verified Successfully!',
    subtitle: 'All Binary Search iterations and counts matched the Concept Card.',
    iconBg: 'bg-[#c4f4d0]',
    emoji: '✅',
    badgeText: 'Success',
    badgeClass: 'bg-[#c4f4d0] text-black',
  },
  give_hint: {
    title: 'Progressive Hint Unlocked',
    subtitle: 'Use this clue to resolve the missing or incorrect step.',
    iconBg: 'bg-[#ffea9f]',
    emoji: '💡',
    badgeText: 'Hint',
    badgeClass: 'bg-[#ffca0b] text-black',
  },
  ask_clarification: {
    title: 'Neutral Clarification Requested',
    subtitle: 'Answering this does not lower your Understanding Level.',
    iconBg: 'bg-[#f8f3ca]',
    emoji: '🤨',
    badgeText: 'Clarify',
    badgeClass: 'bg-[#f8f3ca] text-black',
  },
  redirect: {
    title: 'Stay on the Binary Search Concept Card',
    subtitle: 'This message consumed 1 turn and 0 hints.',
    iconBg: 'bg-[#f2f2f2]',
    emoji: '🛡️',
    badgeText: 'Redirect',
    badgeClass: 'bg-[#f2f2f2] text-black',
  },
};

/** Return the UI badge metadata for a tutor action, if present. */
export function getActionBadge(
  action?: TutorAction
): { label: string; className: string } | null {
  return action ? ACTION_BADGE_MAP[action] : null;
}

/** Return the alert header metadata for the latest tutor action. */
export function getLatestAlert(
  action?: TutorAction,
  outcome?: RunOutcome
): AlertStyle | null {
  if (!action) return null;
  if (action === 'reveal_solution') {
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
  return ALERT_MAP[action];
}
