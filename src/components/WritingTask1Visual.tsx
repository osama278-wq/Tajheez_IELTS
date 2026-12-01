import type { Task1VisualType } from '../types/writing';
import {
  CARBON_CAPTURE_STAGES,
  RENEWABLE_CHART_DATA,
} from '../data/writingTasks';

interface WritingTask1VisualProps {
  visualType: Task1VisualType;
}

export function WritingTask1Visual({ visualType }: WritingTask1VisualProps) {
  if (visualType === 'carbon_process') {
    return <CarbonProcessDiagramSvg />;
  }
  return <RenewableBarChartSvg />;
}

function RenewableBarChartSvg() {
  const width = 560;
  const height = 310;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 28;
  const padBottom = 56;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = 100;
  const yTicks = [0, 20, 40, 60, 80, 100];

  const groupWidth = plotW / RENEWABLE_CHART_DATA.length;
  const barWidth = 22;
  const barGap = 5;

  const yPos = (value: number) => padTop + plotH - (value / maxVal) * plotH;
  const barHeight = (value: number) => (value / maxVal) * plotH;

  return (
    <figure className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <figcaption className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Figure 1 · Renewable Electricity Share (%)
        </figcaption>
        <div
          className="flex items-center gap-3.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
          aria-label="Chart legend"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-500 inline-block" />
            <span>2010</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-navy-700 dark:bg-sky-500 inline-block" />
            <span>2017</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400 inline-block" />
            <span>2024</span>
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-labelledby="renewable-chart-title renewable-chart-desc"
      >
        <title id="renewable-chart-title">
          Share of Electricity Generated from Renewable Sources (2010, 2017, 2024)
        </title>
        <desc id="renewable-chart-desc">
          Grouped bar chart comparing Denmark (32%, 65%, 84%), Germany (17%, 34%, 58%), Spain (33%, 39%, 56%), and the United Kingdom (7%, 29%, 49%).
        </desc>

        {/* Horizontal grid lines & Y-axis labels */}
        {yTicks.map((tick) => {
          const y = yPos(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                className={
                  tick === 0
                    ? 'stroke-slate-300 dark:stroke-slate-700'
                    : 'stroke-slate-200 dark:stroke-slate-800'
                }
                strokeWidth={tick === 0 ? 1.25 : 1}
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Grouped bars per country */}
        {RENEWABLE_CHART_DATA.map((row, idx) => {
          const groupCenter = padLeft + idx * groupWidth + groupWidth / 2;
          const totalBarsW = barWidth * 3 + barGap * 2;
          const startX = groupCenter - totalBarsW / 2;

          const series = [
            {
              year: '2010',
              val: row.y2010,
              fillClass: 'fill-slate-400 dark:fill-slate-500',
            },
            {
              year: '2017',
              val: row.y2017,
              fillClass: 'fill-navy-800 dark:fill-sky-500',
            },
            {
              year: '2024',
              val: row.y2024,
              fillClass: 'fill-emerald-600 dark:fill-emerald-400',
            },
          ];

          return (
            <g key={row.country}>
              {series.map((bar, bIdx) => {
                const bx = startX + bIdx * (barWidth + barGap);
                const by = yPos(bar.val);
                const bh = barHeight(bar.val);
                return (
                  <g key={bar.year}>
                    <rect
                      x={bx}
                      y={by}
                      width={barWidth}
                      height={bh}
                      rx={2}
                      className={bar.fillClass}
                    />
                    <text
                      x={bx + barWidth / 2}
                      y={by - 5}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono font-medium"
                    >
                      {bar.val}
                    </text>
                  </g>
                );
              })}

              <text
                x={groupCenter}
                y={height - padBottom + 20}
                textAnchor="middle"
                className="fill-slate-700 dark:fill-slate-200 text-[12px] font-medium"
              >
                {row.country}
              </text>
            </g>
          );
        })}

        {/* Axis caption */}
        <text
          x={width / 2}
          y={height - 10}
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
        >
          Source: European Energy Transition Statistical Compendium (2010–2024)
        </text>
      </svg>
    </figure>
  );
}

function CarbonProcessDiagramSvg() {
  const width = 560;
  const height = 430;

  return (
    <figure className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
      <figcaption className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
        Figure 1 · Direct Air Carbon Capture & Mineralization Process
      </figcaption>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-labelledby="carbon-process-title carbon-process-desc"
      >
        <title id="carbon-process-title">
          Direct Air Carbon Capture and Subsurface Mineralization Process
        </title>
        <desc id="carbon-process-desc">
          Five-stage industrial process diagram: 1 Ambient Air Intake, 2 Sorbent Binding, 3 Thermal Desorption at 100 degrees Celsius, 4 Dissolution and Injection at 800 to 1000 meters depth, and 5 Carbonate Mineralization turning CO2 into solid rock in under 2 years.
        </desc>

        <defs>
          <marker
            id="process-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path
              d="M 0 1 L 10 5 L 0 9 z"
              className="fill-slate-400 dark:fill-slate-500"
            />
          </marker>
        </defs>

        {CARBON_CAPTURE_STAGES.map((stage, idx) => {
          const y = 14 + idx * 82;
          const isFinal = idx === CARBON_CAPTURE_STAGES.length - 1;
          return (
            <g key={stage.step}>
              {/* Stage card */}
              <rect
                x={16}
                y={y}
                width={width - 32}
                height={62}
                rx={8}
                className={
                  isFinal
                    ? 'fill-emerald-50/80 dark:fill-emerald-950/35 stroke-emerald-400/80 dark:stroke-emerald-700'
                    : 'fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700'
                }
                strokeWidth={1.25}
              />

              {/* Step circle */}
              <circle
                cx={46}
                cy={y + 31}
                r={15}
                className={
                  isFinal
                    ? 'fill-emerald-600 dark:fill-emerald-500'
                    : 'fill-navy-900 dark:fill-sky-600'
                }
              />
              <text
                x={46}
                y={y + 35}
                textAnchor="middle"
                className="fill-white text-[12px] font-mono font-bold"
              >
                {stage.step}
              </text>

              {/* Title and description */}
              <text
                x={74}
                y={y + 25}
                className="fill-slate-900 dark:fill-slate-100 text-[13px] font-semibold"
              >
                {stage.title}
              </text>
              <text
                x={74}
                y={y + 44}
                className="fill-slate-600 dark:fill-slate-400 text-[11px]"
              >
                {stage.detail}
              </text>

              {/* Right-aligned metric */}
              <text
                x={width - 30}
                y={y + 25}
                textAnchor="end"
                className={
                  isFinal
                    ? 'fill-emerald-700 dark:fill-emerald-400 text-[11px] font-mono font-semibold'
                    : 'fill-navy-800 dark:fill-sky-300 text-[11px] font-mono font-semibold'
                }
              >
                {stage.metric}
              </text>

              {/* Connecting downward arrow */}
              {!isFinal && (
                <line
                  x1={46}
                  y1={y + 62}
                  x2={46}
                  y2={y + 79}
                  className="stroke-slate-400 dark:stroke-slate-500"
                  strokeWidth={1.5}
                  markerEnd="url(#process-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
