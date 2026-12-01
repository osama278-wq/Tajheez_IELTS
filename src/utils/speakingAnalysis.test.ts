import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPEAKING_RUBRIC_CHECKLIST,
  SPEAKING_TOPIC_PACKS,
} from '../data/speakingPacks';
import {
  PART2_PREP_SECONDS,
  PART2_SPEAK_SECONDS,
  analyzeSpeakingTranscript,
  calculateSpeakingRubricBand,
  formatSpeakingTimer,
  lookupAcademicLevel,
  tokenizeSpeakingTranscript,
} from './speakingAnalysis';

test('analyzeSpeakingTranscript computes WPM, detects fillers (um, uh, like, you know), and flags C1/C2 academic words', () => {
  const sample =
    'Well, um, I think sustainable urban infrastructure is, like, fundamentally important because, you know, preserving historic landmarks can mitigate congestion and foster social cohesion, uh, in metropolitan areas.';

  // 28 words spoken in 15 seconds -> 112 WPM (Optimal IELTS Pace 110-160 WPM)
  const result = analyzeSpeakingTranscript(sample, 15);
  assert.equal(result.wordCount, 28);
  assert.equal(result.wpm, 112);
  assert.equal(result.paceStatus, 'optimal');

  // Fillers: um, like, you know, uh => 4 filler occurrences
  assert.equal(result.fillerCount, 4);
  const fillerPhrases = result.fillerBreakdown.map((f) => f.phrase);
  assert.ok(fillerPhrases.includes('um'));
  assert.ok(fillerPhrases.includes('uh'));
  assert.ok(fillerPhrases.includes('like'));
  assert.ok(fillerPhrases.includes('you know'));

  // C1/C2 words detected: sustainable, infrastructure, fundamentally, preserving, landmarks, mitigate, congestion, cohesion, metropolitan
  const academicList = result.academicWords.map((w) => w.word);
  assert.ok(academicList.includes('mitigate'));
  assert.ok(academicList.includes('cohesion'));
  assert.ok(academicList.includes('sustainable'));
  assert.ok(academicList.includes('infrastructure'));
  assert.ok(result.uniqueAcademicCount >= 7);
});

test('tokenizeSpeakingTranscript preserves exact source string when rejoined and handles inflections', () => {
  const text =
    'Um, consequently, revitalizing pedestrian plazas — you know — mitigates urban stress!';
  const tokens = tokenizeSpeakingTranscript(text);
  const rejoined = tokens.map((t) => t.text).join('');
  assert.equal(rejoined, text);

  assert.equal(lookupAcademicLevel('mitigates'), 'C2');
  assert.equal(lookupAcademicLevel('consequently'), 'C2');
  assert.equal(lookupAcademicLevel('pedestrian'), 'C1');
  assert.equal(lookupAcademicLevel('house'), null);
});

test('calculateSpeakingRubricBand rounds 4 speaking criteria to official 0.5 IELTS increments', () => {
  // (7.0 + 7.5 + 7.0 + 7.5) / 4 = 7.25 -> 7.5
  assert.equal(
    calculateSpeakingRubricBand({
      fluencyCoherence: 7.0,
      lexicalResource: 7.5,
      grammaticalRange: 7.0,
      pronunciation: 7.5,
    }),
    7.5,
  );
  // (6.5 + 6.5 + 6.0 + 6.5) / 4 = 6.375 -> 6.5
  assert.equal(
    calculateSpeakingRubricBand({
      fluencyCoherence: 6.5,
      lexicalResource: 6.5,
      grammaticalRange: 6.0,
      pronunciation: 6.5,
    }),
    6.5,
  );
});

test('Speaking topic packs, rubric checklists, and Part 2 timers follow IELTS specifications', () => {
  assert.equal(SPEAKING_TOPIC_PACKS.length, 2);
  for (const pack of SPEAKING_TOPIC_PACKS) {
    assert.ok(pack.part1Questions.length >= 4 && pack.part1Questions.length <= 5);
    assert.ok(pack.part2CueCard.bullets.length >= 3);
    assert.ok(pack.part3Questions.length >= 4);
  }
  assert.equal(SPEAKING_RUBRIC_CHECKLIST.length, 12);
  assert.equal(formatSpeakingTimer(PART2_PREP_SECONDS), '01:00');
  assert.equal(formatSpeakingTimer(PART2_SPEAK_SECONDS), '02:00');
});
