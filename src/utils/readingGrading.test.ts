import test from 'node:test';
import assert from 'node:assert/strict';
import { ACADEMIC_READING_PASSAGES } from '../data/readingPassages';
import {
  addHighlightSegment,
  countPassageWords,
  formatReadingTimer,
  gradeReadingPassage,
  normalizeReadingAnswer,
  splitParagraphByHighlights,
} from './readingGrading';

test('pre-loaded Academic Reading passages meet 700-900 word and 13-14 question requirements', () => {
  assert.equal(ACADEMIC_READING_PASSAGES.length, 2);

  for (const passage of ACADEMIC_READING_PASSAGES) {
    const wordCount = countPassageWords(passage);
    assert.ok(
      wordCount >= 700 && wordCount <= 900,
      `Passage "${passage.title}" word count (${wordCount}) must be within 700-900 words`,
    );
    assert.ok(
      passage.questions.length >= 13 && passage.questions.length <= 14,
      `Passage "${passage.title}" question count (${passage.questions.length}) must be 13-14`,
    );

    const types = new Set(passage.questions.map((q) => q.type));
    assert.ok(types.has('matching_headings'));
    assert.ok(types.has('tfng'));
    assert.ok(types.has('mcq'));
    assert.ok(types.has('summary_completion'));

    const validParagraphIds = new Set(passage.paragraphs.map((p) => p.id));
    for (const q of passage.questions) {
      assert.ok(
        validParagraphIds.has(q.evidenceParagraph),
        `Question ${q.id} references invalid paragraph ${q.evidenceParagraph}`,
      );
    }
  }
});

test('gradeReadingPassage scores all 4 question types accurately and converts to official IELTS Band', () => {
  const passage = ACADEMIC_READING_PASSAGES[0];
  const perfectAnswers: Record<string, string> = {};

  for (const q of passage.questions) {
    if (q.type === 'summary_completion') {
      // Test case-insensitivity and trailing whitespace/punctuation handling
      perfectAnswers[q.id] = `  ${q.displayAnswer.toUpperCase()}.  `;
    } else {
      perfectAnswers[q.id] = q.correctAnswer;
    }
  }

  const perfect = gradeReadingPassage(passage, perfectAnswers);
  assert.equal(perfect.correctCount, 14);
  assert.equal(perfect.totalQuestions, 14);
  assert.equal(perfect.scaledRawOutOf40, 40);
  assert.equal(perfect.bandScore, 9.0);

  // Empty answers yield 0.0 band and mark unanswered properly
  const blank = gradeReadingPassage(passage, {});
  assert.equal(blank.correctCount, 0);
  assert.equal(blank.bandScore, 0);
  assert.equal(blank.resultsById['vf-q1'].isUnanswered, true);
  assert.equal(blank.resultsById['vf-q1'].isCorrect, false);

  // Partial answers (10/14 -> scaled 29/40 -> Band 6.5)
  const partialAnswers: Record<string, string> = {};
  passage.questions.slice(0, 10).forEach((q) => {
    partialAnswers[q.id] =
      q.type === 'summary_completion' ? q.displayAnswer : q.correctAnswer;
  });
  const partial = gradeReadingPassage(passage, partialAnswers);
  assert.equal(partial.correctCount, 10);
  assert.equal(partial.scaledRawOutOf40, 29);
  assert.equal(partial.bandScore, 6.5);
});

test('normalizeReadingAnswer handles whitespace, casing, and trailing punctuation', () => {
  assert.equal(normalizeReadingAnswer('  Carbon   Dioxide. '), 'carbon dioxide');
  assert.equal(normalizeReadingAnswer('TRUE'), 'true');
});

test('highlight segment merging and splitting produces clean non-overlapping slices', () => {
  const text = 'Urban vertical farming conserves freshwater resources.';
  const first = addHighlightSegment(
    [],
    { paragraphId: 'A', start: 0, end: 14, text: 'Urban vertical', color: 'amber' },
    'h1',
  );
  const second = addHighlightSegment(
    first,
    { paragraphId: 'A', start: 23, end: 32, text: 'conserves', color: 'emerald' },
    'h2',
  );
  const segments = splitParagraphByHighlights(text, second);
  assert.equal(segments.length, 4);
  assert.equal(segments[0].text, 'Urban vertical');
  assert.equal(segments[0].highlight?.color, 'amber');
  assert.equal(segments[1].text, ' farming ');
  assert.equal(segments[2].text, 'conserves');
  assert.equal(segments[2].highlight?.color, 'emerald');
  assert.equal(segments[3].text, ' freshwater resources.');

  // Overlapping highlight replaces old range cleanly
  const replaced = addHighlightSegment(
    second,
    { paragraphId: 'A', start: 6, end: 22, text: 'vertical farming', color: 'sky' },
    'h3',
  );
  assert.equal(replaced.length, 2);
  assert.equal(replaced[0].id, 'h3');
  assert.equal(replaced[1].id, 'h2');
});

test('formatReadingTimer formats 60 minutes cleanly', () => {
  assert.equal(formatReadingTimer(3600), '60:00');
  assert.equal(formatReadingTimer(599), '09:59');
  assert.equal(formatReadingTimer(0), '00:00');
});
