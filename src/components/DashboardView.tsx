import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Download,
  Flame,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  NavSection,
  SkillId,
  SrsRating,
  StudyState,
  VocabItem,
} from '../types/ielts';
import {
  TARGET_BAND_OPTIONS,
  formatBand,
  getLocalDateIso,
  getRecentCalendarDays,
} from '../utils/ieltsScoring';
import { BandTrendChart } from './BandTrendChart';
import { WeaknessDiagnosticsChart } from './WeaknessDiagnosticsChart';
import { VocabularyBankSection } from './VocabularyBankSection';

interface DashboardViewProps {
  state: StudyState;
  overallBand: number | null;
  skillBands: Record<SkillId, number | null>;
  onChangeTargetBand: (band: number) => void;
  onCheckInToday: () => void;
  onNavigate: (section: NavSection) => void;
  onOpenLogModal: () => void;
  onDeleteAttempt: (id: string) => void;
  onAddWord: (item: Omit<VocabItem, 'id'>) => void;
  onToggleMastered: (id: string) => void;
  onReviewSrsWord: (id: string, rating: SrsRating) => void;
  onDeleteWord: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
}

const SKILL_META: Array<{
  id: SkillId;
  title: string;
  timing: string;
  detail: string;
}> = [
  {
    id: 'listening',
    title: 'Listening',
    timing: '30 min · 40 questions',
    detail: 'Parts 1–4 academic and social recordings',
  },
  {
    id: 'reading',
    title: 'Academic Reading',
    timing: '60 min · 3 passages',
    detail: 'Journal excerpts, inference, and matching tasks',
  },
  {
    id: 'writing',
    title: 'Academic Writing',
    timing: '60 min · 2 tasks',
    detail: 'Data report synthesis and discursive essay',
  },
  {
    id: 'speaking',
    title: 'Speaking Simulator',
    timing: '11–14 min · 3 parts',
    detail: 'Structured interview and 2-minute cue card',
  },
];

const ATTEMPT_TYPE_LABELS: Record<SkillId | 'full_mock', string> = {
  listening: 'Listening',
  reading: 'Academic Reading',
  writing: 'Academic Writing',
  speaking: 'Speaking',
  full_mock: 'Full Mock Exam',
};

