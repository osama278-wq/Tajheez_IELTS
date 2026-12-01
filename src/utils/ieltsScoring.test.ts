import test from 'node:test';
import assert from 'node:assert/strict';
import {
  roundIeltsBand,
  calculateOverallBand,
  getSkillLatestBands,
  rawListeningToBand,
  rawAcademicReadingToBand,
  calculateCriteriaBand,
  computeStreakUpdate,
  formatCountdown,
  FULL_MOCK_TOTAL_SECONDS,
} from './ieltsScoring';
import type { TestAttempt } from '../types/ielts';

test('roundIeltsBand follows official IELTS 0.5 rounding rules', () => {
  assert.equal(roundIeltsBand(6.25), 6.5);
  assert.equal(roundIeltsBand(6.75), 7.0);
  assert.equal(roundIeltsBand(6.125), 6.0);
  assert.equal(roundIeltsBand(6.625), 6.5);
  assert.equal(roundIeltsBand(7.875), 8.0);
  assert.equal(roundIeltsBand(9.4), 9.0);
  assert.equal(roundIeltsBand(0), 0);
});

test('calculateOverallBand computes official four-skill average', () => {
  assert.equal(
    calculateOverallBand({
      listening: 7.5,
      reading: 7.0,
      writing: 6.5,
      speaking: 7.0,
    }),
    7.0,
  );
  // (7.5 + 7.5 + 6.5 + 7.5) / 4 = 7.25 -> 7.5
  assert.equal(
    calculateOverallBand({
      listening: 7.5,
      reading: 7.5,
      writing: 6.5,
      speaking: 7.5,
    }),
    7.5,
  );
  assert.equal(
    calculateOverallBand({
      listening: null,
      reading: null,
      writing: null,
      speaking: null,
    }),
    null,
  );
});

test('getSkillLatestBands resolves most recent skill scores across individual and full mocks', () => {
  const history: TestAttempt[] = [
    {
      id: '1',
      date: '2026-12-01',
      title: 'Reading Set',
      type: 'reading',
      bandScore: 8.0,
      durationMinutes: 60,
    },
    {
      id: '2',
      date: '2026-11-28',
      title: 'Full Mock #1',
      type: 'full_mock',
      bandScore: 7.0,
      durationMinutes: 165,
      skillBreakdown: {
        listening: 7.5,
        reading: 7.0,
        writing: 6.5,
        speaking: 7.0,
      },
    },
  ];
  const latest = getSkillLatestBands(history);
  assert.deepEqual(latest, {
    listening: 7.5,
    reading: 8.0,
    writing: 6.5,
    speaking: 7.0,
  });
});

test('raw score conversion tables match IELTS Academic benchmarks', () => {
  assert.equal(rawListeningToBand(39), 9.0);
  assert.equal(rawListeningToBand(35), 8.0);
  assert.equal(rawListeningToBand(30), 7.0);
  assert.equal(rawListeningToBand(23), 6.0);

  assert.equal(rawAcademicReadingToBand(40), 9.0);
  assert.equal(rawAcademicReadingToBand(35), 8.0);
  assert.equal(rawAcademicReadingToBand(33), 7.5);
  assert.equal(rawAcademicReadingToBand(30), 7.0);
  assert.equal(rawAcademicReadingToBand(27), 6.5);
});

test('calculateCriteriaBand averages 4 writing/speaking rubric criteria', () => {
  assert.equal(calculateCriteriaBand([7.0, 7.5, 7.0, 7.5]), 7.5);
  assert.equal(calculateCriteriaBand([6.5, 6.5, 7.0, 6.5]), 6.5);
});

test('computeStreakUpdate increments consecutively, avoids double-counting, and resets after gaps', () => {
  // Consecutive day
  assert.deepEqual(computeStreakUpdate('2026-11-30', 4, '2026-12-01'), {
    streak: 5,
    lastDate: '2026-12-01',
    incremented: true,
  });
  // Already checked in today
  assert.deepEqual(computeStreakUpdate('2026-12-01', 5, '2026-12-01'), {
    streak: 5,
    lastDate: '2026-12-01',
    incremented: false,
  });
  // Missed a day -> resets to 1
  assert.deepEqual(computeStreakUpdate('2026-11-28', 7, '2026-12-01'), {
    streak: 1,
    lastDate: '2026-12-01',
    incremented: true,
  });
  // First study day ever
  assert.deepEqual(computeStreakUpdate(null, 0, '2026-12-01'), {
    streak: 1,
    lastDate: '2026-12-01',
    incremented: true,
  });
});

test('formatCountdown renders 2h 45m mock timer accurately', () => {
  assert.equal(FULL_MOCK_TOTAL_SECONDS, 9900);
  assert.equal(formatCountdown(FULL_MOCK_TOTAL_SECONDS), '02:45:00');
  assert.equal(formatCountdown(3661), '01:01:01');
  assert.equal(formatCountdown(0), '00:00:00');
});
