import type { StudyState, ThemeMode } from '../types/ielts';
import { FULL_MOCK_TOTAL_SECONDS, getLocalDateIso } from './ieltsScoring';

export const STORAGE_KEY = 'meridian_ielts_state_v1';
export const THEME_STORAGE_KEY = 'meridian_ielts_theme_v1';

function offsetDateIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getLocalDateIso(d);
}

export function createInitialStudyState(): StudyState {
  const d1 = offsetDateIso(1);
  const d2 = offsetDateIso(2);
  const d3 = offsetDateIso(3);
  const d4 = offsetDateIso(4);
  const d7 = offsetDateIso(7);
  const d11 = offsetDateIso(11);
  const d16 = offsetDateIso(16);

  return {
    targetBand: 7.5,
    studyStreak: 4,
    lastStudyDate: d1,
    studyDates: [d4, d3, d2, d1],
    testHistory: [
      {
        id: 'seed-attempt-1',
        date: d1,
        title: 'Academic Reading — Passage Set 14',
        type: 'reading',
        bandScore: 7.5,
        rawScore: 34,
        maxRawScore: 40,
        durationMinutes: 58,
        diagnosticBreakdown: [
          { category: 'True / False / Not Given', skill: 'reading', accuracyPercent: 60 },
          { category: 'Matching Headings', skill: 'reading', accuracyPercent: 85 },
          { category: 'Summary Completion', skill: 'reading', accuracyPercent: 80 },
        ],
      },
      {
        id: 'seed-attempt-2',
        date: d2,
        title: 'Listening — Sections 1 to 4 Practice',
        type: 'listening',
        bandScore: 7.0,
        rawScore: 31,
        maxRawScore: 40,
        durationMinutes: 30,
        diagnosticBreakdown: [
          { category: 'Listening Form Completion', skill: 'listening', accuracyPercent: 84 },
          { category: 'Lecture Note Completion', skill: 'listening', accuracyPercent: 67 },
        ],
      },
      {
        id: 'seed-attempt-3',
        date: d4,
        title: 'Academic Writing — Task 1 & Task 2 Essay',
        type: 'writing',
        bandScore: 6.5,
        durationMinutes: 60,
        diagnosticBreakdown: [
          { category: 'Task 2 Coherence', skill: 'writing', accuracyPercent: 64 },
          { category: 'Writing Lexical Resource', skill: 'writing', accuracyPercent: 72 },
          { category: 'Writing Grammatical Range', skill: 'writing', accuracyPercent: 75 },
        ],
      },
      {
        id: 'seed-attempt-4',
        date: d7,
        title: 'Speaking Simulator — Full Part 1–3 Interview',
        type: 'speaking',
        bandScore: 7.0,
        durationMinutes: 14,
        diagnosticBreakdown: [
          { category: 'Speaking Fluency & Coherence', skill: 'speaking', accuracyPercent: 78 },
          { category: 'Speaking Pronunciation', skill: 'speaking', accuracyPercent: 82 },
        ],
      },
      {
        id: 'seed-attempt-5',
        date: d11,
        title: 'Full Academic Mock Examination #1',
        type: 'full_mock',
        bandScore: 6.5,
        durationMinutes: 165,
        skillBreakdown: {
          listening: 6.5,
          reading: 7.0,
          writing: 6.0,
          speaking: 6.5,
        },
        diagnosticBreakdown: [
          { category: 'True / False / Not Given', skill: 'reading', accuracyPercent: 56 },
          { category: 'Task 2 Coherence', skill: 'writing', accuracyPercent: 60 },
        ],
      },
      {
        id: 'seed-attempt-6',
        date: d16,
        title: 'Diagnostic Baseline Assessment',
        type: 'full_mock',
        bandScore: 6.0,
        durationMinutes: 165,
        skillBreakdown: {
          listening: 6.0,
          reading: 6.5,
          writing: 5.5,
          speaking: 6.0,
        },
      },
    ],
    vocabularyBank: [
      {
        id: 'vocab-1',
        word: 'Mitigate',
        partOfSpeech: 'Verb',
        definition: 'To make something less severe, harmful, or painful.',
        example: 'Coastal wetlands help mitigate the impact of seasonal storm surges.',
        skill: 'writing',
        bandLevel: 7.5,
        mastered: true,
        addedDate: d4,
        sourceContext: 'Writing Band 8.5+ Model Answer',
        srsIntervalDays: 4,
        srsRepetitions: 2,
        srsEaseFactor: 2.6,
        nextReviewDate: d1,
      },
      {
        id: 'vocab-2',
        word: 'Corroborate',
        partOfSpeech: 'Verb',
        definition: 'To confirm or give support to a statement, theory, or finding.',
        example: 'Ice-core records corroborate earlier projections of atmospheric warming.',
        skill: 'reading',
        bandLevel: 8.0,
        mastered: false,
        addedDate: d3,
        sourceContext: 'Reading Passage',
        srsIntervalDays: 0,
        srsRepetitions: 0,
        srsEaseFactor: 2.5,
        nextReviewDate: d1,
      },
      {
        id: 'vocab-3',
        word: 'Disparity',
        partOfSpeech: 'Noun',
        definition: 'A great difference or inequality, especially in economic or social conditions.',
        example: 'The chart illustrates a widening disparity between urban and rural literacy rates.',
        skill: 'writing',
        bandLevel: 7.5,
        mastered: true,
        addedDate: d2,
        sourceContext: 'Writing Task 1 Model Answer',
        srsIntervalDays: 3,
        srsRepetitions: 1,
        srsEaseFactor: 2.5,
        nextReviewDate: d1,
      },
      {
        id: 'vocab-4',
        word: 'Pragmatic',
        partOfSpeech: 'Adjective',
        definition: 'Dealing with things sensibly and realistically based on practical considerations.',
        example: 'Policy makers adopted a pragmatic approach to balancing transit costs and emissions.',
        skill: 'speaking',
        bandLevel: 8.0,
        mastered: false,
        addedDate: d1,
        sourceContext: 'Speaking Part 3 Lexicon',
        srsIntervalDays: 0,
        srsRepetitions: 0,
        srsEaseFactor: 2.5,
        nextReviewDate: d1,
      },
      {
        id: 'vocab-5',
        word: 'Prevalent',
        partOfSpeech: 'Adjective',
        definition: 'Widespread in a particular area or at a particular time.',
        example: 'Remote seminar formats have become increasingly prevalent across graduate faculties.',
        skill: 'listening',
        bandLevel: 7.0,
        mastered: false,
        addedDate: d1,
        sourceContext: 'Listening Section 4 Lecture',
        srsIntervalDays: 0,
        srsRepetitions: 0,
        srsEaseFactor: 2.5,
        nextReviewDate: d1,
      },
    ],
    mockTimer: {
      remainingSeconds: FULL_MOCK_TOTAL_SECONDS,
      isRunning: false,
      activeSection: 'listening',
      startedAtIso: null,
    },
  };
}

