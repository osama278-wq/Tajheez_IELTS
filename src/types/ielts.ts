export type SkillId = 'listening' | 'reading' | 'writing' | 'speaking';

export type NavSection = 'dashboard' | SkillId | 'mock';

export type ThemeMode = 'light' | 'dark';

export type SrsRating = 'hard' | 'good' | 'easy';

export interface DiagnosticCategoryMetric {
  category: string;
  skill: SkillId;
  accuracyPercent: number; // 0-100
}

export interface TestAttempt {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: SkillId | 'full_mock';
  bandScore: number;
  rawScore?: number;
  maxRawScore?: number;
  durationMinutes: number;
  skillBreakdown?: Record<SkillId, number>;
  diagnosticBreakdown?: DiagnosticCategoryMetric[];
}

export interface VocabItem {
  id: string;
  word: string;
  partOfSpeech: 'Noun' | 'Verb' | 'Adjective' | 'Adverb' | 'Phrase';
  definition: string;
  example: string;
  skill: SkillId;
  bandLevel: number;
  mastered: boolean;
  addedDate: string; // YYYY-MM-DD
  /** Where the term was captured (e.g., Reading passage or Writing model answer) */
  sourceContext?: string;
  /** Spaced Repetition System (SRS) scheduling fields */
  srsIntervalDays?: number;
  srsRepetitions?: number;
  srsEaseFactor?: number;
  nextReviewDate?: string; // YYYY-MM-DD
  lastRating?: SrsRating;
}

export interface MockTimerState {
  remainingSeconds: number;
  isRunning: boolean;
  activeSection: SkillId;
  startedAtIso: string | null;
}

export interface StudyState {
  targetBand: number;
  studyStreak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  studyDates: string[]; // Recent ISO date strings (YYYY-MM-DD)
  testHistory: TestAttempt[];
  vocabularyBank: VocabItem[];
  mockTimer: MockTimerState;
}
