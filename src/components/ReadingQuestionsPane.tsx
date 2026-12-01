import {
  Check,
  X,
  RotateCcw,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import type {
  GradedQuestionResult,
  MatchingHeadingQuestion,
  McqQuestion,
  ReadingGradingSummary,
  ReadingPassage,
  SummaryCompletionQuestion,
  TfngQuestion,
} from '../types/reading';

interface ReadingQuestionsPaneProps {
  passage: ReadingPassage;
  answers: Record<string, string>;
  submitted: boolean;
  autoSubmittedByTimer: boolean;
  grading: ReadingGradingSummary | null;
  targetBand: number;
  onChangeAnswer: (questionId: string, value: string) => void;
  onSubmit: () => void;
  onRetake: () => void;
  onLocateParagraph: (paragraphId: string) => void;
}

function QuestionFeedbackBox({
  result,
  onLocateParagraph,
}: {
  result: GradedQuestionResult;
  onLocateParagraph: (paragraphId: string) => void;
}) {
  return (
    <div
      className={`mt-3 rounded-lg border px-3.5 py-3 text-xs space-y-2 ${
        result.isCorrect
          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-slate-800 dark:text-slate-200'
          : 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900/70 text-slate-800 dark:text-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 font-semibold ${
            result.isCorrect
              ? 'text-emerald-800 dark:text-emerald-300'
              : 'text-red-800 dark:text-red-300'
          }`}
        >
          {result.isCorrect ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Correct</span>
            </>
          ) : (
            <>
              <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {result.isUnanswered ? 'Unanswered' : 'Incorrect'} · Correct Answer:{' '}
                <strong className="font-mono">{result.correctAnswerDisplay}</strong>
              </span>
            </>
          )}
        </span>

        <button
          type="button"
          onClick={() => onLocateParagraph(result.evidenceParagraph)}
          className="inline-flex items-center gap-1 font-semibold text-navy-800 hover:text-navy-600 dark:text-navy-300 dark:hover:text-white underline-offset-2 hover:underline whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Locate Paragraph {result.evidenceParagraph}</span>
        </button>
      </div>

      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <span className="font-semibold text-slate-900 dark:text-white">
          Evidence (Paragraph {result.evidenceParagraph}):
        </span>{' '}
        {result.explanation}
      </p>
    </div>
  );
}

