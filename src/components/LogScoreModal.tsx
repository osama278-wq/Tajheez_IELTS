import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { SkillId, TestAttempt } from '../types/ielts';
import {
  getLocalDateIso,
  roundIeltsBand,
} from '../utils/ieltsScoring';

interface LogScoreModalProps {
  isOpen: boolean;
  defaultType?: SkillId | 'full_mock';
  onClose: () => void;
  onSaveAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
}

const BAND_CHOICES = [
  4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0,
];

export function LogScoreModal({
  isOpen,
  defaultType = 'reading',
  onClose,
  onSaveAttempt,
}: LogScoreModalProps) {
  const [type, setType] = useState<SkillId | 'full_mock'>(defaultType);
  const [title, setTitle] = useState('');
  const [bandScore, setBandScore] = useState<number>(7.0);
  const [durationMinutes, setDurationMinutes] = useState<string>('60');
  const [listeningBand, setListeningBand] = useState<number>(7.0);
  const [readingBand, setReadingBand] = useState<number>(7.0);
  const [writingBand, setWritingBand] = useState<number>(6.5);
  const [speakingBand, setSpeakingBand] = useState<number>(7.0);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a descriptive test title before saving.');
      return;
    }

    const parsedDuration = Number(durationMinutes);
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0 || parsedDuration > 300) {
      setError('Duration must be between 1 and 300 minutes.');
      return;
    }

    if (type === 'full_mock') {
      const overall = roundIeltsBand(
        (listeningBand + readingBand + writingBand + speakingBand) / 4,
      );
      onSaveAttempt({
        date: getLocalDateIso(),
        title: trimmedTitle,
        type: 'full_mock',
        bandScore: overall,
        durationMinutes: Math.round(parsedDuration),
        skillBreakdown: {
          listening: listeningBand,
          reading: readingBand,
          writing: writingBand,
          speaking: speakingBand,
        },
      });
    } else {
      onSaveAttempt({
        date: getLocalDateIso(),
        title: trimmedTitle,
        type,
        bandScore,
        durationMinutes: Math.round(parsedDuration),
      });
    }

    setTitle('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-score-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="log-score-title"
            className="font-serif text-xl font-semibold text-slate-900 dark:text-white"
          >
            Log Practice or Mock Score
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close score logger"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2"
            >
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="attempt-type"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Assessment Type
            </label>
            <select
              id="attempt-type"
              value={type}
              onChange={(e) => {
                const nextType = e.target.value as SkillId | 'full_mock';
                setType(nextType);
                if (nextType === 'full_mock') setDurationMinutes('165');
                else if (nextType === 'listening') setDurationMinutes('30');
                else if (nextType === 'speaking') setDurationMinutes('14');
                else setDurationMinutes('60');
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
            >
              <option value="listening">Listening Practice</option>
              <option value="reading">Academic Reading Practice</option>
              <option value="writing">Academic Writing Practice</option>
              <option value="speaking">Speaking Simulator</option>
              <option value="full_mock">Full Academic Mock Exam</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="attempt-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Session Title
            </label>
            <input
              id="attempt-title"
              type="text"
              placeholder="e.g., Cambridge Practice Test 18 — Reading"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
            />
          </div>

          {type === 'full_mock' ? (
            <div className="grid grid-cols-2 gap-3 pt-1">
              {(
                [
                  ['Listening Band', listeningBand, setListeningBand],
                  ['Reading Band', readingBand, setReadingBand],
                  ['Writing Band', writingBand, setWritingBand],
                  ['Speaking Band', speakingBand, setSpeakingBand],
                ] as const
              ).map(([label, val, setter]) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {label}
                  </label>
                  <select
                    value={val}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  >
                    {BAND_CHOICES.map((b) => (
                      <option key={b} value={b}>
                        {b.toFixed(1)}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="attempt-band"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Band Score
                </label>
                <select
                  id="attempt-band"
                  value={bandScore}
                  onChange={(e) => setBandScore(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                >
                  {BAND_CHOICES.map((b) => (
                    <option key={b} value={b}>
                      {b.toFixed(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="attempt-duration"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Duration (minutes)
                </label>
                <input
                  id="attempt-duration"
                  type="number"
                  min={1}
                  max={300}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          )}

          {type === 'full_mock' && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Computed Official Overall Band</span>
              <span className="font-mono tabular-nums text-base font-semibold text-navy-900 dark:text-navy-300">
                {roundIeltsBand(
                  (listeningBand + readingBand + writingBand + speakingBand) / 4,
                ).toFixed(1)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Save Score to History
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
