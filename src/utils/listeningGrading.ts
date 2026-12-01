import type {
  GradedListeningQuestion,
  ListeningGradingSummary,
  ListeningQuestion,
  ListeningSection,
} from '../types/listening';
import { rawListeningToBand } from './ieltsScoring';

export const LISTENING_AUDIO_SECONDS = 30 * 60; // 30 minutes
export const LISTENING_TRANSFER_SECONDS = 10 * 60; // 10 minutes transfer time

/**
 * Standard Levenshtein edit distance for strict IELTS spelling sensitivity diagnostics.
 */
export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array<number>(t.length + 1);
  const curr = new Array<number>(t.length + 1);

  for (let j = 0; j <= t.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
    }
    for (let j = 0; j <= t.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[t.length];
}

/**
 * Normalizes a listening answer (trim, collapse internal whitespace, lowercase, strip currency prefix £/$).
 * Intentionally does NOT fix typos, because IELTS strictly penalizes spelling errors.
 */
export function normalizeListeningAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[£$]/, '')
    .replace(/[.,!?;:'"`]+$/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Detects whether an incorrect text response is a near-miss spelling error
 * (e.g. "chemosyntesis" for "chemosynthesis", "Hargreves" for "Hargreaves").
 */
export function detectSpellingError(
  userRaw: string,
  acceptedAnswers: string[],
): boolean {
  const user = normalizeListeningAnswer(userRaw);
  if (!user || /^\d+$/.test(user)) return false;

  for (const accepted of acceptedAnswers) {
    const target = normalizeListeningAnswer(accepted);
    if (user === target) return false;
    if (target.length < 4 || /^\d+$/.test(target)) continue;

    const dist = levenshteinDistance(user, target);
    const maxAllowedDistance = target.length >= 8 ? 2 : 1;
    if (dist > 0 && dist <= maxAllowedDistance) {
      return true;
    }
  }

  return false;
}

function getDisplayAnswer(question: ListeningQuestion): string {
  if (
    question.type === 'form_completion' ||
    question.type === 'note_completion'
  ) {
    return question.displayAnswer;
  }
  return question.correctAnswer;
}

/**
 * Grades all 4 sections of the IELTS Listening test with strict spelling sensitivity
 * and word-limit enforcement, converting scaled raw score (/40) to official Band Score (0.0-9.0).
 */
export function gradeListeningTest(
  sections: ListeningSection[],
  answers: Record<string, string>,
): ListeningGradingSummary {
  const allQuestions = sections.flatMap((s) => s.questions);
  const resultsById: Record<string, GradedListeningQuestion> = {};

  let correctCount = 0;
  let spellingErrorCount = 0;

  for (const q of allQuestions) {
    const rawUser = answers[q.id] ?? '';
    const trimmed = rawUser.trim();
    const isUnanswered = trimmed.length === 0;
    const normalized = normalizeListeningAnswer(rawUser);

    let isCorrect = false;
    let spellingError = false;
    let wordLimitExceeded = false;

    if (!isUnanswered) {
      if (q.type === 'form_completion' || q.type === 'note_completion') {
        const wordCount = normalized.split(' ').filter(Boolean).length;
        wordLimitExceeded = wordCount > q.maxWords;

        if (!wordLimitExceeded) {
          isCorrect = q.acceptedAnswers.some(
            (acc) => normalizeListeningAnswer(acc) === normalized,
          );
          if (!isCorrect) {
            spellingError = detectSpellingError(rawUser, q.acceptedAnswers);
          }
        }
      } else {
        isCorrect =
          normalizeListeningAnswer(q.correctAnswer) === normalized;
      }
    }

    if (isCorrect) correctCount += 1;
    if (spellingError) spellingErrorCount += 1;

    resultsById[q.id] = {
      questionId: q.id,
      number: q.number,
      sectionId: q.sectionId,
      userAnswer: trimmed,
      correctAnswerDisplay: getDisplayAnswer(q),
      isCorrect,
      isUnanswered,
      spellingError,
      wordLimitExceeded,
      evidenceLineId: q.evidenceLineId,
      explanation: q.explanation,
    };
  }

  const totalQuestions = allQuestions.length;
  const scaledRawOutOf40 =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 40) : 0;
  const bandScore =
    correctCount === 0 ? 0 : rawListeningToBand(scaledRawOutOf40);

  return {
    correctCount,
    totalQuestions,
    spellingErrorCount,
    scaledRawOutOf40,
    bandScore,
    resultsById,
  };
}

/**
 * Formats listening phase timer into MM:SS.
 */
export function formatListeningTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
