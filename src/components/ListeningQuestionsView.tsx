import { AlertTriangle, Check, FileText, X } from 'lucide-react';
import type {
  FormOrNoteQuestion,
  GradedListeningQuestion,
  ListeningGradingSummary,
  ListeningMatchingQuestion,
  ListeningMcqQuestion,
  ListeningSection,
} from '../types/listening';

interface ListeningQuestionsViewProps {
  section: ListeningSection;
  answers: Record<string, string>;
  submitted: boolean;
  grading: ListeningGradingSummary | null;
  onChangeAnswer: (questionId: string, value: string) => void;
  onLocateTranscriptLine: (lineId: string) => void;
}

function ListeningFeedback({
  result,
  onLocateTranscriptLine,
}: {
  result: GradedListeningQuestion;
  onLocateTranscriptLine: (lineId: string) => void;
}) {
  return (
    <div
      className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs space-y-1.5 ${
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
                {result.isUnanswered
                  ? 'Unanswered'
                  : result.wordLimitExceeded
                    ? 'Word Limit Exceeded'
                    : result.spellingError
                      ? 'Spelling Error (Marked Incorrect)'
                      : 'Incorrect'}{' '}
                · Official Answer:{' '}
                <strong className="font-mono">
                  {result.correctAnswerDisplay}
                </strong>
              </span>
            </>
          )}
        </span>

        <button
          type="button"
          onClick={() => onLocateTranscriptLine(result.evidenceLineId)}
          className="inline-flex items-center gap-1 font-semibold text-navy-800 hover:text-navy-600 dark:text-navy-300 dark:hover:text-white underline-offset-2 hover:underline whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Show in Transcript</span>
        </button>
      </div>

      {result.spellingError && (
        <p className="flex items-start gap-1.5 text-amber-900 dark:text-amber-300 font-medium">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            You entered &ldquo;{result.userAnswer}&rdquo; — IELTS Listening strictly penalizes spelling mistakes. Verify exact spelling: &ldquo;{result.correctAnswerDisplay}&rdquo;.
          </span>
        </p>
      )}

      {result.wordLimitExceeded && (
        <p className="flex items-start gap-1.5 text-amber-900 dark:text-amber-300 font-medium">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Your response &ldquo;{result.userAnswer}&rdquo; exceeded the strict IELTS word limit for this question.
          </span>
        </p>
      )}

      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
        {result.explanation}
      </p>
    </div>
  );
}

export function ListeningQuestionsView({
  section,
  answers,
  submitted,
  grading,
  onChangeAnswer,
  onLocateTranscriptLine,
}: ListeningQuestionsViewProps) {
  const completionQuestions = section.questions.filter(
    (q): q is FormOrNoteQuestion =>
      q.type === 'form_completion' || q.type === 'note_completion',
  );
  const mcqQuestions = section.questions.filter(
    (q): q is ListeningMcqQuestion => q.type === 'mcq',
  );
  const matchingQuestions = section.questions.filter(
    (q): q is ListeningMatchingQuestion => q.type === 'matching',
  );

  return (
    <section
      aria-label={`${section.partLabel} listening questions`}
      className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
    >
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1">
        <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
          {section.questionRangeLabel}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {section.instructionNote}
        </p>
      </div>

      {/* Form Completion / Academic Note Completion */}
      {completionQuestions.length > 0 && (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {completionQuestions.map((q) => {
            const value = answers[q.id] ?? '';
            const result = grading?.resultsById[q.id];

            return (
              <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <label
                    htmlFor={`listening-input-${q.id}`}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <span className="font-mono text-navy-800 dark:text-navy-300 mr-2 tabular-nums">
                      Q{q.number}.
                    </span>
                    {q.fieldLabel}
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    Max {q.maxWords} {q.maxWords === 1 ? 'word' : 'words'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                  {q.beforeBlank && <span>{q.beforeBlank}</span>}
                  <input
                    id={`listening-input-${q.id}`}
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={submitted}
                    placeholder={`Answer ${q.number}`}
                    value={value}
                    onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                    className={`w-52 max-w-full rounded-lg border px-3 py-1.5 text-sm font-medium bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400 ${
                      submitted && result
                        ? result.isCorrect
                          ? 'border-emerald-500 dark:border-emerald-500'
                          : 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  {q.afterBlank && <span>{q.afterBlank}</span>}
                </div>

                {submitted && result && (
                  <ListeningFeedback
                    result={result}
                    onLocateTranscriptLine={onLocateTranscriptLine}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Multiple Choice */}
      {mcqQuestions.length > 0 && (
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
                          name={`listening-mcq-${q.id}`}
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
                  <ListeningFeedback
                    result={result}
                    onLocateTranscriptLine={onLocateTranscriptLine}
                  />
                )}
              </fieldset>
            );
          })}
        </div>
      )}

      {/* Matching */}
      {matchingQuestions.length > 0 && section.matchingChoices && (
        <div className="space-y-4 pt-2">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 pb-1">
              {section.matchingBoxTitle ?? 'Matching Options'}
            </p>
            {section.matchingChoices.map((choice) => (
              <div
                key={choice.code}
                className="flex items-baseline gap-2.5 text-xs text-slate-700 dark:text-slate-300"
              >
                <span className="font-mono font-semibold text-navy-900 dark:text-navy-300 w-5 shrink-0">
                  {choice.code}.
                </span>
                <span>{choice.text}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {matchingQuestions.map((q) => {
              const value = answers[q.id] ?? '';
              const result = grading?.resultsById[q.id];

              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label
                      htmlFor={`listening-input-${q.id}`}
                      className="text-sm font-medium text-slate-900 dark:text-slate-100"
                    >
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                        Q{q.number}.
                      </span>
                      {q.itemLabel}
                    </label>

                    <select
                      id={`listening-input-${q.id}`}
                      value={value}
                      disabled={submitted}
                      onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                      className="sm:w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:opacity-75 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
                    >
                      <option value="">Select letter...</option>
                      {section.matchingChoices?.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}. {c.text}
                        </option>
                      ))}
                    </select>
                  </div>

                  {submitted && result && (
                    <ListeningFeedback
                      result={result}
                      onLocateTranscriptLine={onLocateTranscriptLine}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
