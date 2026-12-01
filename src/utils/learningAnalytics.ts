import type {
  SkillId,
  SrsRating,
  StudyState,
  TestAttempt,
  ThemeMode,
  VocabItem,
} from '../types/ielts';
import { FULL_MOCK_TOTAL_SECONDS, getLocalDateIso } from './ieltsScoring';

/**
 * Adds a number of whole calendar days to a YYYY-MM-DD date string in local time.
 */
export function addDaysToIso(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  return getLocalDateIso(date);
}

/**
 * Determines whether a vocabulary card is currently due for SRS review.
 */
export function isVocabDueForReview(item: VocabItem, todayIso: string): boolean {
  if (!item.nextReviewDate) return true;
  return item.nextReviewDate <= todayIso;
}

/**
 * Computes the updated SRS scheduling fields for Hard / Good / Easy ratings.
 */
export function applySrsReviewRating(
  item: VocabItem,
  rating: SrsRating,
  todayIso: string,
): VocabItem {
  const prevInterval = Math.max(0, item.srsIntervalDays ?? 0);
  const prevReps = Math.max(0, item.srsRepetitions ?? 0);
  const prevEase = item.srsEaseFactor ?? 2.5;

  let nextInterval = 1;
  let nextReps = prevReps;
  let nextEase = prevEase;
  let mastered = item.mastered;

  if (rating === 'hard') {
    nextInterval = 1;
    nextReps = 0;
    nextEase = Math.max(1.3, Number((prevEase - 0.15).toFixed(2)));
    mastered = false;
  } else if (rating === 'good') {
    nextReps = prevReps + 1;
    if (prevReps === 0) {
      nextInterval = 1;
    } else if (prevReps === 1) {
      nextInterval = 3;
    } else {
      nextInterval = Math.max(
        prevInterval + 2,
        Math.round(prevInterval * prevEase),
      );
    }
    mastered = nextInterval >= 7;
  } else {
    // 'easy'
    nextReps = prevReps + 1;
    nextEase = Math.min(3.0, Number((prevEase + 0.1).toFixed(2)));
    if (prevReps === 0) {
      nextInterval = 4;
    } else {
      nextInterval = Math.max(
        6,
        Math.round(Math.max(4, prevInterval) * nextEase * 1.25),
      );
    }
    mastered = true;
  }

  return {
    ...item,
    srsIntervalDays: nextInterval,
    srsRepetitions: nextReps,
    srsEaseFactor: nextEase,
    nextReviewDate: addDaysToIso(todayIso, nextInterval),
    lastRating: rating,
    mastered,
  };
}

/**
 * Preview interval label shown directly on Hard / Good / Easy flashcard buttons.
 */
export function previewSrsIntervalLabel(
  item: VocabItem,
  rating: SrsRating,
  todayIso: string,
): string {
  const next = applySrsReviewRating(item, rating, todayIso);
  const days = next.srsIntervalDays ?? 1;
  return days === 1 ? '1 day' : `${days} days`;
}

/**
 * Extracts the complete surrounding context sentence containing a highlighted word/phrase.
 */
export function extractContextSentence(
  paragraphText: string,
  selectedText: string,
): string {
  const cleanParagraph = paragraphText.replace(/\s+/g, ' ').trim();
  const cleanSelection = selectedText.replace(/\s+/g, ' ').trim();
  if (!cleanParagraph) return cleanSelection;

  const sentences = cleanParagraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const lowerSel = cleanSelection.toLowerCase();
  const found = sentences.find((sentence) =>
    sentence.toLowerCase().includes(lowerSel),
  );

  if (found) {
    return found.length > 240 ? `${found.slice(0, 237)}...` : found;
  }

  return cleanParagraph.length > 220
    ? `${cleanParagraph.slice(0, 217)}...`
    : cleanParagraph;
}

export interface SkillSeriesPoint {
  date: string;
  band: number;
  title: string;
}

export interface FourSkillProgression {
  dates: string[];
  series: Record<SkillId, Array<{ dateIndex: number; date: string; band: number; title: string }>>;
}

/**
 * Builds chronological multi-skill band progression across Listening, Reading, Writing, and Speaking
 * using both individual skill attempts and Full Mock Exam breakdowns.
 */
export function buildFourSkillProgression(
  history: TestAttempt[],
): FourSkillProgression {
  const chronological = [...history].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const perSkillMap: Record<SkillId, Map<string, SkillSeriesPoint>> = {
    listening: new Map(),
    reading: new Map(),
    writing: new Map(),
    speaking: new Map(),
  };

  const allDatesSet = new Set<string>();

  for (const attempt of chronological) {
    if (attempt.type === 'full_mock' && attempt.skillBreakdown) {
      allDatesSet.add(attempt.date);
      (Object.keys(perSkillMap) as SkillId[]).forEach((skill) => {
        const score = attempt.skillBreakdown?.[skill];
        if (typeof score === 'number') {
          perSkillMap[skill].set(attempt.date, {
            date: attempt.date,
            band: score,
            title: attempt.title,
          });
        }
      });
    } else if (attempt.type !== 'full_mock') {
      allDatesSet.add(attempt.date);
      perSkillMap[attempt.type].set(attempt.date, {
        date: attempt.date,
        band: attempt.bandScore,
        title: attempt.title,
      });
    }
  }

  const dates = Array.from(allDatesSet).sort((a, b) => a.localeCompare(b)).slice(-10);
  const dateIndexMap = new Map(dates.map((d, idx) => [d, idx]));

  const series: FourSkillProgression['series'] = {
    listening: [],
    reading: [],
    writing: [],
    speaking: [],
  };

  (Object.keys(series) as SkillId[]).forEach((skill) => {
    for (const d of dates) {
      const entry = perSkillMap[skill].get(d);
      if (entry) {
        series[skill].push({
          dateIndex: dateIndexMap.get(d) ?? 0,
          date: d,
          band: entry.band,
          title: entry.title,
        });
      }
    }
  });

  return { dates, series };
}

