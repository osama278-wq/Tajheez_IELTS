import type { ReadingPassageWorkspaceState } from '../types/reading';
import { READING_TIMED_SECONDS } from './readingGrading';

export const READING_WORKSPACE_STORAGE_KEY = 'meridian_ielts_reading_v1';

export function createDefaultPassageWorkspace(): ReadingPassageWorkspaceState {
  return {
    answers: {},
    highlights: [],
    notes: [],
    submitted: false,
    autoSubmittedByTimer: false,
    remainingSeconds: READING_TIMED_SECONDS,
    untimedMode: false,
    elapsedSeconds: 0,
  };
}

export function loadReadingWorkspaces(): Record<
  string,
  ReadingPassageWorkspaceState
> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(READING_WORKSPACE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<
      string,
      Partial<ReadingPassageWorkspaceState>
    >;
    const normalized: Record<string, ReadingPassageWorkspaceState> = {};

    for (const [passageId, data] of Object.entries(parsed)) {
      const def = createDefaultPassageWorkspace();
      normalized[passageId] = {
        answers:
          data && typeof data.answers === 'object' && data.answers !== null
            ? data.answers
            : def.answers,
        highlights: Array.isArray(data?.highlights) ? data.highlights : [],
        notes: Array.isArray(data?.notes) ? data.notes : [],
        submitted: Boolean(data?.submitted),
        autoSubmittedByTimer: Boolean(data?.autoSubmittedByTimer),
        remainingSeconds:
          typeof data?.remainingSeconds === 'number'
            ? Math.max(0, Math.min(READING_TIMED_SECONDS, data.remainingSeconds))
            : def.remainingSeconds,
        untimedMode: Boolean(data?.untimedMode),
        elapsedSeconds:
          typeof data?.elapsedSeconds === 'number' && data.elapsedSeconds >= 0
            ? data.elapsedSeconds
            : 0,
      };
    }
    return normalized;
  } catch {
    return {};
  }
}

export function saveReadingWorkspaces(
  workspaces: Record<string, ReadingPassageWorkspaceState>,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      READING_WORKSPACE_STORAGE_KEY,
      JSON.stringify(workspaces),
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function clearReadingWorkspaces(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(READING_WORKSPACE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
