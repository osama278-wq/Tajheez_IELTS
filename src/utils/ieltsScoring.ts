import type { SkillId, TestAttempt } from '../types/ielts';

export const TARGET_BAND_OPTIONS = [6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0] as const;

export const FULL_MOCK_TOTAL_SECONDS = 2 * 3600 + 45 * 60; // 2 hours 45 minutes = 9900 seconds

export const MOCK_SECTION_DURATIONS_MINUTES: Record<SkillId, number> = {
  listening: 30,
  reading: 60,
  writing: 60,
  speaking: 15,
};

/**
 * Official IELTS overall band rounding rule:
 * Averages ending in .25 round up to .5; averages ending in .75 round up to the next whole band.
 * Clamped strictly to [0, 9.0].
 */
export function roundIeltsBand(rawAverage: number): number {
  if (!Number.isFinite(rawAverage) || rawAverage <= 0) {
    return 0;
  }
  const clamped = Math.min(9, Math.max(0, rawAverage));
  const rounded = Math.round(clamped * 2) / 2;
  return Number(rounded.toFixed(1));
}

/**
 * Calculates the Overall Estimated Band Score from the four IELTS skills.
 * Uses all available skills (standard official calculation when all 4 exist,
 * or average of recorded skills if only a subset has been practiced).
 */
export function calculateOverallBand(
  scores: Record<SkillId, number | null>,
): number | null {
  const validScores = Object.values(scores).filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
  );
  if (validScores.length === 0) {
    return null;
  }
  const sum = validScores.reduce((acc, score) => acc + score, 0);
  return roundIeltsBand(sum / validScores.length);
}

/**
 * Extracts the latest recorded band score for each of the four skills,
 * reading both individual skill practices and full mock breakdowns.
 */
export function getSkillLatestBands(
  history: TestAttempt[],
): Record<SkillId, number | null> {
  const result: Record<SkillId, number | null> = {
    listening: null,
    reading: null,
    writing: null,
    speaking: null,
  };

  // Sort newest first by date, preserving insertion order for same-day entries
  const indexed = history.map((item, idx) => ({ item, idx }));
  indexed.sort((a, b) => {
    const dateCompare = b.item.date.localeCompare(a.item.date);
    if (dateCompare !== 0) return dateCompare;
    return a.idx - b.idx;
  });

  for (const { item } of indexed) {
    if (item.type === 'full_mock' && item.skillBreakdown) {
      (['listening', 'reading', 'writing', 'speaking'] as SkillId[]).forEach(
        (skill) => {
          if (result[skill] === null && item.skillBreakdown) {
            result[skill] = item.skillBreakdown[skill];
          }
        },
      );
    } else if (item.type !== 'full_mock') {
      if (result[item.type] === null) {
        result[item.type] = item.bandScore;
      }
    }
  }

  return result;
}

/**
 * Official IELTS Listening raw score (0-40) to Band Score conversion.
 */
export function rawListeningToBand(correct: number): number {
  const score = Math.max(0, Math.min(40, Math.round(correct)));
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 32) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 26) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 18) return 5.5;
  if (score >= 16) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 10) return 4.0;
  if (score >= 6) return 3.5;
  if (score >= 4) return 3.0;
  return score > 0 ? 2.5 : 0;
}

/**
 * Official IELTS Academic Reading raw score (0-40) to Band Score conversion.
 */
export function rawAcademicReadingToBand(correct: number): number {
  const score = Math.max(0, Math.min(40, Math.round(correct)));
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 33) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 27) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 19) return 5.5;
  if (score >= 15) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 10) return 4.0;
  if (score >= 8) return 3.5;
  if (score >= 6) return 3.0;
  return score > 0 ? 2.5 : 0;
}

/**
 * Computes band score from the 4 official IELTS criteria (Writing or Speaking).
 */
export function calculateCriteriaBand(
  criteria: [number, number, number, number],
): number {
  const avg = (criteria[0] + criteria[1] + criteria[2] + criteria[3]) / 4;
  return roundIeltsBand(avg);
}

/**
 * Computes consecutive study streak update given lastStudyDate and today's ISO date (YYYY-MM-DD).
 */
export function computeStreakUpdate(
  lastStudyDate: string | null,
  currentStreak: number,
  todayIso: string,
): { streak: number; lastDate: string; incremented: boolean } {
  if (lastStudyDate === todayIso) {
    return {
      streak: Math.max(1, currentStreak),
      lastDate: todayIso,
      incremented: false,
    };
  }

  if (!lastStudyDate) {
    return {
      streak: 1,
      lastDate: todayIso,
      incremented: true,
    };
  }

  const prev = new Date(`${lastStudyDate}T00:00:00Z`);
  const curr = new Date(`${todayIso}T00:00:00Z`);
  const diffDays = Math.round(
    (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 1) {
    return {
      streak: currentStreak + 1,
      lastDate: todayIso,
      incremented: true,
    };
  }

  // Gap of >1 day resets streak to 1; negative diff keeps existing
  if (diffDays > 1) {
    return {
      streak: 1,
      lastDate: todayIso,
      incremented: true,
    };
  }

  return {
    streak: currentStreak,
    lastDate: lastStudyDate,
    incremented: false,
  };
}

/**
 * Formats seconds into HH:MM:SS for the 2h 45m Full Mock Test timer.
 */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

/**
 * Formats a numeric band score cleanly with 1 decimal place (e.g., 7 -> "7.0").
 */
export function formatBand(score: number | null): string {
  if (score === null || !Number.isFinite(score)) {
    return '—';
  }
  return score.toFixed(1);
}

/**
 * Returns local ISO date string YYYY-MM-DD.
 */
export function getLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns an array of the last N days ending at referenceDateIso (oldest to newest).
 */
export function getRecentCalendarDays(
  referenceDateIso: string,
  count: number = 7,
): Array<{ iso: string; weekday: string; dayNum: string }> {
  const ref = new Date(`${referenceDateIso}T12:00:00Z`);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days: Array<{ iso: string; weekday: string; dayNum: string }> = [];

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(ref);
    d.setUTCDate(ref.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    days.push({
      iso,
      weekday: weekdays[d.getUTCDay()],
      dayNum: String(d.getUTCDate()),
    });
  }
  return days;
}
