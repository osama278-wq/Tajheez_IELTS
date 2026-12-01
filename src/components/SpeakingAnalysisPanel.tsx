import { AlertTriangle, BookOpen, Gauge } from 'lucide-react';
import type { SpeakingAnalysisResult } from '../types/speaking';

interface SpeakingAnalysisPanelProps {
  analysis: SpeakingAnalysisResult;
  partLabel: string;
}

export function SpeakingAnalysisPanel({
  analysis,
  partLabel,
}: SpeakingAnalysisPanelProps) {
  const paceColorClass =
    analysis.paceStatus === 'optimal'
      ? 'text-emerald-700 dark:text-emerald-400'
      : analysis.paceStatus === 'idle'
        ? 'text-slate-900 dark:text-white'
        : 'text-amber-700 dark:text-amber-400';

  const fillerColorClass =
    analysis.wordCount === 0
      ? 'text-slate-900 dark:text-white'
      : analysis.fillerRatePercent <= 3
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-amber-700 dark:text-amber-400';

  return (
    <section
      aria-label="Automated speaking self-analysis metrics"
      data-testid="speaking-analysis-panel"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
            Automated Speech Self-Analysis · {partLabel}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Real-time fluency pace, filler-word tracking, and C1/C2 academic lexis detection.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {analysis.wordCount} total words
        </span>
      </div>

      {/* 3 Primary Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Speaking Rate (WPM) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px]">
              Speaking Rate
            </span>
            <Gauge className="w-4 h-4 text-navy-800 dark:text-sky-400 shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              data-testid="speaking-wpm-value"
              className={`font-serif text-3xl font-semibold tabular-nums ${paceColorClass}`}
            >
              {analysis.wpm > 0 ? analysis.wpm : '—'}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              WPM
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {analysis.paceLabel}
          </p>
        </div>

        {/* Metric 2: Filler Word Detector */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px]">
              Filler Words
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              data-testid="speaking-filler-count"
              className={`font-serif text-3xl font-semibold tabular-nums ${fillerColorClass}`}
            >
              {analysis.fillerCount}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              ({analysis.fillerRatePercent.toFixed(1)}%)
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {analysis.fillerBreakdown.length > 0
              ? analysis.fillerBreakdown
                  .slice(0, 4)
                  .map((f) => `“${f.phrase}” ×${f.count}`)
                  .join(' · ')
              : 'Tracks “um”, “uh”, “like”, “you know”'}
          </p>
        </div>

        {/* Metric 3: Academic Vocabulary (C1/C2) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium uppercase tracking-wider text-[11px]">
              C1 / C2 Academic Lexis
            </span>
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span
              data-testid="speaking-academic-count"
              className={`font-serif text-3xl font-semibold tabular-nums ${
                analysis.uniqueAcademicCount > 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {analysis.uniqueAcademicCount}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              unique terms
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {analysis.academicWords.length > 0
              ? analysis.academicWords
                  .slice(0, 4)
                  .map((w) => `${w.word} (${w.level})`)
                  .join(', ')
              : 'Flags C1/C2 formal & academic vocabulary'}
          </p>
        </div>
      </div>

      {/* Annotated Transcript Highlighting Fillers & C1/C2 Vocabulary */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Annotated Transcript Highlight
          </h4>
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-400 dark:border-emerald-700 inline-block" />
              <span>C1/C2 Academic Vocabulary</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-100 dark:bg-amber-900/50 border border-amber-400 dark:border-amber-700 inline-block" />
              <span>Filler / Hesitation</span>
            </span>
          </div>
        </div>

        <div
          data-testid="speaking-annotated-transcript"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 p-4 text-sm leading-7 text-slate-800 dark:text-slate-200 min-h-[88px]"
        >
          {analysis.annotatedTokens.length === 0 ? (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Record or enter a spoken response above to view highlighted C1/C2 academic vocabulary and detected filler words.
            </span>
          ) : (
            analysis.annotatedTokens.map((token, idx) => {
              if (token.kind === 'academic') {
                return (
                  <mark
                    key={idx}
                    className="rounded px-1 py-0.5 bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-950 dark:text-emerald-200 font-medium"
                    title={`Academic vocabulary (${token.level})`}
                  >
                    {token.text}
                    <sup className="ml-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {token.level}
                    </sup>
                  </mark>
                );
              }
              if (token.kind === 'filler') {
                return (
                  <mark
                    key={idx}
                    className="rounded px-1 py-0.5 bg-amber-100/90 dark:bg-amber-900/45 text-amber-950 dark:text-amber-200 underline decoration-amber-500/70 decoration-dotted underline-offset-2"
                    title="Detected filler word"
                  >
                    {token.text}
                  </mark>
                );
              }
              return <span key={idx}>{token.text}</span>;
            })
          )}
        </div>
      </div>
    </section>
  );
}
