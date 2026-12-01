import type { SpeakingWorkspaceState } from '../types/speaking';

const SPEAKING_STORAGE_KEY = 'meridian_ielts_speaking_v1';

export function createDefaultSpeakingWorkspace(): SpeakingWorkspaceState {
  return {
    packId: 'pack-urban-spaces',
    activePart: 'part1',
    part1QuestionIdx: 0,
    part3QuestionIdx: 0,
    part2Notes: '',
    records: {
      part1: { transcript: '', durationSeconds: 0, updatedAtIso: null },
      part2: { transcript: '', durationSeconds: 0, updatedAtIso: null },
      part3: { transcript: '', durationSeconds: 0, updatedAtIso: null },
    },
    rubricBands: {
      fluencyCoherence: 7.0,
      lexicalResource: 7.0,
      grammaticalRange: 6.5,
      pronunciation: 7.0,
    },
    checkedDescriptorIds: [],
  };
}

export function loadSpeakingWorkspace(): SpeakingWorkspaceState {
  const fallback = createDefaultSpeakingWorkspace();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(SPEAKING_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SpeakingWorkspaceState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      ...fallback,
      ...parsed,
      activePart:
        parsed.activePart === 'part2' || parsed.activePart === 'part3'
          ? parsed.activePart
          : 'part1',
      records: {
        part1: { ...fallback.records.part1, ...(parsed.records?.part1 ?? {}) },
        part2: { ...fallback.records.part2, ...(parsed.records?.part2 ?? {}) },
        part3: { ...fallback.records.part3, ...(parsed.records?.part3 ?? {}) },
      },
      rubricBands: {
        ...fallback.rubricBands,
        ...(parsed.rubricBands ?? {}),
      },
      checkedDescriptorIds: Array.isArray(parsed.checkedDescriptorIds)
        ? parsed.checkedDescriptorIds
        : [],
    };
  } catch {
    return fallback;
  }
}

export function saveSpeakingWorkspace(state: SpeakingWorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SPEAKING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSpeakingWorkspace(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SPEAKING_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
