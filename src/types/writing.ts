export type WritingTaskId = 'task1' | 'task2';

export type WritingCriterionKey =
  | 'taskAchievement'
  | 'coherenceCohesion'
  | 'lexicalResource'
  | 'grammaticalRange';

export type Task1VisualType = 'renewable_chart' | 'carbon_process';

export type Task2EssayCategory = 'Opinion' | 'Discussion' | 'Problem / Solution';

export interface WritingPromptItem {
  id: string;
  taskId: WritingTaskId;
  label: string;
  category: string;
  title: string;
  instruction: string;
  promptBody: string;
  minWords: number;
  recommendedMinutes: number;
  visualType?: Task1VisualType;
  /** Structured factual summary sent alongside Task 1 essays for accurate AI Examiner grading */
  visualDataSummary?: string;
  planningTips: string[];
  /** Built-in Band 8.5+ academic reference answer for study and vocabulary capture */
  sampleBand85ModelAnswer: string;
}

export interface RubricChecklistItem {
  id: string;
  criterion: WritingCriterionKey;
  label: string;
  bandHint: string;
}

export interface WritingCriterionMeta {
  key: WritingCriterionKey;
  task1Title: string;
  task2Title: string;
  shortLabel: string;
  descriptorSummary: Record<string, string>;
}

export interface WritingCriterionBands {
  taskAchievement: number;
  coherenceCohesion: number;
  lexicalResource: number;
  grammaticalRange: number;
}

export interface AiCriterionFeedback {
  band: number;
  strengths: string;
  improvements: string;
}

export interface AiErrorCorrection {
  original: string;
  corrected: string;
  category: 'Grammar' | 'Lexical' | 'Coherence' | 'Task';
  explanation: string;
}

export interface AiExaminerFeedback {
  overallBand: number;
  examinerSummary: string;
  criteria: Record<WritingCriterionKey, AiCriterionFeedback>;
  corrections: AiErrorCorrection[];
  modelAnswerBand85: string;
  evaluatedAtIso: string;
  wordCountAtEvaluation: number;
  promptId: string;
}

export interface WritingTaskDraft {
  promptId: string;
  essayText: string;
  remainingSeconds: number;
  timerRunning: boolean;
  checkedDescriptorIds: string[];
  rubricBands: WritingCriterionBands;
  aiFeedback: AiExaminerFeedback | null;
  lastSavedAtIso: string | null;
}

export interface WritingWorkspaceState {
  activeTaskId: WritingTaskId;
  examMode: boolean;
  spellCheckEnabled: boolean;
  tasks: Record<WritingTaskId, WritingTaskDraft>;
}
