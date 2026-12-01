import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TASK1_RUBRIC_CHECKLIST,
  TASK2_RUBRIC_CHECKLIST,
  WRITING_PROMPTS,
} from '../data/writingTasks';
import {
  TASK1_MIN_WORDS,
  TASK2_MIN_WORDS,
  calculateCombinedWritingBand,
  calculateWritingRubricBand,
  countWritingWords,
  formatWritingTimer,
  getWordCountStatus,
  validateEvaluationPayload,
} from './writingUtils';

test('countWritingWords and getWordCountStatus evaluate word counts and minimum thresholds accurately', () => {
  assert.equal(countWritingWords(''), 0);
  assert.equal(countWritingWords('   \n\t  '), 0);
  assert.equal(
    countWritingWords('Renewable energy surged 7-fold — from 7% to 49% — in the UK.'),
    11,
  );

  const shortText = Array(149).fill('academic').join(' ');
  const underStatus = getWordCountStatus(shortText, TASK1_MIN_WORDS);
  assert.equal(underStatus.status, 'under');
  assert.equal(underStatus.remaining, 1);

  const metText = Array(150).fill('academic').join(' ');
  const metStatus = getWordCountStatus(metText, TASK1_MIN_WORDS);
  assert.equal(metStatus.status, 'met');
  assert.equal(metStatus.remaining, 0);
  assert.equal(metStatus.percentOfMinimum, 100);

  const task2Met = getWordCountStatus(
    Array(255).fill('argument').join(' '),
    TASK2_MIN_WORDS,
  );
  assert.equal(task2Met.status, 'met');
  assert.equal(task2Met.wordCount, 255);
});

test('calculateWritingRubricBand and calculateCombinedWritingBand apply official IELTS 0.5 rounding and 1:2 weighting', () => {
  // (7.0 + 7.5 + 7.0 + 7.5) / 4 = 7.25 -> rounds up to 7.5
  assert.equal(
    calculateWritingRubricBand({
      taskAchievement: 7.0,
      coherenceCohesion: 7.5,
      lexicalResource: 7.0,
      grammaticalRange: 7.5,
    }),
    7.5,
  );

  // Official Task 2 double-weight rule: (6.0 + 2 * 7.5) / 3 = 21 / 3 = 7.0
  assert.equal(calculateCombinedWritingBand(6.0, 7.5), 7.0);
  // (8.0 + 2 * 6.5) / 3 = 21 / 3 = 7.0
  assert.equal(calculateCombinedWritingBand(8.0, 6.5), 7.0);
  // Single task present falls back cleanly
  assert.equal(calculateCombinedWritingBand(7.0, null), 7.0);
  assert.equal(calculateCombinedWritingBand(null, 8.0), 8.0);
  assert.equal(calculateCombinedWritingBand(null, null), null);
});

test('formatWritingTimer formats 20-minute Task 1 and 40-minute Task 2 countdowns', () => {
  assert.equal(formatWritingTimer(1200), '20:00');
  assert.equal(formatWritingTimer(2400), '40:00');
  assert.equal(formatWritingTimer(59), '00:59');
  assert.equal(formatWritingTimer(-5), '00:00');
});

test('writing prompts and checklists are complete and validateEvaluationPayload enforces bounds', () => {
  const t1 = WRITING_PROMPTS.filter((p) => p.taskId === 'task1');
  const t2 = WRITING_PROMPTS.filter((p) => p.taskId === 'task2');
  assert.equal(t1.length, 2);
  assert.equal(t2.length, 3);
  assert.equal(TASK1_RUBRIC_CHECKLIST.length, 12);
  assert.equal(TASK2_RUBRIC_CHECKLIST.length, 12);

  const tooShort = validateEvaluationPayload({
    taskId: 'task2',
    promptId: 't2-opinion-automation',
    promptTitle: 'Test',
    promptBody: 'Prompt body',
    essayText: 'Too short essay.',
    minWords: 250,
  });
  assert.equal(tooShort.valid, false);

  const valid = validateEvaluationPayload({
    taskId: 'task1',
    promptId: 't1-renewables',
    promptTitle: 'Renewables',
    promptBody: 'Prompt body',
    essayText: Array(40).fill('electricity').join(' '),
    minWords: 150,
  });
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.wordCount, 40);
  }
});
