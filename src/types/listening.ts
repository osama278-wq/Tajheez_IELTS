export type ListeningSectionId = 'part1' | 'part2' | 'part3' | 'part4';

export type ListeningQuestionType =
  | 'form_completion'
  | 'mcq'
  | 'matching'
  | 'note_completion';

export interface SpeakerProfile {
  id: string;
  name: string;
  role: string;
  preferredLang: string; // e.g., 'en-GB', 'en-AU'
  genderHint: 'female' | 'male';
  pitch: number;
  rateOffset: number;
}

export interface TranscriptLine {
  id: string;
  speakerId: string;
  text: string;
  /** Question numbers whose evidence appears in this utterance */
  questionRefs?: number[];
}

export interface BaseListeningQuestion {
  id: string;
  number: number;
  sectionId: ListeningSectionId;
  type: ListeningQuestionType;
  prompt: string;
  evidenceLineId: string;
  explanation: string;
}

export interface FormOrNoteQuestionBase extends BaseListeningQuestion {
  fieldLabel: string;
  beforeBlank?: string;
  afterBlank?: string;
  maxWords: number;
  acceptedAnswers: string[];
  displayAnswer: string;
}

export interface FormCompletionQuestion extends FormOrNoteQuestionBase {
  type: 'form_completion';
}

export interface NoteCompletionQuestion extends FormOrNoteQuestionBase {
  type: 'note_completion';
}

export type FormOrNoteQuestion = FormCompletionQuestion | NoteCompletionQuestion;

export interface ListeningMcqQuestion extends BaseListeningQuestion {
  type: 'mcq';
  options: Array<{ code: 'A' | 'B' | 'C'; text: string }>;
  correctAnswer: 'A' | 'B' | 'C';
}

export interface ListeningMatchingQuestion extends BaseListeningQuestion {
  type: 'matching';
  itemLabel: string;
  correctAnswer: string; // e.g., 'A', 'B', 'C', 'D', 'E'
}

export type ListeningQuestion =
  | FormCompletionQuestion
  | NoteCompletionQuestion
  | ListeningMcqQuestion
  | ListeningMatchingQuestion;

export interface MatchingChoice {
  code: string;
  text: string;
}

export interface ListeningSection {
  id: ListeningSectionId;
  partLabel: string; // 'Part 1'
  title: string;
  context: string;
  questionRangeLabel: string;
  instructionNote: string;
  matchingBoxTitle?: string;
  matchingChoices?: MatchingChoice[];
  speakers: SpeakerProfile[];
  transcript: TranscriptLine[];
  questions: ListeningQuestion[];
}

export type TimerPhase = 'audio' | 'transfer';

export interface ListeningWorkspaceState {
  answers: Record<string, string>;
  examMode: boolean;
  submitted: boolean;
  autoSubmittedByTimer: boolean;
  timerPhase: TimerPhase;
  remainingSeconds: number;
  elapsedSeconds: number;
  completedSectionIds: ListeningSectionId[];
}

export interface GradedListeningQuestion {
  questionId: string;
  number: number;
  sectionId: ListeningSectionId;
  userAnswer: string;
  correctAnswerDisplay: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  spellingError: boolean;
  wordLimitExceeded: boolean;
  evidenceLineId: string;
  explanation: string;
}

export interface ListeningGradingSummary {
  correctCount: number;
  totalQuestions: number;
  spellingErrorCount: number;
  scaledRawOutOf40: number;
  bandScore: number;
  resultsById: Record<string, GradedListeningQuestion>;
}
