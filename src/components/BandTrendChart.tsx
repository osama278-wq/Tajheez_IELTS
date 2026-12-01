import { useState } from 'react';
import type { SkillId, TestAttempt } from '../types/ielts';
import { buildFourSkillProgression } from '../utils/learningAnalytics';

interface BandTrendChartProps {
  history: TestAttempt[];
  targetBand: number;
}

const SKILL_SERIES_STYLE: Record<
  SkillId,
  { label: string; stroke: string; fill: string; swatch: string }
> = {
  listening: {
    label: 'Listening',
    stroke: 'stroke-sky-600 dark:stroke-sky-400',
    fill: 'fill-sky-600 dark:fill-sky-400',
    swatch: 'bg-sky-600 dark:bg-sky-400',
  },
  reading: {
    label: 'Reading',
    stroke: 'stroke-navy-900 dark:stroke-indigo-300',
    fill: 'fill-navy-900 dark:fill-indigo-300',
    swatch: 'bg-navy-900 dark:bg-indigo-300',
  },
  writing: {
    label: 'Writing',
    stroke: 'stroke-amber-600 dark:stroke-amber-400',
    fill: 'fill-amber-600 dark:fill-amber-400',
    swatch: 'bg-amber-600 dark:bg-amber-400',
  },
  speaking: {
    label: 'Speaking',
    stroke: 'stroke-emerald-600 dark:stroke-emerald-400',
    fill: 'fill-emerald-600 dark:fill-emerald-400',
    swatch: 'bg-emerald-600 dark:bg-emerald-400',
  },
};

const SKILL_ORDER: SkillId[] = ['listening', 'reading', 'writing', 'speaking'];

export function BandTrendChart({ history, targetBand }: BandTrendChartProps) {
  const [selectedSkill, setSelectedSkill] = useState<'all' | SkillId>('all');
  const progression = buildFourSkillProgression(history);

  if (progression.dates.length === 0) {
    return (
      <div className="h-60 flex flex-col items-center justify-center text-center px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          No historical band scores yet
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Log your first practice test or complete a skill module to chart your 4-skill band trajectory.
        </p>
      </div>
    );
  }

  const width = 500;
  const height = 248;
  const padLeft = 38;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minBand = 4.0;
  const maxBand = 9.0;

  const yForBand = (band: number) => {
    const clamped = Math.min(maxBand, Math.max(minBand, band));
    const ratio = (clamped - minBand) / (maxBand - minBand);
    return padTop + plotH - ratio * plotH;
  };

  const xForIndex = (index: number) => {
    if (progression.dates.length === 1) {
      return padLeft + plotW / 2;
    }
    return padLeft + (index / (progression.dates.length - 1)) * plotW;
  };

  const yTicks = [4.0, 5.0, 6.0, 7.0, 8.0, 9.0];
  const targetY = yForBand(targetBand);
  const targetLabelY = targetBand >= 8.5 ? targetY + 14 : targetY - 6;

  const activeSkills: SkillId[] =
    selectedSkill === 'all' ? SKILL_ORDER : [selectedSkill];

  return (
    <div className="w-full space-y-3" data-testid="four-skill-trend-chart">
      {/* Interactive 4-Skill Filter & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter band progression chart by skill"
          className="flex flex-wrap items-center gap-1"
        >
          <button
            type="button"
            onClick={() => setSelectedSkill('all')}
            aria-pressed={selectedSkill === 'all'}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedSkill === 'all'
                ? 'bg-navy-900 text-white dark:bg-navy-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All 4 Skills
          </button>
          {SKILL_ORDER.map((skill) => {
            const meta = SKILL_SERIES_STYLE[skill];
            const active = selectedSkill === skill;
            return (
              <button
                key={skill}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${meta.swatch} inline-block`} />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Band score progression across Listening, Reading, Writing, and Speaking compared against Target Band ${targetBand.toFixed(1)}`}
        className="w-full h-auto max-h-64 select-none block"
      >
        {/* Horizontal gridlines */}
        {yTicks.map((tick) => {
          const y = yForBand(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Target Band dashed reference line */}
        <line
          x1={padLeft}
          x2={width - padRight}
          y1={targetY}
          y2={targetY}
          className="stroke-emerald-600 dark:stroke-emerald-400"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
        <text
          x={padLeft + 4}
          y={targetLabelY}
          textAnchor="start"
          className="fill-emerald-700 dark:fill-emerald-400 text-[10.5px] font-semibold"
        >
          Target {targetBand.toFixed(1)}
        </text>

        {/* X-Axis Dates */}
        {progression.dates.map((dateStr, idx) => {
          // Avoid crowded labels when > 6 dates
          if (
            progression.dates.length > 6 &&
            idx % 2 === 1 &&
            idx !== progression.dates.length - 1
          ) {
            return null;
          }
          return (
            <text
              key={dateStr}
              x={xForIndex(idx)}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10.5px] font-mono"
            >
              {dateStr.slice(5)}
            </text>
          );
        })}

        {/* Multi-Skill Polylines & Data Points */}
        {activeSkills.map((skill) => {
          const pts = progression.series[skill];
          if (pts.length === 0) return null;
          const style = SKILL_SERIES_STYLE[skill];

          const coords = pts.map((p) => ({
            x: xForIndex(p.dateIndex),
            y: yForBand(p.band),
            band: p.band,
            date: p.date,
          }));

          const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

          return (
            <g key={skill}>
              {coords.length > 1 && (
                <polyline
                  fill="none"
                  points={polyline}
                  className={style.stroke}
                  strokeWidth={selectedSkill === skill ? '2.8' : '2'}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              {coords.map((c, idx) => (
                <g key={`${skill}-${c.date}-${idx}`}>
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={selectedSkill === skill ? '4.5' : '3.8'}
                    className={`${style.fill} stroke-white dark:stroke-slate-900`}
                    strokeWidth="1.5"
                  >
                    <title>{`${style.label} (${c.date}): Band ${c.band.toFixed(1)}`}</title>
                  </circle>
                  {selectedSkill === skill && (
                    <text
                      x={c.x}
                      y={c.y - 9}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono font-semibold"
                    >
                      {c.band.toFixed(1)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
