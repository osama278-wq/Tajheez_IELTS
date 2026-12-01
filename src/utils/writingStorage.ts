import type {
  WritingTaskDraft,
  WritingWorkspaceState,
} from '../types/writing';
import {
  TASK1_RECOMMENDED_SECONDS,
  TASK2_RECOMMENDED_SECONDS,
} from './writingUtils';

const WRITING_STORAGE_KEY = 'meridian_ielts_writing_v1';

export function createDefaultTask1Draft(): WritingTaskDraft {
  return {
    promptId: 't1-renewables',
    essayText: '',
    remainingSeconds: TASK1_RECOMMENDED_SECONDS,
    timerRunning: false,
    checkedDescriptorIds: [],
    rubricBands: {
      taskAchievement: 6.5,
      coherenceCohesion: 6.5,
      lexicalResource: 6.5,
      grammaticalRange: 6.5,
    },
    aiFeedback: null,
    lastSavedAtIso: null,
  };
}

export function createDefaultTask2Draft(): WritingTaskDraft {
  return {
    promptId: 't2-opinion-automation',
    essayText: '',
    remainingSeconds: TASK2_RECOMMENDED_SECONDS,
    timerRunning: false,
    checkedDescriptorIds: [],
    rubricBands: {
      taskAchievement: 6.5,
      coherenceCohesion: 6.5,
      lexicalResource: 6.5,
      grammaticalRange: 6.5,
    },
    aiFeedback: null,
    lastSavedAtIso: null,
  };
}

export function createDefaultWritingWorkspace(): WritingWorkspaceState {
  return {
    activeTaskId: 'task1',
    examMode: false,
    spellCheckEnabled: true,
    tasks: {
      task1: createDefaultTask1Draft(),
      task2: createDefaultTask2Draft(),
    },
  };
}

export function loadWritingWorkspace(): WritingWorkspaceState {
  const fallback = createDefaultWritingWorkspace();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(WRITING_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WritingWorkspaceState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.tasks) {
      return fallback;
    }

    return {
      activeTaskId: parsed.activeTaskId === 'task2' ? 'task2' : 'task1',
      examMode: Boolean(parsed.examMode),
      spellCheckEnabled:
        typeof parsed.spellCheckEnabled === 'boolean'
          ? parsed.spellCheckEnabled
          : true,
      tasks: {
        task1: {
          ...fallback.tasks.task1,
          ...(parsed.tasks.task1 ?? {}),
          timerRunning: false, // Always start paused after page reload
          rubricBands: {
            ...fallback.tasks.task1.rubricBands,
            ...(parsed.tasks.task1?.rubricBands ?? {}),
          },
        },
        task2: {
          ...fallback.tasks.task2,
          ...(parsed.tasks.task2 ?? {}),
          timerRunning: false,
          rubricBands: {
            ...fallback.tasks.task2.rubricBands,
            ...(parsed.tasks.task2?.rubricBands ?? {}),
          },
        },
      },
    };
  } catch {
    return fallback;
  }
}

export function saveWritingWorkspace(state: WritingWorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WRITING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearWritingWorkspace(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(WRITING_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
