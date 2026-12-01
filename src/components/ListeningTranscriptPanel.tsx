import { Volume2 } from 'lucide-react';
import type {
  ListeningGradingSummary,
  ListeningSection,
} from '../types/listening';

interface ListeningTranscriptPanelProps {
  section: ListeningSection;
  activeLineIndex: number;
  focusedLineId: string | null;
  submitted: boolean;
  grading: ListeningGradingSummary | null;
  lineRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  onPlaySingleLine: (lineIndex: number) => void;
}

export function ListeningTranscriptPanel({
  section,
  activeLineIndex,
  focusedLineId,
  submitted,
  grading,
  lineRefs,
  onPlaySingleLine,
}: ListeningTranscriptPanelProps) {
  const speakerMap = new Map(section.speakers.map((sp) => [sp.id, sp]));

  return (
    <section
      aria-label={`${section.partLabel} interactive transcript`}
      className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col lg:max-h-[760px] overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
          Interactive Audio Transcript
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {submitted
            ? 'Synced with your graded answers — click Play on any line to rehear the evidence.'
            : 'Practice Mode transcript — click Play on any line to jump directly to that utterance.'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-slate-100 dark:divide-slate-800/80">
        {section.transcript.map((line, index) => {
          const speaker = speakerMap.get(line.speakerId);
          const isSpeakingNow = activeLineIndex === index;
          const isFocused = focusedLineId === line.id;

          const relatedResults =
            submitted && grading && line.questionRefs
              ? line.questionRefs
                  .map((num) =>
                    Object.values(grading.resultsById).find(
                      (r) => r.number === num,
                    ),
                  )
                  .filter(Boolean)
              : [];

          return (
            <div
              key={line.id}
              ref={(el) => {
                lineRefs.current[line.id] = el;
              }}
              data-transcript-line-id={line.id}
              className={`py-3.5 first:pt-1 last:pb-1 rounded-lg px-3 -mx-3 transition-colors ${
                isFocused
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/40 ring-1 ring-emerald-400/70 dark:ring-emerald-600/70'
                  : isSpeakingNow
                    ? 'bg-navy-50/80 dark:bg-navy-950/60'
                    : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-semibold text-navy-900 dark:text-navy-300">
                    {speaker?.name ?? line.speakerId}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">
                    {speaker?.role}
                  </span>
                  {submitted &&
                    relatedResults.map((res) =>
                      res ? (
                        <span
                          key={res.questionId}
                          className={`font-mono text-[11px] font-semibold ${
                            res.isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          · Q{res.number}{' '}
                          {res.isCorrect ? 'Correct' : 'Missed'}
                        </span>
                      ) : null,
                    )}
                  {!submitted && line.questionRefs && line.questionRefs.length > 0 && (
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                      · Key info
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onPlaySingleLine(index)}
                  aria-label={`Play line ${index + 1} spoken by ${speaker?.name ?? line.speakerId}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 hover:text-navy-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Play</span>
                </button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {line.text}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
