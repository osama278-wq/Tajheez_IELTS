import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  FileText,
  Lock,
  RotateCcw,
} from 'lucide-react';
import type { DiagnosticCategoryMetric, TestAttempt } from '../types/ielts';
import type {
  ListeningQuestionType,
  ListeningSectionId,
  ListeningWorkspaceState,
} from '../types/listening';
import { IELTS_LISTENING_SECTIONS } from '../data/listeningTest';

const LISTENING_TYPE_LABELS: Record<ListeningQuestionType, string> = {
  form_completion: 'Listening Form Completion',
  mcq: 'Listening Multiple Choice',
  matching: 'Listening Matching',
  note_completion: 'Lecture Note Completion',
};

function buildListeningDiagnostics(
  resultsById: Record<string, { isCorrect: boolean }>,
): DiagnosticCategoryMetric[] {
  const tally = new Map<ListeningQuestionType, { correct: number; total: number }>();
  for (const section of IELTS_LISTENING_SECTIONS) {
    for (const q of section.questions) {
      const entry = tally.get(q.type) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (resultsById[q.id]?.isCorrect) {
        entry.correct += 1;
      }
      tally.set(q.type, entry);
    }
  }
  return Array.from(tally.entries()).map(([type, counts]) => ({
    category: LISTENING_TYPE_LABELS[type],
    skill: 'listening',
    accuracyPercent: Math.round((counts.correct / Math.max(1, counts.total)) * 100),
  }));
}
import {
  LISTENING_AUDIO_SECONDS,
  LISTENING_TRANSFER_SECONDS,
  formatListeningTimer,
  gradeListeningTest,
} from '../utils/listeningGrading';
import {
  createDefaultListeningWorkspace,
  loadListeningWorkspace,
  saveListeningWorkspace,
} from '../utils/listeningStorage';
import {
  isSpeechSynthesisAvailable,
  selectVoiceForSpeaker,
  type ResolvedVoiceInfo,
} from '../utils/speechEngine';
import { getLocalDateIso } from '../utils/ieltsScoring';
import { ListeningAudioPlayer } from './ListeningAudioPlayer';
import { ListeningQuestionsView } from './ListeningQuestionsView';
import { ListeningTranscriptPanel } from './ListeningTranscriptPanel';

interface ListeningModuleProps {
  targetBand: number;
  resetSignal: number;
  onRecordListeningAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
}