export interface AggregatedWeaknessItem {
  category: string;
  skill: SkillId;
  averageAccuracy: number;
  sampleCount: number;
  status: 'focus' | 'developing' | 'strong';
}

/**
 * Aggregates question-type & rubric-criterion accuracy across all test attempts,
 * sorted ascending (weakest areas first) to power the Weakness Diagnostic Analytics panel.
 */
export function computeWeaknessDiagnostics(
  history: TestAttempt[],
): AggregatedWeaknessItem[] {
  const buckets = new Map<
    string,
    { skill: SkillId; total: number; count: number }
  >();

  for (const attempt of history) {
    if (!Array.isArray(attempt.diagnosticBreakdown)) continue;
    for (const metric of attempt.diagnosticBreakdown) {
      const key = metric.category.trim();
      if (!key) continue;
      const clamped = Math.min(100, Math.max(0, metric.accuracyPercent));
      const existing = buckets.get(key);
      if (existing) {
        existing.total += clamped;
        existing.count += 1;
      } else {
        buckets.set(key, {
          skill: metric.skill,
          total: clamped,
          count: 1,
        });
      }
    }
  }

  const items: AggregatedWeaknessItem[] = Array.from(buckets.entries()).map(
    ([category, info]) => {
      const averageAccuracy = Math.round(info.total / info.count);
      const status: AggregatedWeaknessItem['status'] =
        averageAccuracy < 70
          ? 'focus'
          : averageAccuracy < 82
            ? 'developing'
            : 'strong';
      return {
        category,
        skill: info.skill,
        averageAccuracy,
        sampleCount: info.count,
        status,
      };
    },
  );

  return items.sort(
    (a, b) => a.averageAccuracy - b.averageAccuracy || a.category.localeCompare(b.category),
  );
}

export interface FullPlatformBackup {
  platform: 'Meridian IELTS Academic';
  schemaVersion: 1;
  exportedAtIso: string;
  theme: ThemeMode;
  studyState: StudyState;
  workspaces?: {
    reading?: unknown;
    listening?: unknown;
    writing?: unknown;
    speaking?: unknown;
  };
}

/**
 * Builds a complete, portable JSON backup object containing Dashboard state, theme, and module workspaces.
 */
export function buildFullBackupPayload(
  studyState: StudyState,
  theme: ThemeMode,
  workspaces?: FullPlatformBackup['workspaces'],
): FullPlatformBackup {
  return {
    platform: 'Meridian IELTS Academic',
    schemaVersion: 1,
    exportedAtIso: new Date().toISOString(),
    theme,
    studyState,
    workspaces,
  };
}

/**
 * Validates and parses an uploaded JSON backup string safely before restoring into localStorage.
 */
export function parseAndValidateBackupJson(
  rawJson: string,
): { ok: true; backup: FullPlatformBackup } | { ok: false; error: string } {
  if (!rawJson || !rawJson.trim()) {
    return { ok: false, error: 'The selected backup file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON file. Please choose a valid Meridian IELTS backup (.json).',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file format is invalid.' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawState = (obj.studyState ?? obj) as Partial<StudyState>;

  if (
    !rawState ||
    typeof rawState !== 'object' ||
    !Array.isArray(rawState.testHistory) ||
    !Array.isArray(rawState.vocabularyBank)
  ) {
    return {
      ok: false,
      error:
        'Backup file is missing required test history or vocabulary bank data.',
    };
  }

  const targetBand =
    typeof rawState.targetBand === 'number' &&
    rawState.targetBand >= 6.0 &&
    rawState.targetBand <= 9.0
      ? rawState.targetBand
      : 7.5;

  const studyStreak =
    typeof rawState.studyStreak === 'number' && rawState.studyStreak >= 0
      ? Math.floor(rawState.studyStreak)
      : 0;

  const sanitizedState: StudyState = {
    targetBand,
    studyStreak,
    lastStudyDate:
      typeof rawState.lastStudyDate === 'string' ? rawState.lastStudyDate : null,
    studyDates: Array.isArray(rawState.studyDates)
      ? rawState.studyDates.filter((d): d is string => typeof d === 'string')
      : [],
    testHistory: rawState.testHistory,
    vocabularyBank: rawState.vocabularyBank,
    mockTimer: {
      remainingSeconds:
        typeof rawState.mockTimer?.remainingSeconds === 'number'
          ? Math.max(
              0,
              Math.min(
                FULL_MOCK_TOTAL_SECONDS,
                rawState.mockTimer.remainingSeconds,
              ),
            )
          : FULL_MOCK_TOTAL_SECONDS,
      isRunning: false,
      activeSection: rawState.mockTimer?.activeSection ?? 'listening',
      startedAtIso: rawState.mockTimer?.startedAtIso ?? null,
    },
  };

  const theme: ThemeMode = obj.theme === 'dark' ? 'dark' : 'light';

  return {
    ok: true,
    backup: {
      platform: 'Meridian IELTS Academic',
      schemaVersion: 1,
      exportedAtIso:
        typeof obj.exportedAtIso === 'string'
          ? obj.exportedAtIso
          : new Date().toISOString(),
      theme,
      studyState: sanitizedState,
      workspaces:
        obj.workspaces && typeof obj.workspaces === 'object'
          ? (obj.workspaces as FullPlatformBackup['workspaces'])
          : undefined,
    },
  };
}
