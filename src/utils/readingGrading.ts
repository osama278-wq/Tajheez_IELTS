import type {
  GradedQuestionResult,
  HighlightColor,
  ReadingGradingSummary,
  ReadingPassage,
  ReadingQuestion,
  TextHighlight,
} from '../types/reading';
import { rawAcademicReadingToBand } from './ieltsScoring';

export const READING_TIMED_SECONDS = 60 * 60; // 60 minutes

/**
 * Counts words in an Academic Reading passage across all paragraphs.
 */
export function countPassageWords(passage: ReadingPassage): number {
  return passage.paragraphs.reduce((total, para) => {
    const words = para.text.trim().split(/\s+/).filter(Boolean);
    return total + words.length;
  }, 0);
}

/**
 * Normalizes a learner's answer for fair IELTS grading (trim, lowercase, collapse spaces, strip trailing punctuation).
 */
export function normalizeReadingAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"`]+$/g, '')
    .replace(/\s+/g, ' ');
}

function getCorrectDisplay(question: ReadingQuestion): string {
  if (question.type === 'summary_completion') {
    return question.displayAnswer;
  }
  return question.correctAnswer;
}

function isAnswerCorrect(question: ReadingQuestion, rawUserAnswer: string): boolean {
  const normalized = normalizeReadingAnswer(rawUserAnswer);
  if (!normalized) return false;

  if (question.type === 'summary_completion') {
    return question.acceptedAnswers.some(
      (accepted) => normalizeReadingAnswer(accepted) === normalized,
    );
  }

  return normalizeReadingAnswer(question.correctAnswer) === normalized;
}

/**
 * Grades a completed Academic Reading passage, scales raw score to a 40-question IELTS equivalent,
 * and converts to the official IELTS Academic Reading Band Score (0.0-9.0).
 */
export function gradeReadingPassage(
  passage: ReadingPassage,
  answers: Record<string, string>,
): ReadingGradingSummary {
  const resultsById: Record<string, GradedQuestionResult> = {};
  let correctCount = 0;

  for (const question of passage.questions) {
    const rawUser = answers[question.id] ?? '';
    const trimmed = rawUser.trim();
    const isUnanswered = trimmed.length === 0;
    const isCorrect = isAnswerCorrect(question, rawUser);

    if (isCorrect) {
      correctCount += 1;
    }

    resultsById[question.id] = {
      questionId: question.id,
      number: question.number,
      userAnswer: trimmed,
      correctAnswerDisplay: getCorrectDisplay(question),
      isCorrect,
      isUnanswered,
      evidenceParagraph: question.evidenceParagraph,
      explanation: question.explanation,
    };
  }

  const totalQuestions = passage.questions.length;
  const scaledRawOutOf40 =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 40) : 0;
  const bandScore =
    correctCount === 0 ? 0 : rawAcademicReadingToBand(scaledRawOutOf40);

  return {
    correctCount,
    totalQuestions,
    scaledRawOutOf40,
    bandScore,
    resultsById,
  };
}

/**
 * Formats seconds into MM:SS for the 60-minute Academic Reading timer.
 */
export function formatReadingTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export interface TextSegment {
  text: string;
  highlight?: TextHighlight;
}

/**
 * Adds a highlight range while removing any overlapping ranges on the same paragraph
 * so rendering stays deterministic and clean.
 */
export function addHighlightSegment(
  existing: TextHighlight[],
  incoming: Omit<TextHighlight, 'id'>,
  id: string,
): TextHighlight[] {
  if (incoming.end <= incoming.start) return existing;
  const filtered = existing.filter((h) => {
    if (h.paragraphId !== incoming.paragraphId) return true;
    // Remove overlapping highlights in the same paragraph
    return h.end <= incoming.start || h.start >= incoming.end;
  });
  return [...filtered, { ...incoming, id }].sort((a, b) => a.start - b.start);
}

/**
 * Splits a paragraph's plain text into non-overlapping plain and highlighted segments.
 */
export function splitParagraphByHighlights(
  text: string,
  highlights: TextHighlight[],
): TextSegment[] {
  if (highlights.length === 0) {
    return [{ text }];
  }

  const sorted = [...highlights]
    .filter((h) => h.start >= 0 && h.end <= text.length && h.end > h.start)
    .sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const h of sorted) {
    const safeStart = Math.max(cursor, h.start);
    if (safeStart >= h.end) continue;

    if (safeStart > cursor) {
      segments.push({ text: text.slice(cursor, safeStart) });
    }
    segments.push({
      text: text.slice(safeStart, h.end),
      highlight: h,
    });
    cursor = h.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}

export const HIGHLIGHT_COLOR_CLASSES: Record<HighlightColor, string> = {
  amber:
    'bg-amber-200/80 dark:bg-amber-500/35 text-slate-950 dark:text-amber-50 rounded-xs px-0.5',
  emerald:
    'bg-emerald-200/80 dark:bg-emerald-500/30 text-slate-950 dark:text-emerald-50 rounded-xs px-0.5',
  sky: 'bg-sky-200/80 dark:bg-sky-500/35 text-slate-950 dark:text-sky-50 rounded-xs px-0.5',
};
