import { Check, CheckSquare, Square } from 'lucide-react';
import type {
  SpeakingCriterionKey,
  SpeakingRubricBands,
} from '../types/speaking';
import {
  SPEAKING_BAND_OPTIONS,
  SPEAKING_CRITERIA_META,
  SPEAKING_RUBRIC_CHECKLIST,
} from '../data/speakingPacks';
import { calculateSpeakingRubricBand } from '../utils/speakingAnalysis';

interface SpeakingRubricPanelProps {
  rubricBands: SpeakingRubricBands;
  checkedIds: string[];
  targetBand: number;
  justSavedMessage: string | null;
  onToggleCheck: (id: string) => void;
  onChangeCriterionBand: (key: SpeakingCriterionKey, band: number) => void;
  onSaveToDashboard: (overallBand: number) => void;
}

export function SpeakingRubricPanel({
  rubricBands,
  checkedIds,
  targetBand,
  justSavedMessage,
  onToggleCheck,
  onChangeCriterionBand,
  onSaveToDashboard,
}: SpeakingRubricPanelProps) {
  const overallBand = calculateSpeakingRubricBand(rubricBands);
  const completedCount = SPEAKING_RUBRIC_CHECKLIST.filter((i) =>
    checkedIds.includes(i.id),
  ).length;
  const meetsTarget = overallBand >= targetBand;

  return (
    <section
      aria-label="IELTS Speaking 4-criterion self-scoring rubric"
      data-testid="speaking-rubric-panel"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6"
    >
      {/* Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Self-Assessed IELTS Speaking Band Score
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span
              data-testid="speaking-rubric-overall-band"
              className={`font-serif text-4xl font-semibold tabular-nums ${
                meetsTarget
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-950 dark:text-white'
              }`}
            >
              {overallBand.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {completedCount}/{SPEAKING_RUBRIC_CHECKLIST.length} descriptors checked · Target{' '}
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
            onClick={() => onSaveToDashboard(overallBand)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Save Speaking Band to Dashboard</span>
          </button>
        </div>
      </div>

      {/* 4 Official Speaking Criteria */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {SPEAKING_CRITERIA_META.map((criterion) => {
          const items = SPEAKING_RUBRIC_CHECKLIST.filter(
            (i) => i.criterion === criterion.key,
          );
          const currentBand = rubricBands[criterion.key];
          const floorKey = String(Math.min(9, Math.max(5, Math.floor(currentBand))));
          const summary = criterion.descriptorSummary[floorKey] ?? '';

          return (
            <div
              key={criterion.key}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-serif text-base font-semibold text-slate-950 dark:text-white">
                    {criterion.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Band {floorKey}:
                    </span>{' '}
                    {summary}
                  </p>
                </div>

                <div className="shrink-0 flex flex-col items-end">
                  <label
                    htmlFor={`speaking-band-${criterion.key}`}
                    className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Band
                  </label>
                  <select
                    id={`speaking-band-${criterion.key}`}
                    value={currentBand}
                    onChange={(e) =>
                      onChangeCriterionBand(
                        criterion.key,
                        Number(e.target.value),
                      )
                    }
                    aria-label={`${criterion.title} band score`}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
                  >
                    {SPEAKING_BAND_OPTIONS.map((val) => (
                      <option key={val} value={val}>
                        {val.toFixed(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <ul className="space-y-2.5">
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
          );
        })}
      </div>
    </section>
  );
}
