import {
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  Volume2,
} from 'lucide-react';
import type { ListeningSection, SpeakerProfile } from '../types/listening';
import type { ResolvedVoiceInfo } from '../utils/speechEngine';

interface ListeningAudioPlayerProps {
  section: ListeningSection;
  isPlaying: boolean;
  isPaused: boolean;
  currentLineIndex: number;
  sectionLockedCompleted: boolean;
  examMode: boolean;
  submitted: boolean;
  speechRate: number;
  speechSupported: boolean;
  resolvedVoices: Record<string, ResolvedVoiceInfo>;
  onPlayOrResume: () => void;
  onPause: () => void;
  onRewindOneLine: () => void;
  onRestartSection: () => void;
  onChangeSpeechRate: (rate: number) => void;
}

const SPEED_OPTIONS = [0.9, 1.0, 1.1] as const;

export function ListeningAudioPlayer({
  section,
  isPlaying,
  isPaused,
  currentLineIndex,
  sectionLockedCompleted,
  examMode,
  submitted,
  speechRate,
  speechSupported,
  resolvedVoices,
  onPlayOrResume,
  onPause,
  onRewindOneLine,
  onRestartSection,
  onChangeSpeechRate,
}: ListeningAudioPlayerProps) {
  const totalLines = section.transcript.length;
  const activeLine =
    currentLineIndex >= 0 && currentLineIndex < totalLines
      ? section.transcript[currentLineIndex]
      : null;

  const activeSpeaker: SpeakerProfile | null = activeLine
    ? section.speakers.find((s) => s.id === activeLine.speakerId) ?? null
    : null;

  const progressPercent =
    sectionLockedCompleted && !isPlaying
      ? 100
      : currentLineIndex < 0
        ? 0
        : Math.min(100, Math.round(((currentLineIndex + 1) / totalLines) * 100));

  const strictLockActive = examMode && !submitted;
  const playDisabled = strictLockActive && sectionLockedCompleted && !isPlaying;

  return (
    <section
      aria-label="Simulated IELTS audio player"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-navy-900 dark:text-navy-300">
              {section.partLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{section.questionRangeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {speechSupported
                ? 'Web Speech Synthesis'
                : 'Timed Transcript Cadence'}
            </span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-slate-950 dark:text-white">
            {section.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {section.context}
          </p>
        </div>

        {/* Transport Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isPlaying ? (
            <button
              type="button"
              onClick={onPlayOrResume}
              disabled={playDisabled}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {playDisabled
                  ? 'Played Once (Exam Locked)'
                  : isPaused
                    ? 'Resume Recording'
                    : `Play ${section.partLabel} Audio`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pause Audio</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRewindOneLine}
            disabled={strictLockActive || currentLineIndex <= 0}
            aria-label="Rewind one dialogue segment"
            title={
              strictLockActive
                ? 'Rewinding is locked in Exam Mode'
                : 'Rewind one segment'
            }
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            {strictLockActive ? (
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <SkipBack className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>Rewind</span>
          </button>

          <button
            type="button"
            onClick={onRestartSection}
            disabled={strictLockActive}
            aria-label={`Restart ${section.partLabel} audio from beginning`}
            title={
              strictLockActive
                ? 'Replaying sections is locked in Exam Mode'
                : 'Restart section audio'
            }
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Restart</span>
          </button>

          {/* Speed selector (locked to 1.0x in Exam Mode) */}
          <div
            role="group"
            aria-label="Audio playback speed"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80"
          >
            {SPEED_OPTIONS.map((rate) => (
              <button
                key={rate}
                type="button"
                disabled={strictLockActive && rate !== 1.0}
                onClick={() => onChangeSpeechRate(rate)}
                aria-pressed={speechRate === rate}
                className={`px-2 py-1.5 rounded-md font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                  speechRate === rate
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {rate.toFixed(1)}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Progress Track & Speaker Roster */}
      <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            data-testid="listening-active-speaker"
            className="font-medium text-slate-800 dark:text-slate-200"
          >
            {isPlaying && activeSpeaker
              ? `Speaking now: ${activeSpeaker.name} (${activeSpeaker.role})`
              : isPaused && activeSpeaker
                ? `Paused at: ${activeSpeaker.name} (${activeSpeaker.role})`
                : sectionLockedCompleted
                  ? `${section.partLabel} recording completed`
                  : `Ready to play ${section.partLabel} (${totalLines} audio segments)`}
          </span>
          <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {currentLineIndex >= 0
              ? `Segment ${Math.min(currentLineIndex + 1, totalLines)} / ${totalLines}`
              : `0 / ${totalLines}`}
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-navy-800 dark:bg-navy-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Distinct Speaker Voice Assignment Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Assigned Voices:
            </span>
            {section.speakers.map((sp) => (
              <span key={sp.id}>
                {sp.name} ({resolvedVoices[sp.id]?.label ?? sp.preferredLang})
              </span>
            ))}
          </div>
          {strictLockActive && (
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
              Single-play Exam Lock active
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