export function DashboardView({
  state,
  overallBand,
  skillBands,
  onChangeTargetBand,
  onCheckInToday,
  onNavigate,
  onOpenLogModal,
  onDeleteAttempt,
  onAddWord,
  onToggleMastered,
  onReviewSrsWord,
  onDeleteWord,
  onExportBackup,
  onImportBackup,
}: DashboardViewProps) {
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const todayIso = getLocalDateIso();
  const studiedToday = state.lastStudyDate === todayIso;
  const recentDays = getRecentCalendarDays(todayIso, 7);
  const studyDateSet = new Set(state.studyDates);

  const gapToTarget =
    overallBand !== null
      ? Number((state.targetBand - overallBand).toFixed(1))
      : null;

  const targetMet = overallBand !== null && overallBand >= state.targetBand;

  const sortedHistory = [...state.testHistory].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  const handleTriggerExport = () => {
    onExportBackup();
    setBackupNotice({
      type: 'success',
      text: `Backup exported (${state.testHistory.length} assessments and ${state.vocabularyBank.length} vocabulary cards).`,
    });
  };

  const handleRestoreFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportBackup(content);
      setBackupNotice({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
    };
    reader.onerror = () => {
      setBackupNotice({
        type: 'error',
        text: 'Could not read the selected backup file.',
      });
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Primary Actions + JSON Backup/Restore */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Academic Study Overview
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Track your IELTS Academic band progression, weakness diagnostics, and SRS vocabulary retention.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleTriggerExport}
              data-testid="export-backup-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Backup Progress (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="restore-backup-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Restore Progress</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreFileChange}
              data-testid="restore-backup-input"
              aria-label="Restore progress from JSON backup file"
              className="hidden"
            />

            <button
              type="button"
              onClick={onOpenLogModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Log Practice Score</span>
            </button>
          </div>
        </div>

        {backupNotice && (
          <div
            role={backupNotice.type === 'error' ? 'alert' : 'status'}
            data-testid="backup-status-banner"
            className={`rounded-lg border px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium ${
              backupNotice.type === 'success'
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {backupNotice.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{backupNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setBackupNotice(null)}
              aria-label="Dismiss backup notice"
              className="p-0.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Primary Focal Row: Estimated Band Score + Target Selector + Study Streak */}
      <section
        aria-label="Key academic performance metrics"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Overall Estimated Band + Target Selector (7 cols) */}
        <div className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Overall Estimated Band Score
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span
                  data-testid="overall-band-value"
                  className="font-serif text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight text-navy-900 dark:text-white"
                >
                  {formatBand(overallBand)}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  / 9.0
                </span>
              </div>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
                {overallBand === null ? (
                  'Complete or log a practice test to calculate your official IELTS band.'
                ) : targetMet ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Target Band {state.targetBand.toFixed(1)} achieved
                  </span>
                ) : (
                  <span className="tabular-nums">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      {gapToTarget?.toFixed(1)} band
                    </strong>{' '}
                    remaining to reach Target Band {state.targetBand.toFixed(1)}
                  </span>
                )}
              </p>
            </div>

            <div className="sm:text-right shrink-0">
              <label
                htmlFor="target-band-select"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Target Band Score
              </label>
              <select
                id="target-band-select"
                value={state.targetBand}
                onChange={(e) => onChangeTargetBand(Number(e.target.value))}
                className="w-full sm:w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-semibold tabular-nums text-navy-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
              >
                {TARGET_BAND_OPTIONS.map((band) => (
                  <option key={band} value={band}>
                    Band {band.toFixed(1)}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Official 0.5 IELTS rounding
              </p>
            </div>
          </div>

          {/* Segmented visual band progress bar */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>Current proficiency progress</span>
              <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                {state.testHistory.length} completed{' '}
                {state.testHistory.length === 1 ? 'assessment' : 'assessments'}
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  targetMet
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : 'bg-navy-800 dark:bg-navy-400'
                }`}
                style={{
                  width: `${
                    overallBand !== null
                      ? Math.min(100, Math.max(4, (overallBand / 9) * 100))
                      : 0
                  }%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              <span>0.0</span>
              <span>4.5</span>
              <span>6.0</span>
              <span>7.5</span>
              <span>9.0</span>
            </div>
          </div>
        </div>

        {/* Study Streak Card (5 cols) */}
        <div className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Daily Study Streak
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span
                  data-testid="study-streak-value"
                  className="font-serif text-5xl font-semibold tabular-nums text-slate-950 dark:text-white"
                >
                  {state.studyStreak}
                </span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {state.studyStreak === 1 ? 'consecutive day' : 'consecutive days'}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-navy-800 dark:text-navy-300 shrink-0">
              <Flame className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          {/* 7-Day Activity Strip */}
          <div className="grid grid-cols-7 gap-1.5 pt-2">
            {recentDays.map((day) => {
              const active = studyDateSet.has(day.iso);
              const isToday = day.iso === todayIso;
              return (
                <div
                  key={day.iso}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {day.weekday}
                  </span>
                  <div
                    title={`${day.iso}: ${active ? 'Studied' : 'No session logged'}`}
                    className={`w-full aspect-square max-w-[36px] rounded-md flex items-center justify-center text-xs font-mono tabular-nums border transition-colors ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : isToday
                          ? 'bg-white dark:bg-slate-950 border-navy-400 dark:border-navy-500 text-slate-700 dark:text-slate-200'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {active ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      day.dayNum
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {studiedToday
                ? 'Today’s study check-in is recorded.'
                : 'Log a study session today to extend your streak.'}
            </span>
            <button
              type="button"
              onClick={onCheckInToday}
              disabled={studiedToday}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                studiedToday
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
                  : 'bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white'
              }`}
            >
              {studiedToday ? 'Studied Today' : 'Check In Today'}
            </button>
          </div>
        </div>
      </section>

      {/* Four Skill Modules Summary Row */}
      <section aria-labelledby="skills-overview-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4">
          <h2
            id="skills-overview-heading"
            className="font-serif text-xl font-semibold text-slate-900 dark:text-white"
          >
            Four Academic Skills
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select a module to inspect its exam structure or log practice results
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SKILL_META.map((skill) => {
            const score = skillBands[skill.id];
            const isAtTarget = score !== null && score >= state.targetBand;

            return (
              <div
                key={skill.id}
                className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {skill.title}
                    </h3>
                    <span
                      className={`font-mono text-xl font-semibold tabular-nums ${
                        isAtTarget
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-navy-900 dark:text-navy-300'
                      }`}
                    >
                      {formatBand(score)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {skill.timing}
                  </p>
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {skill.detail}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-medium ${
                      score === null
                        ? 'text-slate-400 dark:text-slate-500'
                        : isAtTarget
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400 tabular-nums'
                    }`}
                  >
                    {score === null
                      ? 'Not yet assessed'
                      : isAtTarget
                        ? 'On target'
                        : `${(state.targetBand - score).toFixed(1)} below target`}
                  </span>

                  <button
                    type="button"
                    onClick={() => onNavigate(skill.id)}
                    aria-label={`Open ${skill.title} module`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-navy-600 dark:text-navy-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Performance Analytics & Weakness Diagnostics (2-Column SVG Visualizations) */}
      <section
        aria-labelledby="history-heading"
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch"
      >
        {/* Left: 4-Skill Band Progression Over Time */}
        <div className="xl:col-span-6 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="history-heading"
                className="font-serif text-xl font-semibold text-slate-900 dark:text-white"
              >
                4-Skill Band Score Progression
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Track Listening, Reading, Writing, and Speaking trajectories against Target Band {state.targetBand.toFixed(1)}
              </p>
            </div>
            <div className="mt-4">
              <BandTrendChart
                history={state.testHistory}
                targetBand={state.targetBand}
              />
            </div>
          </div>

          {sortedHistory.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-3 text-left">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Highest Band</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                  {Math.max(...sortedHistory.map((h) => h.bandScore)).toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Recent Mean</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                  {(
                    sortedHistory.reduce((acc, h) => acc + h.bandScore, 0) /
                    sortedHistory.length
                  ).toFixed(1)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Logged</p>
                <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                  {sortedHistory.length}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Weakness Diagnostic Accuracy Breakdown */}
        <div className="xl:col-span-6 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
              Weakness Diagnostic Breakdown
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Question-type and IELTS rubric accuracy sorted weakest-first to prioritise targeted study
            </p>
          </div>

          <WeaknessDiagnosticsChart history={state.testHistory} />
        </div>
      </section>

      {/* Completed Tests & Score Log */}
      <section
        aria-label="Completed tests and score log"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">
              Completed Tests &amp; Score Log
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Chronological history stored automatically in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogModal}
            className="text-xs font-semibold text-navy-800 hover:text-navy-600 dark:text-navy-300 dark:hover:text-white whitespace-nowrap shrink-0 text-left sm:text-right"
          >
            + Record Result
          </button>
        </div>

        {sortedHistory.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No completed tests recorded yet.
            </p>
            <button
              type="button"
              onClick={onOpenLogModal}
              className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors"
            >
              Log First Practice Score
            </button>
          </div>
        ) : (
          <div className="mt-3 relative overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Assessment</th>
                  <th className="py-2.5 pr-4">Module</th>
                  <th className="py-2.5 pr-4 text-right">Band</th>
                  <th className="py-2.5 text-right" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {sortedHistory.map((attempt) => {
                  const met = attempt.bandScore >= state.targetBand;
                  return (
                    <tr
                      key={attempt.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {attempt.date}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {attempt.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {attempt.durationMinutes} min
                          {attempt.rawScore !== undefined &&
                            attempt.maxRawScore !== undefined &&
                            ` · ${attempt.rawScore}/${attempt.maxRawScore} correct`}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {ATTEMPT_TYPE_LABELS[attempt.type]}
                      </td>
                      <td className="py-3 pr-4 text-right whitespace-nowrap">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            met
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {attempt.bandScore.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteAttempt(attempt.id)}
                          aria-label={`Delete test record "${attempt.title}"`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Academic Vocabulary Bank & SRS Flashcard Deck */}
      <VocabularyBankSection
        items={state.vocabularyBank}
        onAddWord={onAddWord}
        onToggleMastered={onToggleMastered}
        onReviewSrsWord={onReviewSrsWord}
        onDeleteWord={onDeleteWord}
      />
    </div>
  );
}
