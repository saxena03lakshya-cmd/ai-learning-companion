import { RunState } from './tutorEngine';

export type FlowStageId =
  | 'initial'
  | 'clarification'
  | 'hint_1'
  | 'hint_2'
  | 'redirected'
  | 'completed_correct'
  | 'completed_solution';

export interface ConnectedLearningContext {
  flowStage: FlowStageId;
  activeTurnCard: 1 | 2 | 3;
  flowStageTitle: string;
  flowStageDescription: string;
  recommendedPseudocodeLine: number;
  recommendedVisualizerPresetId: string;
  canViewPracticeVisualizer: boolean;
  elaboratedConceptBridge: string;
}

function inferPseudocodeLineFromState(state: RunState): number {
  if (state.status === 'completed') {
    return state.outcome === 'correct' ? 6 : 4;
  }

  const latestGap = (state.detectedGaps[state.detectedGaps.length - 1] || '').toLowerCase();
  const latestTutor = [...state.messages].reverse().find((m) => m.role === 'tutor');

  if (latestGap.includes('initial') || latestGap.includes('bounds')) {
    return 1; // low = 0
  }
  if (latestGap.includes('boundary') || latestGap.includes('low/high') || latestGap.includes('update')) {
    return latestGap.includes('final') ? 10 : 8; // high = mid - 1 or low = mid + 1
  }
  if (latestGap.includes('linear') || latestGap.includes('middle') || latestGap.includes('mid')) {
    return 4; // mid = floor((low + high) / 2)
  }
  if (latestTutor?.action === 'ask_clarification' || latestTutor?.action === 'redirect') {
    return 3; // while low <= high
  }
  if (state.hintsUsed >= 2) {
    return 10; // high = mid - 1
  }
  if (state.hintsUsed === 1) {
    return 8; // low = mid + 1
  }
  return 4; // mid = floor((low + high) / 2)
}

function inferFlowStage(state: RunState): {
  flowStage: FlowStageId;
  activeTurnCard: 1 | 2 | 3;
  flowStageTitle: string;
  flowStageDescription: string;
} {
  if (state.status === 'completed') {
    const turnCard: 1 | 2 | 3 =
      state.turnCount >= 3 ? 3 : state.turnCount === 2 ? 2 : 1;
    if (state.outcome === 'correct') {
      return {
        flowStage: 'completed_correct',
        activeTurnCard: turnCard,
        flowStageTitle: `Run Complete — ${state.summary?.label ?? 'Solved'}`,
        flowStageDescription:
          'You completed the Binary Search trace! You can now inspect the full worked trace in the Visualizer or start a fresh run.',
      };
    }
    return {
      flowStage: 'completed_solution',
      activeTurnCard: turnCard,
      flowStageTitle: 'Run Complete — Worked Solution Revealed',
      flowStageDescription:
        'The worked solution has been unlocked. Step through the Visualizer and Pseudocode to cement every boundary update, then start a new run.',
    };
  }

  const latestTutor = [...state.messages].reverse().find((m) => m.role === 'tutor');
  const nextTurnCard: 1 | 2 | 3 = state.turnCount === 0 ? 1 : state.turnCount === 1 ? 2 : 3;

  if (latestTutor?.action === 'redirect') {
    return {
      flowStage: 'redirected',
      activeTurnCard: nextTurnCard,
      flowStageTitle: `Turn ${state.turnCount} Redirected (Turn ${nextTurnCard} Next)`,
      flowStageDescription:
        'Off-topic, empty, or override messages consume 1 turn and 0 hints. Submit a Binary Search trace to continue.',
    };
  }
  if (state.hintsUsed >= 2) {
    return {
      flowStage: 'hint_2',
      activeTurnCard: 3,
      flowStageTitle: 'Turn 3 Ready — Final Opportunity (After Hint 2)',
      flowStageDescription:
        'Both progressive hints have been delivered. Turn 3 is your final chance to complete the trace before the worked solution is revealed.',
    };
  }
  if (state.hintsUsed === 1) {
    return {
      flowStage: 'hint_1',
      activeTurnCard: nextTurnCard,
      flowStageTitle: `Hint 1 Given — Turn ${nextTurnCard} Ready`,
      flowStageDescription: state.clarificationUsed
        ? 'Because a Turn 1 clarification was used, Hint 1 is the maximum hint for this run. Apply it in your next trace!'
        : 'Apply Hint 1 to update low/high and continue tracing. One more hint remains if needed.',
    };
  }
  if (state.clarificationUsed) {
    return {
      flowStage: 'clarification',
      activeTurnCard: 2,
      flowStageTitle: 'Turn 1 Clarified — Turn 2 Ready',
      flowStageDescription:
        'Your neutral clarification did not cost a hint or lower your Understanding Level. Only Hint 1 may be used if needed next.',
    };
  }
  return {
    flowStage: 'initial',
    activeTurnCard: 1,
    flowStageTitle: 'Turn 1 Ready — Initial Attempt',
    flowStageDescription:
      'Explain low, high, every mid index & element, low/high updates, final index, and total middle elements inspected.',
  };
}

/**
 * Derive a unified, pedagogically safe learning context that links the Tutor's live state
 * to the exact Pseudocode line, Flow stage, and Visualizer preset without spoiling active answers.
 */
export function deriveLearningContext(state: RunState): ConnectedLearningContext {
  const canViewPracticeVisualizer = state.status === 'completed';
  const recommendedPseudocodeLine = inferPseudocodeLineFromState(state);
  const stage = inferFlowStage(state);

  let recommendedVisualizerPresetId = 'found-right';
  if (canViewPracticeVisualizer) {
    recommendedVisualizerPresetId = 'practice-31';
  } else if (recommendedPseudocodeLine === 10) {
    recommendedVisualizerPresetId = 'found-first';
  } else if (recommendedPseudocodeLine === 3 || recommendedPseudocodeLine === 11) {
    recommendedVisualizerPresetId = 'absent';
  }

  let elaboratedConceptBridge =
    'Start by seeing how line 5 computes mid = floor((low + high) / 2) to split a sorted array in half instead of checking elements one by one.';
  if (canViewPracticeVisualizer) {
    elaboratedConceptBridge =
      'Your run is complete, so the full Practice Problem trace (Target 31) is now unlocked in the Visualizer alongside the Pseudocode walkthrough.';
  } else if (recommendedPseudocodeLine === 8) {
    elaboratedConceptBridge =
      'Because array[mid] < target in sorted order, every index <= mid is too small. Line 9 (low = mid + 1) eliminates the left half in one step.';
  } else if (recommendedPseudocodeLine === 10) {
    elaboratedConceptBridge =
      'Because array[mid] > target in sorted order, every index >= mid is too large. Line 11 (high = mid - 1) eliminates the right half in one step.';
  } else if (recommendedPseudocodeLine === 1) {
    elaboratedConceptBridge =
      'Binary Search always starts with full boundaries: low = 0 (Line 2) and high = length(array) - 1 (Line 3) before computing the first middle index.';
  } else if (recommendedPseudocodeLine === 3) {
    elaboratedConceptBridge =
      'Line 4 (while low <= high) keeps the search alive as long as the search window is valid, and cleanly ends when low crosses past high.';
  }

  return {
    ...stage,
    recommendedPseudocodeLine,
    recommendedVisualizerPresetId,
    canViewPracticeVisualizer,
    elaboratedConceptBridge,
  };
}