export function ReadingQuestionsPane({
  passage,
  answers,
  submitted,
  autoSubmittedByTimer,
  grading,
  targetBand,
  onChangeAnswer,
  onSubmit,
  onRetake,
  onLocateParagraph,
}: ReadingQuestionsPaneProps) {
  const headingQuestions = passage.questions.filter(
    (q): q is MatchingHeadingQuestion => q.type === 'matching_headings',
  );
  const tfngQuestions = passage.questions.filter(
    (q): q is TfngQuestion => q.type === 'tfng',
  );
  const mcqQuestions = passage.questions.filter(
    (q): q is McqQuestion => q.type === 'mcq',
  );
  const summaryQuestions = passage.questions.filter(
    (q): q is SummaryCompletionQuestion => q.type === 'summary_completion',
  );

  const answeredCount = passage.questions.filter(
    (q) => (answers[q.id] ?? '').trim().length > 0,
  ).length;

  return (
    <section
      aria-label="Academic reading questions"
      className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col lg:h-[calc(100vh-14.5rem)] lg:min-h-[540px] overflow-hidden"
    >
      {/* Independently Scrollable Questions Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-8">
        {/* Instant Auto-Grading Results Summary */}
        {submitted && grading && (
          <div
            data-testid="reading-grading-summary"
            role="status"
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 p-5 space-y-4"
          >
            {autoSubmittedByTimer && (
              <p className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>60-minute timer expired — your answers were automatically submitted.</span>
              </p>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Official Academic Reading Band Estimate
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span
                    data-testid="reading-result-band"
                    className={`font-serif text-4xl font-semibold tabular-nums ${
                      grading.bandScore >= targetBand
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-navy-900 dark:text-white'
                    }`}
                  >
                    {grading.bandScore.toFixed(1)}
                  </span>
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    Raw {grading.correctCount}/{grading.totalQuestions} · Scaled{' '}
                    {grading.scaledRawOutOf40}/40
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Retake Passage</span>
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Result saved to your Dashboard test log. Review exact paragraph evidence below or click{' '}
              <span className="font-medium text-slate-800 dark:text-slate-200">
                Locate Paragraph
              </span>{' '}
              to jump directly to the source text.
            </p>
          </div>
        )}

        {/* Section 1: Matching Headings */}
        {headingQuestions.length > 0 && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
                Questions {headingQuestions[0].number}–
                {headingQuestions[headingQuestions.length - 1].number} · Matching Headings
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Choose the correct heading (i–
                {passage.headingList[passage.headingList.length - 1]?.code}) for each paragraph below. Not all headings will be used.
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 pb-1">
                List of Headings
              </p>
              {passage.headingList.map((heading) => (
                <div
                  key={heading.code}
                  className="flex items-baseline gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="font-mono font-semibold text-navy-900 dark:text-navy-300 w-6 shrink-0">
                    {heading.code}.
                  </span>
                  <span>{heading.text}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {headingQuestions.map((q) => {
                const value = answers[q.id] ?? '';
                const result = grading?.resultsById[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label
                        htmlFor={`q-input-${q.id}`}
                        className="text-sm font-medium text-slate-900 dark:text-slate-100"
                      >
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                          Q{q.number}.
                        </span>
                        Paragraph {q.targetParagraph}
                      </label>

                      <select
                        id={`q-input-${q.id}`}
                        value={value}
                        disabled={submitted}
                        onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                        className="sm:w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:opacity-75 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
                      >
                        <option value="">Select heading...</option>
                        {passage.headingList.map((h) => (
                          <option key={h.code} value={h.code}>
                            {h.code}. {h.text}
                          </option>
                        ))}
                      </select>
                    </div>

                    {submitted && result && (
                      <QuestionFeedbackBox
                        result={result}
                        onLocateParagraph={onLocateParagraph}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 2: True / False / Not Given */}
        {tfngQuestions.length > 0 && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
                Questions {tfngQuestions[0].number}–
                {tfngQuestions[tfngQuestions.length - 1].number} · True / False / Not Given
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Do the following statements agree with the information given in the reading passage?
              </p>
            </div>

            <div className="space-y-3">
              {tfngQuestions.map((q) => {
                const value = answers[q.id] ?? '';
                const result = grading?.resultsById[q.id];

                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                  >
                    <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                        Q{q.number}.
                      </span>
                      {q.prompt}
                    </p>

                    <div
                      role="radiogroup"
                      aria-label={`Question ${q.number} True False or Not Given`}
                      className="flex flex-wrap gap-2"
                    >
                      {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((choice) => {
                        const selected = value === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={submitted}
                            onClick={() => onChangeAnswer(q.id, choice)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                              selected
                                ? 'bg-navy-900 dark:bg-navy-600 text-white border-navy-900 dark:border-navy-500'
                                : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            } disabled:cursor-default`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && result && (
                      <QuestionFeedbackBox
                        result={result}
                        onLocateParagraph={onLocateParagraph}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 3: Multiple Choice */}
        {mcqQuestions.length > 0 && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
                Questions {mcqQuestions[0].number}–
                {mcqQuestions[mcqQuestions.length - 1].number} · Multiple Choice
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Choose the correct letter, A, B, C, or D.
              </p>
            </div>

            <div className="space-y-4">
              {mcqQuestions.map((q) => {
                const value = answers[q.id] ?? '';
                const result = grading?.resultsById[q.id];

                return (
                  <fieldset
                    key={q.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                  >
                    <legend className="sr-only">Question {q.number}</legend>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                        Q{q.number}.
                      </span>
                      {q.prompt}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const checked = value === opt.code;
                        return (
                          <label
                            key={opt.code}
                            className={`flex items-start gap-3 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-navy-800 dark:border-navy-400 bg-navy-50/70 dark:bg-navy-950/60 text-slate-950 dark:text-white'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                            } ${submitted ? 'cursor-default' : ''}`}
                          >
                            <input
                              type="radio"
                              name={`mcq-${q.id}`}
                              value={opt.code}
                              checked={checked}
                              disabled={submitted}
                              onChange={() => onChangeAnswer(q.id, opt.code)}
                              className="mt-0.5 accent-navy-900 dark:accent-navy-400 shrink-0"
                            />
                            <span className="leading-relaxed">
                              <strong className="font-mono mr-1.5">{opt.code}.</strong>
                              {opt.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {submitted && result && (
                      <QuestionFeedbackBox
                        result={result}
                        onLocateParagraph={onLocateParagraph}
                      />
                    )}
                  </fieldset>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 4: Summary Completion */}
        {summaryQuestions.length > 0 && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
                Questions {summaryQuestions[0].number}–
                {summaryQuestions[summaryQuestions.length - 1].number} · Summary Completion
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Complete the summary below. Write{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {passage.summaryWordLimit}
                </strong>{' '}
                from the passage for each answer.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {passage.summaryTitle}
              </p>

              <div className="space-y-4">
                {summaryQuestions.map((q) => {
                  const value = answers[q.id] ?? '';
                  const result = grading?.resultsById[q.id];

                  return (
                    <div key={q.id} className="space-y-2">
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-loose">
                        <span>{q.beforeBlank} </span>
                        <span className="inline-flex items-center gap-1.5 align-baseline mx-0.5">
                          <label
                            htmlFor={`q-input-${q.id}`}
                            className="font-mono text-xs font-semibold text-navy-800 dark:text-navy-300 tabular-nums"
                          >
                            ({q.number})
                          </label>
                          <input
                            id={`q-input-${q.id}`}
                            type="text"
                            autoComplete="off"
                            spellCheck={false}
                            disabled={submitted}
                            placeholder={`Answer ${q.number}`}
                            value={value}
                            onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                            className={`w-44 rounded-md border px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400 ${
                              submitted && result
                                ? result.isCorrect
                                  ? 'border-emerald-500 dark:border-emerald-500'
                                  : 'border-red-500 dark:border-red-500'
                                : 'border-slate-300 dark:border-slate-700'
                            }`}
                          />
                        </span>
                        <span> {q.afterBlank}</span>
                      </p>

                      {submitted && result && (
                        <QuestionFeedbackBox
                          result={result}
                          onLocateParagraph={onLocateParagraph}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Footer Action Bar inside Right Pane */}
      <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95 flex items-center justify-between gap-4 shrink-0">
        <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {submitted && grading
            ? `Graded: ${grading.correctCount} of ${grading.totalQuestions} correct (Band ${grading.bandScore.toFixed(1)})`
            : `${answeredCount} of ${passage.questions.length} answered`}
        </span>

        {!submitted ? (
          <button
            type="button"
            onClick={onSubmit}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Submit Answers</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Retake Passage</span>
          </button>
        )}
      </div>
    </section>
  );
}
