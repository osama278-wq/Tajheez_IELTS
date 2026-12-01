import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { SkillId, TestAttempt } from '../types/ielts';
import { computeWeaknessDiagnostics } from '../utils/learningAnalytics';

interface WeaknessDiagnosticsChartProps {
  history: TestAttempt[];
}

const SKILL_SHORT: Record<SkillId, string> = {
  listening: 'Listening',
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
};

export function WeaknessDiagnosticsChart({
  history,
}: WeaknessDiagnosticsChartProps) {
  const diagnostics = computeWeaknessDiagnostics(history).slice(0, 8);

  if (diagnostics.length === 0) {
    return (
      <div className="h-60 flex flex-col items-center justify-center text-center px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          No question-type diagnostics recorded yet
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Complete a Reading, Listening, Writing, or Speaking assessment to diagnose specific weaknesses.
        </p>
      </div>
    );
  }

  const weakest = diagnostics[0];
  const strongest = diagnostics[diagnostics.length - 1];

  const rowHeight = 36;
  const padTop = 10;
  const padBottom = 26;
  const padLeft = 196;
  const padRight = 46;
  const width = 548;
  const height = padTop + diagnostics.length * rowHeight + padBottom;
  const plotW = width - padLeft - padRight;

  return (
    <div className="space-y-4" data-testid="weakness-diagnostics-panel">
      {/* Primary Focus & Strongest Callout Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 flex items-start gap-2.5">
          <AlertTriangle
            className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Primary Focus Area
            </p>
            <p
              data-testid="weakness-primary-focus"
              className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {weakest.category}{' '}
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
                ({weakest.averageAccuracy}%)
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 px-3.5 py-2.5 flex items-start gap-2.5">
          <CheckCircle2
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Strongest Category
            </p>
            <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 truncate">
              {strongest.category}{' '}
              <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                ({strongest.averageAccuracy}%)
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal SVG Diagnostic Accuracy Bar Chart */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Question-type accuracy breakdown across ${diagnostics.length} IELTS categories`}
        className="w-full h-auto select-none block"
      >
        {/* Vertical reference gridlines (0%, 50%, 70% threshold, 100%) */}
        {[0, 50, 70, 100].map((tick) => {
          const x = padLeft + (tick / 100) * plotW;
          return (
            <g key={tick}>
              <line
                x1={x}
                x2={x}
                y1={padTop}
                y2={height - padBottom}
                className={
                  tick === 70
                    ? 'stroke-amber-400/70 dark:stroke-amber-600/60'
                    : 'stroke-slate-200 dark:stroke-slate-800'
                }
                strokeWidth={1}
                strokeDasharray={tick === 70 ? '3 3' : undefined}
              />
              <text
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Category Bars */}
        {diagnostics.map((item, idx) => {
          const y = padTop + idx * rowHeight;
          const barW = Math.max(4, (item.averageAccuracy / 100) * plotW);
          const barFill =
            item.status === 'focus'
              ? 'fill-amber-500 dark:fill-amber-400'
              : item.status === 'developing'
                ? 'fill-navy-800 dark:fill-sky-400'
                : 'fill-emerald-600 dark:fill-emerald-400';

          const displayLabel =
            item.category.length > 30
              ? `${item.category.slice(0, 29)}…`
              : item.category;

          return (
            <g key={item.category}>
              <text
                x={padLeft - 10}
                y={y + 15}
                textAnchor="end"
                className="fill-slate-800 dark:fill-slate-200 text-[11px] font-medium"
              >
                {displayLabel}
              </text>
              <text
                x={padLeft - 10}
                y={y + 27}
                textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500 text-[9.5px]"
              >
                {SKILL_SHORT[item.skill]}
              </text>

              {/* Background track */}
              <rect
                x={padLeft}
                y={y + 8}
                width={plotW}
                height={14}
                rx={3}
                className="fill-slate-100 dark:fill-slate-800/90"
              />

              {/* Accuracy bar */}
              <rect
                x={padLeft}
                y={y + 8}
                width={barW}
                height={14}
                rx={3}
                className={barFill}
              />

              {/* Percentage label */}
              <text
                x={width - 6}
                y={y + 19}
                textAnchor="end"
                className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono font-semibold"
              >
                {item.averageAccuracy}%
              </text>
            </g>
          );
        })}
      </svg>

      {/* Semantic Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 dark:bg-amber-400 inline-block" />
          <span>Focus (&lt; 70%)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-navy-800 dark:bg-sky-400 inline-block" />
          <span>Developing (70–81%)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400 inline-block" />
          <span>Strong (82%+)</span>
        </span>
      </div>
    </div>
  );
}
