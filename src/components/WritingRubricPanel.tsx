import { Check, CheckSquare, Square } from 'lucide-react';
import type {
  WritingCriterionBands,
  WritingCriterionKey,
  WritingTaskId,
} from '../types/writing';
import {
  RUBRIC_BAND_CHOICES,
  TASK1_RUBRIC_CHECKLIST,
  TASK2_RUBRIC_CHECKLIST,
  WRITING_CRITERIA_META,
} from '../data/writingTasks';
import { calculateWritingRubricBand } from '../utils/writingUtils';

interface WritingRubricPanelProps {
  taskId: WritingTaskId;
  checkedIds: string[];
  rubricBands: WritingCriterionBands;
  targetBand: number;
  justSavedMessage: string | null;
  onToggleCheck: (id: string) => void;
  onChangeCriterionBand: (key: WritingCriterionKey, band: number) => void;
  onLogSelfAssessment: (overallBand: number) => void;
}

export function WritingRubricPanel({
  taskId,
  checkedIds,
  rubricBands,
  targetBand,
  justSavedMessage,
  onToggleCheck,
  onChangeCriterionBand,
  onLogSelfAssessment,
}: WritingRubricPanelProps) {
  const checklist =
    taskId === 'task1' ? TASK1_RUBRIC_CHECKLIST : TASK2_RUBRIC_CHECKLIST;
  const selfAssessedBand = calculateWritingRubricBand(rubricBands);
  const completedChecks = checklist.filter((item) =>
    checkedIds.includes(item.id),
  ).length;
  const meetsTarget = selfAssessedBand >= targetBand;

  return (
    <div className="space-y-6" data-testid="writing-rubric-panel">
      {/* Summary Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Self-Assessed {taskId === 'task1' ? 'Task 1' : 'Task 2'} Band Score
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span
              data-testid="writing-rubric-overall-band"
              className={`font-serif text-4xl font-semibold tabular-nums ${
                meetsTarget
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-950 dark:text-white'
              }`}
            >
              {selfAssessedBand.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {completedChecks}/{checklist.length} descriptors verified · Target{' '}
              {targetBand.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {justSavedMessage && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{justSavedMessage}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => onLogSelfAssessment(selfAssessedBand)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Save Self-Assessment to Dashboard</span>
          </button>
        </div>
      </div>

      {/* 4 Official IELTS Criteria Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {WRITING_CRITERIA_META.map((criterion) => {
          const title =
            taskId === 'task1' ? criterion.task1Title : criterion.task2Title;
          const items = checklist.filter(
            (item) => item.criterion === criterion.key,
          );
          const currentBand = rubricBands[criterion.key];
          const bandFloorKey = String(Math.min(9, Math.max(5, Math.floor(currentBand))));
          const officialSummary = criterion.descriptorSummary[bandFloorKey] ?? '';

          return (
            <section
              key={criterion.key}
              aria-label={title}
              className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-serif text-base font-semibold text-slate-950 dark:text-white">
                      {title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Band {bandFloorKey} Descriptor:
                      </span>{' '}
                      {officialSummary}
                    </p>
                  </div>

                  <div className="shrink-0 flex flex-col items-end">
                    <label
                      htmlFor={`band-select-${taskId}-${criterion.key}`}
                      className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
                    >
                      Band
                    </label>
                    <select
                      id={`band-select-${taskId}-${criterion.key}`}
                      value={currentBand}
                      onChange={(e) =>
                        onChangeCriterionBand(
                          criterion.key,
                          Number(e.target.value),
                        )
                      }
                      aria-label={`${title} self-assessed band`}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
                    >
                      {RUBRIC_BAND_CHOICES.map((val) => (
                        <option key={val} value={val}>
                          {val.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Interactive Official Band Descriptor Checkpoints */}
                <ul className="mt-4 space-y-2.5">
                  {items.map((item) => {
                    const checked = checkedIds.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => onToggleCheck(item.id)}
                          className="w-full text-left flex items-start gap-2.5 group"
                        >
                          {checked ? (
                            <CheckSquare
                              className="w-4 h-4 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="w-4 h-4 mt-0.5 text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-xs leading-relaxed ${
                              checked
                                ? 'text-slate-900 dark:text-slate-100 font-medium'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {item.label}{' '}
                            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                              ({item.bandHint})
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
