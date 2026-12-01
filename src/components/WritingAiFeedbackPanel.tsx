import { useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  AiExaminerFeedback,
  WritingCriterionKey,
  WritingTaskId,
} from '../types/writing';
import { WRITING_CRITERIA_META } from '../data/writingTasks';
import { countWritingWords } from '../utils/writingUtils';
import { extractContextSentence } from '../utils/learningAnalytics';

interface WritingAiFeedbackPanelProps {
  taskId: WritingTaskId;
  wordCount: number;
  minWords: number;
  targetBand: number;
  feedback: AiExaminerFeedback | null;
  isEvaluating: boolean;
  errorMessage: string | null;
  justSavedMessage: string | null;
  onRequestEvaluation: () => void;
  onLogAiBand: (overallBand: number) => void;
  onAddVocabFromModelAnswer?: (payload: {
    word: string;
    contextSentence: string;
    sourceContext: string;
  }) => { added: boolean; message: string };
}

export function WritingAiFeedbackPanel({
  taskId,
  wordCount,
  minWords,
  targetBand,
  feedback,
  isEvaluating,
  errorMessage,
  justSavedMessage,
  onRequestEvaluation,
  onLogAiBand,
  onAddVocabFromModelAnswer,
}: WritingAiFeedbackPanelProps) {
  const [showModelAnswer, setShowModelAnswer] = useState(true);
  const [vocabMessage, setVocabMessage] = useState<string | null>(null);
  const [vocabHint, setVocabHint] = useState<string | null>(null);
  const modelAnswerRef = useRef<HTMLDivElement | null>(null);

  const canSubmit = wordCount >= 25 && !isEvaluating;

  const handleCaptureModelVocab = () => {
    const selection = window.getSelection();
    const container = modelAnswerRef.current;
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.isCollapsed ||
      !container
    ) {
      setVocabMessage(null);
      setVocabHint(
        'Highlight a word or phrase inside the Band 8.5+ Model Answer first, then click Add to Vocab Bank.',
      );
      return;
    }

    const range = selection.getRangeAt(0);
    if (
      !container.contains(range.startContainer) ||
      !container.contains(range.endContainer)
    ) {
      setVocabMessage(null);
      setVocabHint('Select text inside the Band 8.5+ Model Answer to save it.');
      return;
    }

    const cleanedWord = selection
      .toString()
      .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
      .trim();

    if (!cleanedWord || cleanedWord.split(/\s+/).length > 6) {
      setVocabMessage(null);
      setVocabHint(
        'Select a single word or short academic phrase (up to 6 words).',
      );
      return;
    }

    const fullText = feedback?.modelAnswerBand85 ?? '';
    const contextSentence = extractContextSentence(fullText, cleanedWord);

    if (onAddVocabFromModelAnswer) {
      const result = onAddVocabFromModelAnswer({
        word: cleanedWord,
        contextSentence,
        sourceContext:
          taskId === 'task1'
            ? 'AI Model Answer · Task 1'
            : 'AI Model Answer · Task 2',
      });
      setVocabHint(null);
      setVocabMessage(result.message);
      window.setTimeout(() => setVocabMessage(null), 4500);
    }

    selection.removeAllRanges();
  };
  const modelWordCount = feedback
    ? countWritingWords(feedback.modelAnswerBand85)
    : 0;

  return (
    <div className="space-y-6" data-testid="writing-ai-panel">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
            AI Examiner Feedback
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Receive an official 4-criterion band breakdown, targeted sentence corrections, and a Band 8.5+ rewritten model response.
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestEvaluation}
          disabled={!canSubmit}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Evaluating Response...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {feedback
                  ? 'Re-Evaluate Response'
                  : 'Request AI Examiner Evaluation'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Minimum Word Guidance Notice */}
      {wordCount < 25 && !feedback && !errorMessage && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 text-xs text-slate-600 dark:text-slate-400">
          Write at least <span className="font-semibold text-slate-900 dark:text-slate-200">25 words</span> in the editor above to enable AI Examiner evaluation (recommended IELTS minimum: {minWords} words).
        </div>
      )}

      {/* Error Propagation Banner */}
      {errorMessage && (
        <div
          role="alert"
          data-testid="writing-ai-error"
          className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/30 p-4 flex items-start gap-3 text-xs text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">AI Examiner Evaluation Unavailable</p>
            <p className="leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Structured AI Examiner Report */}
      {feedback && (
        <div className="space-y-6" data-testid="writing-ai-report">
          {/* Top Overall Band + Summary + Dashboard Log Button */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Examiner Overall Band
                </span>
                <span
                  data-testid="writing-ai-overall-band"
                  className={`font-serif text-4xl font-semibold tabular-nums ${
                    feedback.overallBand >= targetBand
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-950 dark:text-white'
                  }`}
                >
                  {feedback.overallBand.toFixed(1)}
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  Evaluated on {feedback.wordCountAtEvaluation} words
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {feedback.examinerSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {justSavedMessage && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{justSavedMessage}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => onLogAiBand(feedback.overallBand)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Log AI Band to Dashboard</span>
              </button>
            </div>
          </div>

          {/* 4-Criterion Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WRITING_CRITERIA_META.map((meta) => {
              const key: WritingCriterionKey = meta.key;
              const detail = feedback.criteria[key];
              const label =
                taskId === 'task1' ? meta.task1Title : meta.task2Title;
              return (
                <div
                  key={key}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="font-serif text-sm font-semibold text-slate-950 dark:text-white">
                      {label}
                    </h4>
                    <span className="font-mono text-sm font-bold text-navy-900 dark:text-sky-300 tabular-nums">
                      Band {detail.band.toFixed(1)}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs leading-relaxed">
                    <p className="text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Strengths:
                      </span>{' '}
                      {detail.strengths}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        To Improve:
                      </span>{' '}
                      {detail.improvements}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sentence-Level Error Corrections */}
          {feedback.corrections.length > 0 && (
            <section aria-label="Targeted error corrections" className="space-y-3">
              <h4 className="font-serif text-base font-semibold text-slate-950 dark:text-white">
                Targeted Error Corrections ({feedback.corrections.length})
              </h4>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50 overflow-hidden">
                {feedback.corrections.map((item, idx) => (
                  <div key={idx} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Correction {idx + 1} · {item.category}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/50 p-3">
                        <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-1">
                          Original Excerpt
                        </p>
                        <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                          {item.original}
                        </p>
                      </div>
                      <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 p-3">
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                          Band 8.5+ Revision
                        </p>
                        <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                          {item.corrected}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Band 8.5+ Rewritten Model Answer */}
          <section
            aria-label="Band 8.5+ model answer"
            className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900/50"
          >
            <button
              type="button"
              onClick={() => setShowModelAnswer((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <BookOpenCheck
                  className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h4 className="font-serif text-base font-semibold text-slate-950 dark:text-white">
                    Band 8.5+ Model Answer
                  </h4>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {modelWordCount} words · Academic register reference
                  </p>
                </div>
              </div>
              {showModelAnswer ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              )}
            </button>

            {showModelAnswer && (
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {onAddVocabFromModelAnswer && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Highlight any academic term below to save it with its context sentence.
                    </span>
                    <button
                      type="button"
                      onClick={handleCaptureModelVocab}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Add to Vocab Bank</span>
                    </button>
                  </div>
                )}

                {vocabMessage && (
                  <p
                    role="status"
                    className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    {vocabMessage}
                  </p>
                )}
                {vocabHint && (
                  <p
                    role="status"
                    className="text-xs font-medium text-amber-800 dark:text-amber-300"
                  >
                    {vocabHint}
                  </p>
                )}

                <div
                  ref={modelAnswerRef}
                  className="space-y-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
                >
                  {feedback.modelAnswerBand85
                    .split(/\n\s*\n/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
