import type { WritingCriterionBands, WritingTaskId } from '../types/writing';
import { roundIeltsBand } from './ieltsScoring';

export const TASK1_RECOMMENDED_SECONDS = 20 * 60; // 20 minutes
export const TASK2_RECOMMENDED_SECONDS = 40 * 60; // 40 minutes
export const TASK1_MIN_WORDS = 150;
export const TASK2_MIN_WORDS = 250;

/**
 * Counts academic words accurately (handles hyphenated compounds, apostrophes, numbers, and extra whitespace).
 */
export function countWritingWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const tokens = cleaned
    .split(/\s+/)
    .map((token) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((token) => token.length > 0);
  return tokens.length;
}

export interface WordCountStatus {
  wordCount: number;
  minWords: number;
  remaining: number;
  status: 'empty' | 'under' | 'met';
  percentOfMinimum: number;
}

export function getWordCountStatus(
  text: string,
  minWords: number,
): WordCountStatus {
  const wordCount = countWritingWords(text);
  const remaining = Math.max(0, minWords - wordCount);
  const status: WordCountStatus['status'] =
    wordCount === 0 ? 'empty' : wordCount >= minWords ? 'met' : 'under';
  const percentOfMinimum =
    minWords > 0 ? Math.min(100, Math.round((wordCount / minWords) * 100)) : 100;

  return {
    wordCount,
    minWords,
    remaining,
    status,
    percentOfMinimum,
  };
}

/**
 * Computes an IELTS Writing task band score from its 4 equal-weight rubric criteria,
 * rounded to the nearest 0.5 using official IELTS rounding rules.
 */
export function calculateWritingRubricBand(
  scores: WritingCriterionBands,
): number {
  const mean =
    (scores.taskAchievement +
      scores.coherenceCohesion +
      scores.lexicalResource +
      scores.grammaticalRange) /
    4;
  return roundIeltsBand(mean);
}

/**
 * Computes official IELTS Academic Writing overall band when both Task 1 and Task 2 are graded.
 * Per IELTS regulations, Task 2 carries double weight: (Task 1 + 2 * Task 2) / 3.
 */
export function calculateCombinedWritingBand(
  task1Band: number | null,
  task2Band: number | null,
): number | null {
  if (task1Band !== null && task2Band !== null) {
    return roundIeltsBand((task1Band + task2Band * 2) / 3);
  }
  if (task2Band !== null) return roundIeltsBand(task2Band);
  if (task1Band !== null) return roundIeltsBand(task1Band);
  return null;
}

/**
 * Formats writing task timer into MM:SS.
 */
export function formatWritingTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export interface EvaluateWritingPayload {
  taskId: WritingTaskId;
  promptId: string;
  promptTitle: string;
  promptBody: string;
  essayText: string;
  minWords: number;
  visualDataSummary?: string;
}

/**
 * Validates incoming AI Examiner evaluation payload on both client and server.
 */
export function validateEvaluationPayload(
  payload: Partial<EvaluateWritingPayload>,
): { valid: true; wordCount: number } | { valid: false; error: string } {
  if (payload.taskId !== 'task1' && payload.taskId !== 'task2') {
    return { valid: false, error: 'Invalid writing task identifier.' };
  }
  if (!payload.promptBody || typeof payload.promptBody !== 'string') {
    return { valid: false, error: 'Prompt text is required for evaluation.' };
  }
  if (!payload.essayText || typeof payload.essayText !== 'string') {
    return { valid: false, error: 'Please write your response before requesting AI Examiner Feedback.' };
  }

  const wordCount = countWritingWords(payload.essayText);
  if (wordCount < 25) {
    return {
      valid: false,
      error: `Please write at least 25 words before requesting AI Examiner evaluation (currently ${wordCount} words).`,
    };
  }
  if (wordCount > 2500) {
    return {
      valid: false,
      error: 'Response exceeds the 2,500-word evaluation limit.',
    };
  }

  return { valid: true, wordCount };
}
