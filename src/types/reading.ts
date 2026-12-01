export type ReadingQuestionType =
  | 'matching_headings'
  | 'tfng'
  | 'mcq'
  | 'summary_completion';

export interface ReadingParagraph {
  id: string; // 'A', 'B', 'C', ...
  text: string;
}

export interface HeadingOption {
  code: string; // 'i', 'ii', 'iii', ...
  text: string;
}

export interface BaseReadingQuestion {
  id: string;
  number: number;
  type: ReadingQuestionType;
  prompt: string;
  evidenceParagraph: string; // e.g., 'C'
  explanation: string;
}

export interface MatchingHeadingQuestion extends BaseReadingQuestion {
  type: 'matching_headings';
  targetParagraph: string; // e.g., 'A'
  correctAnswer: string; // Roman numeral code e.g., 'iv'
}

export interface TfngQuestion extends BaseReadingQuestion {
  type: 'tfng';
  correctAnswer: 'TRUE' | 'FALSE' | 'NOT GIVEN';
}

export interface McqQuestion extends BaseReadingQuestion {
  type: 'mcq';
  options: Array<{ code: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
}

export interface SummaryCompletionQuestion extends BaseReadingQuestion {
  type: 'summary_completion';
  /** Sentences or clause fragments surrounding the blank */
  beforeBlank: string;
  afterBlank: string;
  acceptedAnswers: string[]; // Lowercased canonical variants
  displayAnswer: string;
}

export type ReadingQuestion =
  | MatchingHeadingQuestion
  | TfngQuestion
  | McqQuestion
  | SummaryCompletionQuestion;

export interface ReadingPassage {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  discipline: string;
  paragraphs: ReadingParagraph[];
  headingList: HeadingOption[];
  summaryTitle: string;
  summaryWordLimit: string;
  questions: ReadingQuestion[];
}

export type HighlightColor = 'amber' | 'emerald' | 'sky';

export interface TextHighlight {
  id: string;
  paragraphId: string;
  start: number;
  end: number;
  text: string;
  color: HighlightColor;
}

export interface StudyNote {
  id: string;
  paragraphId: string;
  quote?: string;
  body: string;
  createdAt: string;
}

export interface ReadingPassageWorkspaceState {
  answers: Record<string, string>;
  highlights: TextHighlight[];
  notes: StudyNote[];
  submitted: boolean;
  autoSubmittedByTimer: boolean;
  remainingSeconds: number;
  untimedMode: boolean;
  elapsedSeconds: number;
}

export interface GradedQuestionResult {
  questionId: string;
  number: number;
  userAnswer: string;
  correctAnswerDisplay: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  evidenceParagraph: string;
  explanation: string;
}

export interface ReadingGradingSummary {
  correctCount: number;
  totalQuestions: number;
  scaledRawOutOf40: number;
  bandScore: number;
  resultsById: Record<string, GradedQuestionResult>;
}
