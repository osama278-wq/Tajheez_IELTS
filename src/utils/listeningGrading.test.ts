import test from 'node:test';
import assert from 'node:assert/strict';
import { IELTS_LISTENING_SECTIONS } from '../data/listeningTest';
import {
  detectSpellingError,
  formatListeningTimer,
  gradeListeningTest,
  levenshteinDistance,
} from './listeningGrading';

test('4-part Listening test has complete structure, sequential numbering, and valid transcript links', () => {
  assert.equal(IELTS_LISTENING_SECTIONS.length, 4);
  const allQuestions = IELTS_LISTENING_SECTIONS.flatMap((s) => s.questions);
  assert.equal(allQuestions.length, 24);

  allQuestions.forEach((q, idx) => {
    assert.equal(q.number, idx + 1);
  });

  for (const section of IELTS_LISTENING_SECTIONS) {
    const lineIds = new Set(section.transcript.map((l) => l.id));
    const speakerIds = new Set(section.speakers.map((sp) => sp.id));

    for (const line of section.transcript) {
      assert.ok(
        speakerIds.has(line.speakerId),
        `Unknown speaker ${line.speakerId} in ${section.id}`,
      );
    }
    for (const q of section.questions) {
      assert.ok(
        lineIds.has(q.evidenceLineId),
        `Question ${q.id} references missing line ${q.evidenceLineId}`,
      );
    }
  }
});

test('levenshteinDistance and detectSpellingError catch IELTS spelling errors strictly', () => {
  assert.equal(levenshteinDistance('chemosynthesis', 'chemosyntesis'), 1);
  assert.equal(levenshteinDistance('hargreaves', 'hargreves'), 1);
  assert.equal(levenshteinDistance('vegetarian', 'vegitarian'), 1);

  assert.equal(detectSpellingError('chemosyntesis', ['chemosynthesis']), true);
  assert.equal(detectSpellingError('Hargreves', ['hargreaves']), true);
  assert.equal(detectSpellingError('chemosynthesis', ['chemosynthesis']), false);
  assert.equal(detectSpellingError('photosynthesis', ['chemosynthesis']), false);
  assert.equal(detectSpellingError('214', ['215']), false);
});

test('gradeListeningTest penalizes spelling mistakes and word-limit violations while grading accurately', () => {
  const answers: Record<string, string> = {};
  for (const section of IELTS_LISTENING_SECTIONS) {
    for (const q of section.questions) {
      if (q.type === 'form_completion' || q.type === 'note_completion') {
        answers[q.id] = q.displayAnswer;
      } else {
        answers[q.id] = q.correctAnswer;
      }
    }
  }

  // Introduce 1 spelling error on Q20 ('chemosyntesis') and 1 word-limit violation on Q1 ('Mr Hargreaves')
  answers['l-q20'] = 'chemosyntesis';
  answers['l-q1'] = 'Mr Hargreaves';

  const summary = gradeListeningTest(IELTS_LISTENING_SECTIONS, answers);
  assert.equal(summary.correctCount, 22);
  assert.equal(summary.totalQuestions, 24);
  assert.equal(summary.spellingErrorCount, 1);
  assert.equal(summary.resultsById['l-q20'].isCorrect, false);
  assert.equal(summary.resultsById['l-q20'].spellingError, true);
  assert.equal(summary.resultsById['l-q1'].isCorrect, false);
  assert.equal(summary.resultsById['l-q1'].wordLimitExceeded, true);
  // 22/24 -> scaled 37/40 -> official Band 8.5
  assert.equal(summary.scaledRawOutOf40, 37);
  assert.equal(summary.bandScore, 8.5);
});

test('formatListeningTimer formats 30m audio and 10m transfer timers cleanly', () => {
  assert.equal(formatListeningTimer(1800), '30:00');
  assert.equal(formatListeningTimer(600), '10:00');
  assert.equal(formatListeningTimer(65), '01:05');
});