export function createEmptyStudyState(): StudyState {
  return {
    targetBand: 7.0,
    studyStreak: 0,
    lastStudyDate: null,
    studyDates: [],
    testHistory: [],
    vocabularyBank: [],
    mockTimer: {
      remainingSeconds: FULL_MOCK_TOTAL_SECONDS,
      isRunning: false,
      activeSection: 'listening',
      startedAtIso: null,
    },
  };
}

export function loadStudyState(): StudyState {
  if (typeof window === 'undefined') {
    return createInitialStudyState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialStudyState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    const fallback = createInitialStudyState();

    const targetBand =
      typeof parsed.targetBand === 'number' &&
      parsed.targetBand >= 6.0 &&
      parsed.targetBand <= 9.0
        ? parsed.targetBand
        : fallback.targetBand;

    const studyStreak =
      typeof parsed.studyStreak === 'number' && parsed.studyStreak >= 0
        ? parsed.studyStreak
        : 0;

    const lastStudyDate =
      typeof parsed.lastStudyDate === 'string' || parsed.lastStudyDate === null
        ? parsed.lastStudyDate
        : null;

    const studyDates = Array.isArray(parsed.studyDates)
      ? parsed.studyDates.filter((d): d is string => typeof d === 'string')
      : [];

    const testHistory = Array.isArray(parsed.testHistory)
      ? parsed.testHistory
      : fallback.testHistory;

    const vocabularyBank = Array.isArray(parsed.vocabularyBank)
      ? parsed.vocabularyBank
      : fallback.vocabularyBank;

    const mockTimer =
      parsed.mockTimer &&
      typeof parsed.mockTimer.remainingSeconds === 'number'
        ? {
            remainingSeconds: Math.max(
              0,
              Math.min(FULL_MOCK_TOTAL_SECONDS, parsed.mockTimer.remainingSeconds),
            ),
            isRunning: false, // Always pause cleanly on fresh page load
            activeSection: parsed.mockTimer.activeSection ?? 'listening',
            startedAtIso: parsed.mockTimer.startedAtIso ?? null,
          }
        : fallback.mockTimer;

    return {
      targetBand,
      studyStreak,
      lastStudyDate,
      studyDates,
      testHistory,
      vocabularyBank,
      mockTimer,
    };
  } catch {
    return createInitialStudyState();
  }
}

export function saveStudyState(state: StudyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or restricted environment
  }
}

export function loadThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemeMode(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
