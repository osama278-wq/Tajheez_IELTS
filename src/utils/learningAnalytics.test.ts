import test from 'node:test';
import assert from 'node:assert/strict';
import type { TestAttempt, VocabItem } from '../types/ielts';
import {
  applySrsReviewRating,
  buildFourSkillProgression,
  buildFullBackupPayload,
  computeWeaknessDiagnostics,
  extractContextSentence,
  isVocabDueForReview,
  parseAndValidateBackupJson,
} from './learningAnalytics';
import { createInitialStudyState } from './storage';

test('SRS flashcard scheduling computes Hard / Good / Easy intervals accurately', () => {
  const baseCard: VocabItem = {
    id: 'v-1',
    word: 'Hydroponic',
    partOfSpeech: 'Adjective',
    definition: 'Growing plants in nutrient-rich water without soil.',
    example: 'Hydroponic towers reduce agricultural water use.',
    skill: 'reading',
    bandLevel: 8.0,
    mastered: false,
    addedDate: '2026-12-01',
    srsIntervalDays: 0,
    srsRepetitions: 0,
    srsEaseFactor: 2.5,
    nextReviewDate: '2026-12-01',
  };

  assert.equal(isVocabDueForReview(baseCard, '2026-12-01'), true);

  // Hard resets interval to 1 day and lowers ease factor
  const afterHard = applySrsReviewRating(baseCard, 'hard', '2026-12-01');
  assert.equal(afterHard.srsIntervalDays, 1);
  assert.equal(afterHard.nextReviewDate, '2026-12-02');
  assert.equal(afterHard.mastered, false);
  assert.ok((afterHard.srsEaseFactor ?? 2.5) < 2.5);

  // Good progression: rep 1 -> 1 day, rep 2 -> 3 days, rep 3 -> ~8 days (mastered)
  const g1 = applySrsReviewRating(baseCard, 'good', '2026-12-01');
  assert.equal(g1.srsIntervalDays, 1);
  const g2 = applySrsReviewRating(g1, 'good', '2026-12-02');
  assert.equal(g2.srsIntervalDays, 3);
  assert.equal(g2.nextReviewDate, '2026-12-05');
  const g3 = applySrsReviewRating(g2, 'good', '2026-12-05');
  assert.ok((g3.srsIntervalDays ?? 0) >= 7);
  assert.equal(g3.mastered, true);

  // Easy jumps immediately to 4 days and marks mastered
  const easyCard = applySrsReviewRating(baseCard, 'easy', '2026-12-01');
  assert.equal(easyCard.srsIntervalDays, 4);
  assert.equal(easyCard.nextReviewDate, '2026-12-05');
  assert.equal(easyCard.mastered, true);
  assert.equal(isVocabDueForReview(easyCard, '2026-12-02'), false);
});

test('extractContextSentence isolates the exact surrounding sentence for highlighted vocabulary', () => {
  const paragraph =
    'Urban agriculture faces acute spatial constraints. Controlled-environment hydroponic arrays mitigate freshwater evaporation by recirculating nutrient solutions. Consequently, municipal planners are piloting rooftop greenhouses.';
  const sentence = extractContextSentence(paragraph, 'mitigate');
  assert.equal(
    sentence,
    'Controlled-environment hydroponic arrays mitigate freshwater evaporation by recirculating nutrient solutions.',
  );
});

test('buildFourSkillProgression and computeWeaknessDiagnostics produce multi-skill series and weakest-first diagnostics', () => {
  const history: TestAttempt[] = [
    {
      id: 'a1',
      date: '2026-11-15',
      title: 'Full Mock #1',
      type: 'full_mock',
      bandScore: 6.5,
      durationMinutes: 165,
      skillBreakdown: {
        listening: 6.5,
        reading: 7.0,
        writing: 6.0,
        speaking: 6.5,
      },
      diagnosticBreakdown: [
        { category: 'True / False / Not Given', skill: 'reading', accuracyPercent: 55 },
        { category: 'Task 2 Coherence', skill: 'writing', accuracyPercent: 62 },
      ],
    },
    {
      id: 'a2',
      date: '2026-11-28',
      title: 'Reading Passage 1',
      type: 'reading',
      bandScore: 7.5,
      durationMinutes: 55,
      diagnosticBreakdown: [
        { category: 'True / False / Not Given', skill: 'reading', accuracyPercent: 65 },
        { category: 'Matching Headings', skill: 'reading', accuracyPercent: 88 },
      ],
    },
  ];

  const progression = buildFourSkillProgression(history);
  assert.deepEqual(progression.dates, ['2026-11-15', '2026-11-28']);
  assert.equal(progression.series.reading.length, 2);
  assert.equal(progression.series.reading[0].band, 7.0);
  assert.equal(progression.series.reading[1].band, 7.5);
  assert.equal(progression.series.writing.length, 1);

  const diagnostics = computeWeaknessDiagnostics(history);
  assert.equal(diagnostics.length, 3);
  // Weakest first: True/False/Not Given (avg 60%), Task 2 Coherence (62%), Matching Headings (88%)
  assert.equal(diagnostics[0].category, 'True / False / Not Given');
  assert.equal(diagnostics[0].averageAccuracy, 60);
  assert.equal(diagnostics[0].status, 'focus');
  assert.equal(diagnostics[2].category, 'Matching Headings');
  assert.equal(diagnostics[2].status, 'strong');
});

test('JSON backup export and import validates payloads cleanly and rejects malformed files', () => {
  const initial = createInitialStudyState();
  const payload = buildFullBackupPayload(initial, 'dark', {
    reading: { test: true },
  });
  const serialized = JSON.stringify(payload);
  const parsed = parseAndValidateBackupJson(serialized);

  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.backup.theme, 'dark');
    assert.equal(parsed.backup.studyState.testHistory.length, initial.testHistory.length);
    assert.equal(parsed.backup.studyState.vocabularyBank.length, initial.vocabularyBank.length);
  }

  const badJson = parseAndValidateBackupJson('{not valid json');
  assert.equal(badJson.ok, false);

  const missingData = parseAndValidateBackupJson(JSON.stringify({ hello: 'world' }));
  assert.equal(missingData.ok, false);
});
