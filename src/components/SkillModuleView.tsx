import { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2 } from 'lucide-react';
import type { NavSection, SkillId, TestAttempt } from '../types/ielts';
import { MODULE_BLUEPRINTS } from '../data/moduleBlueprints';
import {
  calculateCriteriaBand,
  formatBand,
  getLocalDateIso,
  rawAcademicReadingToBand,
  rawListeningToBand,
} from '../utils/ieltsScoring';

interface SkillModuleViewProps {
  skillId: SkillId;
  latestBand: number | null;
  targetBand: number;
  skillHistory: TestAttempt[];
  onNavigate: (section: NavSection) => void;
  onLogSkillAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
}

export function SkillModuleView({
  skillId,
  latestBand,
  targetBand,
  skillHistory,
  onNavigate,
  onLogSkillAttempt,
}: SkillModuleViewProps) {
  const blueprint = MODULE_BLUEPRINTS[skillId];

  // Raw score calculator state (for Listening & Academic Reading)
  const [rawCorrect, setRawCorrect] = useState<number>(32);

  // 4-criterion rubric estimator state (for Academic Writing & Speaking)
  const [criteriaScores, setCriteriaScores] = useState<
    [number, number, number, number]
  >([7.0, 7.0, 7.0, 6.5]);

  const [sessionTitle, setSessionTitle] = useState<string>('');
  const [loggedFeedback, setLoggedFeedback] = useState<string | null>(null);

  const computedBand =
    blueprint.scoringMode === 'raw40'
      ? skillId === 'listening'
        ? rawListeningToBand(rawCorrect)
        : rawAcademicReadingToBand(rawCorrect)
      : calculateCriteriaBand(criteriaScores);

  const handleSaveEstimatedPractice = () => {
    const defaultTitle = `${blueprint.shortName} Practice Set #${skillHistory.length + 1}`;
    const title = sessionTitle.trim() || defaultTitle;
    const defaultDuration =
      skillId === 'listening' ? 30 : skillId === 'speaking' ? 14 : 60;

    onLogSkillAttempt({
      date: getLocalDateIso(),
      title,
      type: skillId,
      bandScore: computedBand,
      rawScore: blueprint.scoringMode === 'raw40' ? rawCorrect : undefined,
      maxRawScore: blueprint.scoringMode === 'raw40' ? 40 : undefined,
      durationMinutes: defaultDuration,
    });

    setSessionTitle('');
    setLoggedFeedback(
      `Saved "${title}" (Band ${computedBand.toFixed(1)}) to your dashboard history.`,
    );
  };

  return (
    <div className="space-y-8">
      {/* Header & Module Status */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </button>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {blueprint.name}
          </h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {blueprint.durationLabel} · {blueprint.formatSummary} · Foundational Module View
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            {blueprint.overview}
          </p>
        </div>

        <div className="flex items-baseline gap-6 shrink-0">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Current Band</p>
            <p className="font-serif text-3xl font-semibold tabular-nums text-navy-900 dark:text-white">
              {formatBand(latestBand)}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Target Band</p>
            <p className="font-serif text-3xl font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {targetBand.toFixed(1)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace: Exam Blueprint + Official Score Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Exam Structure & Iterative Module Scope */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
              Official Examination Structure
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              IELTS Academic format blueprint for this practice module
            </p>

            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              {blueprint.sections.map((section) => (
                <div key={section.code} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {section.code}. {section.title}
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {section.timing}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {section.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
              Interactive Practice Workspace Roadmap
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Foundational placeholder ready for iterative module expansion
            </p>

            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {blueprint.upcomingMilestones.map((item, idx) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 pt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: Working Official Band Calculator & Practice Logger */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
              {blueprint.scoringMode === 'raw40'
                ? 'Official Band Converter'
                : 'Four-Criterion Band Estimator'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {blueprint.scoringMode === 'raw40'
                ? 'Convert a raw practice score out of 40 into an official IELTS band and log it.'
                : 'Score your self-study attempt across the 4 official IELTS rubric dimensions.'}
            </p>
          </div>

          {blueprint.scoringMode === 'raw40' ? (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor={`${skillId}-raw-slider`}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Correct Answers
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                  {rawCorrect} / 40
                </span>
              </div>
              <input
                id={`${skillId}-raw-slider`}
                type="range"
                min={0}
                max={40}
                step={1}
                value={rawCorrect}
                onChange={(e) => {
                  setRawCorrect(Number(e.target.value));
                  if (loggedFeedback) setLoggedFeedback(null);
                }}
                className="w-full accent-navy-900 dark:accent-navy-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                <span>0</span>
                <span>10</span>
                <span>20</span>
                <span>30</span>
                <span>40</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {blueprint.criteriaLabels?.map((label, idx) => (
                <div key={label} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`${skillId}-criterion-${idx}`}
                      className="text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {label}
                    </label>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                      Band {criteriaScores[idx].toFixed(1)}
                    </span>
                  </div>
                  <input
                    id={`${skillId}-criterion-${idx}`}
                    type="range"
                    min={4}
                    max={9}
                    step={0.5}
                    value={criteriaScores[idx]}
                    onChange={(e) => {
                      const next = [...criteriaScores] as [
                        number,
                        number,
                        number,
                        number,
                      ];
                      next[idx] = Number(e.target.value);
                      setCriteriaScores(next);
                      if (loggedFeedback) setLoggedFeedback(null);
                    }}
                    className="w-full accent-navy-900 dark:accent-navy-400 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Computed Band Display */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Calculated Band Score
            </span>
            <span
              className={`font-serif text-3xl font-semibold tabular-nums ${
                computedBand >= targetBand
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-navy-900 dark:text-white'
              }`}
            >
              {computedBand.toFixed(1)}
            </span>
          </div>

          <div className="space-y-2.5">
            <label
              htmlFor={`${skillId}-session-label`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Practice Label (Optional)
            </label>
            <input
              id={`${skillId}-session-label`}
              type="text"
              placeholder={`${blueprint.shortName} Practice Set #${skillHistory.length + 1}`}
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveEstimatedPractice}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Record {blueprint.shortName} Result</span>
          </button>

          {loggedFeedback && (
            <p
              role="status"
              className="flex items-start gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{loggedFeedback}</span>
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