export function ListeningModule({
  targetBand,
  resetSignal,
  onRecordListeningAttempt,
}: ListeningModuleProps) {
  const [activeSectionId, setActiveSectionId] =
    useState<ListeningSectionId>('part1');
  const [workspace, setWorkspace] = useState<ListeningWorkspaceState>(() =>
    loadListeningWorkspace(),
  );

  // Playback engine state
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [showPracticeTranscript, setShowPracticeTranscript] = useState(false);
  const [focusedLineId, setFocusedLineId] = useState<string | null>(null);

  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const focusTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const playbackSessionRef = useRef<number>(0);
  const onRecordRef = useRef(onRecordListeningAttempt);
  onRecordRef.current = onRecordListeningAttempt;

  const speechSupported = useMemo(() => isSpeechSynthesisAvailable(), []);

  const activeSection = useMemo(
    () =>
      IELTS_LISTENING_SECTIONS.find((s) => s.id === activeSectionId) ??
      IELTS_LISTENING_SECTIONS[0],
    [activeSectionId],
  );

  // Stop any running synthesis or fallback timer safely
  const stopAudioEngine = useCallback(() => {
    playbackSessionRef.current += 1;
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    setIsPlaying(false);
  }, [speechSupported]);

  // Discover available browser voices (prioritizing en-GB UK English)
  useEffect(() => {
    if (!speechSupported) return;
    const syncVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) {
          setVoices(list);
        }
      } catch {
        // Ignore browser voice errors
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [speechSupported]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopAudioEngine();
    };
  }, [stopAudioEngine]);

  // Sync reset or JSON backup restore signal
  useEffect(() => {
    if (resetSignal > 0) {
      stopAudioEngine();
      setWorkspace(loadListeningWorkspace());
      setCurrentLineIndex(-1);
      setIsPaused(false);
      setFocusedLineId(null);
    }
  }, [resetSignal, stopAudioEngine]);

  // Persist listening state automatically in localStorage
  useEffect(() => {
    saveListeningWorkspace(workspace);
  }, [workspace]);

  // Resolve voices for active section's speakers
  const resolvedVoices = useMemo(() => {
    const map: Record<string, ResolvedVoiceInfo> = {};
    for (const sp of activeSection.speakers) {
      map[sp.id] = selectVoiceForSpeaker(sp, voices);
    }
    return map;
  }, [activeSection.speakers, voices]);

  // Two-phase exam timer: 30m Audio -> 10m Transfer Time -> auto-submit
  useEffect(() => {
    if (workspace.submitted) return;

    const interval = window.setInterval(() => {
      setWorkspace((prev) => {
        if (prev.submitted) return prev;
        const nextElapsed = prev.elapsedSeconds + 1;

        if (prev.remainingSeconds <= 1) {
          if (prev.timerPhase === 'audio') {
            return {
              ...prev,
              timerPhase: 'transfer',
              remainingSeconds: LISTENING_TRANSFER_SECONDS,
              elapsedSeconds: nextElapsed,
            };
          }
          // Transfer phase expired -> auto-submit
          return {
            ...prev,
            remainingSeconds: 0,
            elapsedSeconds: nextElapsed,
            submitted: true,
            autoSubmittedByTimer: true,
          };
        }

        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
          elapsedSeconds: nextElapsed,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [workspace.submitted]);

  // Auto-log attempt when timer expires and auto-submits
  const autoLoggedRef = useRef(false);
  useEffect(() => {
    if (!workspace.autoSubmittedByTimer || !workspace.submitted) {
      autoLoggedRef.current = false;
      return;
    }
    if (autoLoggedRef.current) return;
    autoLoggedRef.current = true;
    stopAudioEngine();

    const summary = gradeListeningTest(
      IELTS_LISTENING_SECTIONS,
      workspace.answers,
    );
    onRecordRef.current({
      date: getLocalDateIso(),
      title: 'Listening — Complete 4-Part Practice Test',
      type: 'listening',
      bandScore: summary.bandScore,
      rawScore: summary.correctCount,
      maxRawScore: summary.totalQuestions,
      durationMinutes: Math.max(1, Math.round(workspace.elapsedSeconds / 60)),
      diagnosticBreakdown: buildListeningDiagnostics(summary.resultsById),
    });
  }, [
    stopAudioEngine,
    workspace.answers,
    workspace.autoSubmittedByTimer,
    workspace.elapsedSeconds,
    workspace.submitted,
  ]);

  // Recursive utterance runner using Web Speech API (with graceful fallback when 0 voices exist)
  const speakFromIndex = useCallback(
    (startIndex: number, singleLineOnly: boolean = false) => {
      stopAudioEngine();
      const sessionId = playbackSessionRef.current;

      if (startIndex < 0 || startIndex >= activeSection.transcript.length) {
        return;
      }

      setIsPlaying(true);
      setIsPaused(false);

      const playStep = (idx: number) => {
        if (playbackSessionRef.current !== sessionId) return;

        if (idx >= activeSection.transcript.length) {
          setIsPlaying(false);
          setIsPaused(false);
          setCurrentLineIndex(activeSection.transcript.length - 1);
          setWorkspace((prev) =>
            prev.completedSectionIds.includes(activeSection.id)
              ? prev
              : {
                  ...prev,
                  completedSectionIds: [
                    ...prev.completedSectionIds,
                    activeSection.id,
                  ],
                },
          );
          return;
        }

        setCurrentLineIndex(idx);
        const line = activeSection.transcript[idx];
        const speaker = activeSection.speakers.find(
          (s) => s.id === line.speakerId,
        );

        const advance = () => {
          if (playbackSessionRef.current !== sessionId) return;
          if (singleLineOnly) {
            setIsPlaying(false);
            setIsPaused(false);
            return;
          }
          fallbackTimerRef.current = window.setTimeout(() => {
            playStep(idx + 1);
          }, 380);
        };

        const effectiveRate = workspace.examMode && !workspace.submitted ? 1.0 : speechRate;
        const canSpeakWithVoices =
          speechSupported && window.speechSynthesis.getVoices().length > 0;

        if (canSpeakWithVoices) {
          try {
            const utterance = new SpeechSynthesisUtterance(line.text);
            const resolved = speaker
              ? selectVoiceForSpeaker(speaker, window.speechSynthesis.getVoices())
              : null;

            if (resolved?.voice) {
              utterance.voice = resolved.voice;
            }
            utterance.lang = speaker?.preferredLang ?? 'en-GB';
            utterance.pitch = speaker?.pitch ?? 1.0;
            utterance.rate = Math.max(
              0.7,
              Math.min(1.4, effectiveRate + (speaker?.rateOffset ?? 0)),
            );

            utterance.onend = advance;
            utterance.onerror = advance;
            window.speechSynthesis.speak(utterance);
            return;
          } catch {
            // Fall through to timed cadence fallback
          }
        }

        // Timed cadence fallback (keeps playback alive in environments with no OS TTS voices)
        const words = line.text.split(/\s+/).length;
        const estimatedMs = Math.max(
          1600,
          Math.round((words / (2.7 * effectiveRate)) * 1000),
        );
        fallbackTimerRef.current = window.setTimeout(advance, estimatedMs);
      };

      playStep(startIndex);
    },
    [
      activeSection,
      speechRate,
      speechSupported,
      stopAudioEngine,
      workspace.examMode,
      workspace.submitted,
    ],
  );

  const handlePlayOrResume = () => {
    const startIdx =
      isPaused &&
      currentLineIndex >= 0 &&
      currentLineIndex < activeSection.transcript.length
        ? currentLineIndex
        : 0;
    speakFromIndex(startIdx, false);
  };

  const handlePause = () => {
    stopAudioEngine();
    setIsPaused(true);
  };

  const handleRewindOneLine = () => {
    if (workspace.examMode && !workspace.submitted) return;
    const targetIdx = Math.max(0, currentLineIndex - 1);
    speakFromIndex(targetIdx, false);
  };

  const handleRestartSection = () => {
    if (workspace.examMode && !workspace.submitted) return;
    speakFromIndex(0, false);
  };

  const handleSelectSection = (nextId: ListeningSectionId) => {
    if (nextId === activeSectionId) return;
    stopAudioEngine();
    setActiveSectionId(nextId);
    setCurrentLineIndex(-1);
    setIsPaused(false);
    setFocusedLineId(null);
  };

  const handleToggleExamMode = () => {
    setWorkspace((prev) => {
      const nextExamMode = !prev.examMode;
      if (nextExamMode) {
        setSpeechRate(1.0);
        setShowPracticeTranscript(false);
      }
      return { ...prev, examMode: nextExamMode };
    });
  };

  const handleStartTransferPhase = () => {
    stopAudioEngine();
    setWorkspace((prev) => ({
      ...prev,
      timerPhase: 'transfer',
      remainingSeconds: LISTENING_TRANSFER_SECONDS,
    }));
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setWorkspace((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: value,
      },
    }));
  };

  const grading = useMemo(
    () =>
      workspace.submitted
        ? gradeListeningTest(IELTS_LISTENING_SECTIONS, workspace.answers)
        : null,
    [workspace.answers, workspace.submitted],
  );

  const handleSubmitTest = () => {
    if (workspace.submitted) return;
    stopAudioEngine();
    const summary = gradeListeningTest(
      IELTS_LISTENING_SECTIONS,
      workspace.answers,
    );

    setWorkspace((prev) => ({
      ...prev,
      submitted: true,
      autoSubmittedByTimer: false,
    }));

    onRecordListeningAttempt({
      date: getLocalDateIso(),
      title: 'Listening — Complete 4-Part Practice Test',
      type: 'listening',
      bandScore: summary.bandScore,
      rawScore: summary.correctCount,
      maxRawScore: summary.totalQuestions,
      durationMinutes: Math.max(1, Math.round(workspace.elapsedSeconds / 60)),
      diagnosticBreakdown: buildListeningDiagnostics(summary.resultsById),
    });
  };

  const handleRetake = () => {
    stopAudioEngine();
    setWorkspace({
      ...createDefaultListeningWorkspace(),
      examMode: workspace.examMode,
    });
    setCurrentLineIndex(-1);
    setIsPaused(false);
    setFocusedLineId(null);
    setActiveSectionId('part1');
  };

  const handleLocateTranscriptLine = (lineId: string) => {
    setFocusedLineId(lineId);
    const el = lineRefs.current[lineId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (focusTimerRef.current) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      setFocusedLineId(null);
    }, 3200);
  };

  const totalQuestions = IELTS_LISTENING_SECTIONS.reduce(
    (sum, s) => sum + s.questions.length,
    0,
  );
  const totalAnswered = IELTS_LISTENING_SECTIONS.flatMap(
    (s) => s.questions,
  ).filter((q) => (workspace.answers[q.id] ?? '').trim().length > 0).length;

  const transcriptVisible =
    workspace.submitted || (!workspace.examMode && showPracticeTranscript);

  const sectionLockedCompleted = workspace.completedSectionIds.includes(
    activeSection.id,
  );

  return (
    <div className="space-y-6">
      {/* Top Header: 4-Part Section Tabs + 30m Audio / 10m Transfer Timer + Exam Lock */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              IELTS Listening Practice
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              4-part multi-speaker Web Speech test · 30 min audio + 10 min answer transfer · Strict spelling checks
            </p>
          </div>

          {/* Two-Phase Timer & Strict Exam Mode Toggle */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <Clock
                className={`w-4 h-4 shrink-0 ${
                  workspace.timerPhase === 'transfer'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
                aria-hidden="true"
              />
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {workspace.timerPhase === 'audio'
                    ? 'Audio (30m)'
                    : 'Transfer (10m)'}
                </span>
                <span
                  data-testid="listening-timer-display"
                  className="font-mono text-lg font-semibold tabular-nums text-navy-900 dark:text-white"
                >
                  {formatListeningTimer(workspace.remainingSeconds)}
                </span>
              </div>

              {!workspace.submitted && workspace.timerPhase === 'audio' && (
                <button
                  type="button"
                  onClick={handleStartTransferPhase}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Start 10m Transfer
                </button>
              )}
            </div>

            <div
              className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800"
              aria-hidden="true"
            />

            <button
              type="button"
              role="switch"
              aria-checked={workspace.examMode}
              onClick={handleToggleExamMode}
              className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span
                aria-hidden="true"
                className={`w-8 h-4.5 rounded-full relative transition-colors ${
                  workspace.examMode
                    ? 'bg-navy-900 dark:bg-navy-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                    workspace.examMode ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Exam Mode Lock</span>
              </span>
            </button>
          </div>
        </div>

        {/* 4-Part Section Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Listening test parts"
            className="flex flex-wrap items-center gap-1.5"
          >
            {IELTS_LISTENING_SECTIONS.map((sec) => {
              const isSelected = sec.id === activeSection.id;
              const secAnswered = sec.questions.filter(
                (q) => (workspace.answers[q.id] ?? '').trim().length > 0,
              ).length;
              return (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectSection(sec.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-navy-900 dark:bg-navy-700 text-white border-navy-900 dark:border-navy-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{sec.partLabel}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected
                        ? 'text-navy-200'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {secAnswered}/{sec.questions.length}
                  </span>
                </button>
              );
            })}
          </div>

          {!workspace.examMode && !workspace.submitted && (
            <button
              type="button"
              onClick={() => setShowPracticeTranscript((v) => !v)}
              aria-pressed={showPracticeTranscript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {showPracticeTranscript
                  ? 'Hide Practice Transcript'
                  : 'Show Practice Transcript'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Post-Test Grading Summary Banner */}
      {workspace.submitted && grading && (
        <section
          data-testid="listening-grading-summary"
          role="status"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          {workspace.autoSubmittedByTimer && (
            <p className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Answer transfer time expired — your listening test was automatically submitted.
              </span>
            </p>
          )}

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Official IELTS Listening Band Score
              </p>
              <div className="flex flex-wrap items-baseline gap-4">
                <span
                  data-testid="listening-result-band"
                  className={`font-serif text-4xl sm:text-5xl font-semibold tabular-nums ${
                    grading.bandScore >= targetBand
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-navy-900 dark:text-white'
                  }`}
                >
                  {grading.bandScore.toFixed(1)}
                </span>
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  Raw {grading.correctCount}/{grading.totalQuestions} · Scaled{' '}
                  {grading.scaledRawOutOf40}/40
                </span>
              </div>

              {grading.spellingErrorCount > 0 && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300 pt-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {grading.spellingErrorCount} near-miss spelling{' '}
                    {grading.spellingErrorCount === 1 ? 'error' : 'errors'} detected (penalized under IELTS rules).
                  </span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Retake Listening Test</span>
            </button>
          </div>
        </section>
      )}

      {/* Multi-Speaker Web Speech Audio Player */}
      <ListeningAudioPlayer
        section={activeSection}
        isPlaying={isPlaying}
        isPaused={isPaused}
        currentLineIndex={currentLineIndex}
        sectionLockedCompleted={sectionLockedCompleted}
        examMode={workspace.examMode}
        submitted={workspace.submitted}
        speechRate={speechRate}
        speechSupported={speechSupported}
        resolvedVoices={resolvedVoices}
        onPlayOrResume={handlePlayOrResume}
        onPause={handlePause}
        onRewindOneLine={handleRewindOneLine}
        onRestartSection={handleRestartSection}
        onChangeSpeechRate={setSpeechRate}
      />

      {/* Questions + Synced Interactive Transcript Grid */}
      <div
        className={
          transcriptVisible
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
            : 'space-y-6'
        }
      >
        <div className={transcriptVisible ? 'lg:col-span-7 min-w-0' : 'min-w-0'}>
          <ListeningQuestionsView
            section={activeSection}
            answers={workspace.answers}
            submitted={workspace.submitted}
            grading={grading}
            onChangeAnswer={handleAnswerChange}
            onLocateTranscriptLine={handleLocateTranscriptLine}
          />
        </div>

        {transcriptVisible && (
          <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-20">
            <ListeningTranscriptPanel
              section={activeSection}
              activeLineIndex={currentLineIndex}
              focusedLineId={focusedLineId}
              submitted={workspace.submitted}
              grading={grading}
              lineRefs={lineRefs}
              onPlaySingleLine={(idx) => speakFromIndex(idx, true)}
            />
          </div>
        )}
      </div>

      {/* Bottom Action Strip: Section Progression + Submit Listening Test */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {workspace.submitted && grading
            ? `Completed · ${grading.correctCount} of ${grading.totalQuestions} correct · Band ${grading.bandScore.toFixed(1)} saved to Dashboard`
            : `${totalAnswered} of ${totalQuestions} questions answered across Parts 1–4`}
        </span>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {activeSectionId !== 'part4' && (
            <button
              type="button"
              onClick={() => {
                const order: ListeningSectionId[] = [
                  'part1',
                  'part2',
                  'part3',
                  'part4',
                ];
                const next = order[order.indexOf(activeSectionId) + 1];
                if (next) handleSelectSection(next);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Next Part</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}

          {!workspace.submitted ? (
            <button
              type="button"
              onClick={handleSubmitTest}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Submit Listening Test</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Retake Test</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
