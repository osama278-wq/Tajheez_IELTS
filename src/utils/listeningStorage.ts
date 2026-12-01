import type { ListeningWorkspaceState } from '../types/listening';
import {
  LISTENING_AUDIO_SECONDS,
  LISTENING_TRANSFER_SECONDS,
} from './listeningGrading';

export const LISTENING_WORKSPACE_STORAGE_KEY = 'meridian_ielts_listening_v1';

export function createDefaultListeningWorkspace(): ListeningWorkspaceState {
  return {
    answers: {},
    examMode: true,
    submitted: false,
    autoSubmittedByTimer: false,
    timerPhase: 'audio',
    remainingSeconds: LISTENING_AUDIO_SECONDS,
    elapsedSeconds: 0,
    completedSectionIds: [],
  };
}

export function loadListeningWorkspace(): ListeningWorkspaceState {
  if (typeof window === 'undefined') return createDefaultListeningWorkspace();
  try {
    const raw = window.localStorage.getItem(LISTENING_WORKSPACE_STORAGE_KEY);
    if (!raw) return createDefaultListeningWorkspace();
    const parsed = JSON.parse(raw) as Partial<ListeningWorkspaceState>;
    const def = createDefaultListeningWorkspace();

    const timerPhase =
      parsed.timerPhase === 'transfer' ? 'transfer' : 'audio';
    const maxSec =
      timerPhase === 'transfer'
        ? LISTENING_TRANSFER_SECONDS
        : LISTENING_AUDIO_SECONDS;

    return {
      answers:
        parsed.answers && typeof parsed.answers === 'object'
          ? parsed.answers
          : def.answers,
      examMode:
        typeof parsed.examMode === 'boolean' ? parsed.examMode : def.examMode,
      submitted: Boolean(parsed.submitted),
      autoSubmittedByTimer: Boolean(parsed.autoSubmittedByTimer),
      timerPhase,
      remainingSeconds:
        typeof parsed.remainingSeconds === 'number'
          ? Math.max(0, Math.min(maxSec, parsed.remainingSeconds))
          : maxSec,
      elapsedSeconds:
        typeof parsed.elapsedSeconds === 'number' && parsed.elapsedSeconds >= 0
          ? parsed.elapsedSeconds
          : 0,
      completedSectionIds: Array.isArray(parsed.completedSectionIds)
        ? parsed.completedSectionIds
        : [],
    };
  } catch {
    return createDefaultListeningWorkspace();
  }
}

export function saveListeningWorkspace(state: ListeningWorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LISTENING_WORKSPACE_STORAGE_KEY,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearListeningWorkspace(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LISTENING_WORKSPACE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
