import { useState } from 'react';
import { Pause, Play, RotateCcw, Check, ClipboardCheck } from 'lucide-react';
import type { MockTimerState, SkillId } from '../types/ielts';
import {
  FULL_MOCK_TOTAL_SECONDS,
  MOCK_SECTION_DURATIONS_MINUTES,
  formatCountdown,
} from '../utils/ieltsScoring';

interface MockTestViewProps {
  timer: MockTimerState;
  onStartPause: () => void;
  onResetTimer: () => void;
  onSelectMockSection: (section: SkillId) => void;
  onOpenFullMockLog: () => void;
}

const EXAM_STAGES: Array<{
  id: SkillId;
  order: string;
  label: string;
  duration: string;
  detail: string;
}> = [
  {
    id: 'listening',
    order: 'Stage 1',
    label: 'Listening',
    duration: '30 minutes',
    detail: '4 recordings · 40 questions · Single playback under exam conditions',
  },
  {
    id: 'reading',
    order: 'Stage 2',
    label: 'Academic Reading',
    duration: '60 minutes',
    detail: '3 scholarly passages · 40 questions · No extra transfer time',
  },
  {
    id: 'writing',
    order: 'Stage 3',
    label: 'Academic Writing',
    duration: '60 minutes',
    detail: 'Task 1 (20 min, 150+ words) + Task 2 (40 min, 250+ words)',
  },
  {
    id: 'speaking',
    order: 'Stage 4',
    label: 'Speaking',
    duration: '15 minutes',
    detail: 'Part 1 Interview · Part 2 Cue Card · Part 3 Discussion',
  },
];

const PROTOCOL_ITEMS = [
  'Quiet study environment with notifications muted for 2 hours 45 minutes',
  'Timer state automatically persists in local storage if you pause and return',
  'All four skill scores combine using official 0.5 IELTS overall band rounding',
];

export function MockTestView({
  timer,
  onStartPause,
  onResetTimer,
  onSelectMockSection,
  onOpenFullMockLog,
}: MockTestViewProps) {
  const [checkedItems, setCheckedItems] = useState<boolean[]>([
    true,
    true,
    false,
  ]);

  const elapsedSeconds = FULL_MOCK_TOTAL_SECONDS - timer.remainingSeconds;
  const progressPercent = Math.min(
    100,
    Math.max(0, (elapsedSeconds / FULL_MOCK_TOTAL_SECONDS) * 100),
  );

  const toggleProtocol = (index: number) => {
    setCheckedItems((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Full Mock Test Simulation
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Official 2 hours 45 minutes timed IELTS Academic examination runner across all four papers.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullMockLog}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Record Full Mock Score</span>
        </button>
      </div>

      {/* Central Exam Clock Panel */}
      <section
        aria-label="Full mock examination countdown clock"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Remaining Examination Time · Total 2h 45m
            </p>
            <div
              data-testid="mock-timer-display"
              className="mt-2 font-mono text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight text-navy-900 dark:text-white"
            >
              {formatCountdown(timer.remainingSeconds)}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Active Paper:{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {EXAM_STAGES.find((s) => s.id === timer.activeSection)?.label} (
                {MOCK_SECTION_DURATIONS_MINUTES[timer.activeSection]} min)
              </span>{' '}
              · Status:{' '}
              <span
                className={
                  timer.isRunning
                    ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                    : 'font-medium text-slate-600 dark:text-slate-300'
                }
              >
                {timer.remainingSeconds === 0
                  ? 'Time Complete'
                  : timer.isRunning
                    ? 'Running'
                    : 'Paused'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartPause}
              disabled={timer.remainingSeconds === 0}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {timer.isRunning ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Pause Exam Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {elapsedSeconds > 0 ? 'Resume Exam Timer' : 'Start Exam Timer'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetTimer}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset 2h 45m</span>
            </button>
          </div>
        </div>

        {/* Linear Exam Timeline Bar */}
        <div className="space-y-2 pt-2">
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-navy-800 dark:bg-navy-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
            <span>00:00 Listening</span>
            <span className="hidden sm:inline">00:30 Reading</span>
            <span className="hidden sm:inline">01:30 Writing</span>
            <span className="hidden sm:inline">02:30 Speaking</span>
            <span>02:45 Finish</span>
          </div>
        </div>
      </section>

      {/* Exam Stage Selector + Readiness Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Mock exam paper sequence"
          className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
        >
          <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
            Examination Paper Sequence
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Switch active paper stage as you progress through the full timed simulation
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXAM_STAGES.map((stage) => {
              const isSelected = timer.activeSection === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectMockSection(stage.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-navy-800 dark:border-navy-400 bg-navy-50/60 dark:bg-navy-950/60'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {stage.order} · {stage.duration}
                    </span>
                    {isSelected && (
                      <span className="text-xs font-semibold text-navy-900 dark:text-navy-300">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
                    {stage.label}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {stage.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
            Exam Readiness Checklist
          </h2>
          <div className="space-y-3">
            {PROTOCOL_ITEMS.map((text, idx) => {
              const checked = checkedItems[idx];
              return (
                <label
                  key={text}
                  className="flex items-start gap-3 cursor-pointer text-sm text-slate-700 dark:text-slate-300"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={text}
                    onClick={() => toggleProtocol(idx)}
                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                  </button>
                  <span className="text-xs leading-relaxed">{text}</span>
                </label>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
