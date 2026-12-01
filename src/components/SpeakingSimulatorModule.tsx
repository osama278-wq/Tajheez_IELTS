import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FileEdit,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { DiagnosticCategoryMetric, TestAttempt } from '../types/ielts';
import type {
  Part2Phase,
  SpeakingCriterionKey,
  SpeakingPartId,
  SpeakingWorkspaceState,
} from '../types/speaking';
import {
  SPEAKING_TOPIC_PACKS,
  getSpeakingPackById,
} from '../data/speakingPacks';
import {
  PART2_PREP_SECONDS,
  PART2_SPEAK_SECONDS,
  analyzeSpeakingTranscript,
  formatSpeakingTimer,
} from '../utils/speakingAnalysis';
import {
  loadSpeakingWorkspace,
  saveSpeakingWorkspace,
} from '../utils/speakingStorage';
import {
  isSpeechSynthesisAvailable,
  selectVoiceForSpeaker,
} from '../utils/speechEngine';
import { getLocalDateIso } from '../utils/ieltsScoring';
import { SpeakingRecorderConsole } from './SpeakingRecorderConsole';
import { SpeakingAnalysisPanel } from './SpeakingAnalysisPanel';
import { SpeakingRubricPanel } from './SpeakingRubricPanel';

interface SpeakingSimulatorModuleProps {
  targetBand: number;
  resetSignal: number;
  onRecordSpeakingAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
}

const EXAMINER_SPEAKER_PROFILE = {
  id: 'examiner',
  name: 'IELTS Examiner',
  role: 'Certified Examiner',
  preferredLang: 'en-GB',
  genderHint: 'female' as const,
  pitch: 1.0,
  rateOffset: -0.02,
};

export function SpeakingSimulatorModule({
  targetBand,
  resetSignal,
  onRecordSpeakingAttempt,
}: SpeakingSimulatorModuleProps) {
  const [workspace, setWorkspace] = useState<SpeakingWorkspaceState>(() =>
    loadSpeakingWorkspace(),
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [examinerSpeakingText, setExaminerSpeakingText] = useState<string | null>(
    null,
  );
  const [part2Phase, setPart2Phase] = useState<Part2Phase>('idle');
  const [part2Seconds, setPart2Seconds] = useState<number>(PART2_PREP_SECONDS);
  const [audioUrls, setAudioUrls] = useState<Record<SpeakingPartId, string | null>>({
    part1: null,
    part2: null,
    part3: null,
  });
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const prevResetSignalRef = useRef(resetSignal);
  const fallbackTimerRef = useRef<number | null>(null);

  // Sync reset or JSON backup restore signal
  useEffect(() => {
    if (resetSignal !== prevResetSignalRef.current) {
      prevResetSignalRef.current = resetSignal;
      stopExaminerSpeech();
      setWorkspace(loadSpeakingWorkspace());
      setPart2Phase('idle');
      setPart2Seconds(PART2_PREP_SECONDS);
      setAudioUrls({ part1: null, part2: null, part3: null });
      setSavedNotice(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Persist workspace automatically to localStorage
  useEffect(() => {
    saveSpeakingWorkspace(workspace);
  }, [workspace]);

  // Load Web Speech voices
  useEffect(() => {
    if (!isSpeechSynthesisAvailable()) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const stopExaminerSpeech = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (isSpeechSynthesisAvailable()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setExaminerSpeakingText(null);
  }, []);

  // Cleanup speech and blob URLs on unmount
  useEffect(() => {
    return () => {
      stopExaminerSpeech();
    };
  }, [stopExaminerSpeech]);

  const speakAsExaminer = useCallback(
    (text: string) => {
      stopExaminerSpeech();
      setExaminerSpeakingText(text);

      const hasNativeVoices =
        isSpeechSynthesisAvailable() &&
        window.speechSynthesis.getVoices().length > 0;

      if (hasNativeVoices) {
        const utterance = new SpeechSynthesisUtterance(text);
        const resolved = selectVoiceForSpeaker(
          EXAMINER_SPEAKER_PROFILE,
          voices.length > 0 ? voices : window.speechSynthesis.getVoices(),
        );
        if (resolved.voice) utterance.voice = resolved.voice;
        utterance.lang = 'en-GB';
        utterance.pitch = EXAMINER_SPEAKER_PROFILE.pitch;
        utterance.rate = 1 + EXAMINER_SPEAKER_PROFILE.rateOffset;
        utterance.onend = () => setExaminerSpeakingText(null);
        utterance.onerror = () => setExaminerSpeakingText(null);
        window.speechSynthesis.speak(utterance);
      } else {
        // Graceful visual simulation fallback if headless/no OS voices
        const words = text.split(/\s+/).filter(Boolean).length;
        const durationMs = Math.max(1500, Math.min(5000, words * 220));
        fallbackTimerRef.current = window.setTimeout(() => {
          setExaminerSpeakingText(null);
        }, durationMs);
      }
    },
    [stopExaminerSpeech, voices],
  );

  // Strict Part 2 Countdown: 1-minute Prep (01:00) -> automatic transition to 2-minute Speaking (02:00)
  useEffect(() => {
    if (part2Phase !== 'prep' && part2Phase !== 'speaking') return;

    const interval = window.setInterval(() => {
      setPart2Seconds((prev) => {
        if (prev <= 1) {
          if (part2Phase === 'prep') {
            setPart2Phase('speaking');
            speakAsExaminer(
              'Your one-minute preparation time is up. Please begin speaking now. You have up to two minutes.',
            );
            return PART2_SPEAK_SECONDS;
          }
          setPart2Phase('completed');
          speakAsExaminer(
            'Thank you. Two minutes are up. Let us now move on to Part 3.',
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [part2Phase, speakAsExaminer]);

  const activePack = useMemo(
    () => getSpeakingPackById(workspace.packId),
    [workspace.packId],
  );

  const activePart = workspace.activePart;
  const activeRecord = workspace.records[activePart];

  const activePartLabel =
    activePart === 'part1'
      ? 'Part 1 · Interview'
      : activePart === 'part2'
        ? 'Part 2 · Long Turn'
        : 'Part 3 · Discussion';

  const analysis = useMemo(
    () =>
      analyzeSpeakingTranscript(
        activeRecord.transcript,
        activeRecord.durationSeconds,
      ),
    [activeRecord.transcript, activeRecord.durationSeconds],
  );

  const handleSelectPart = (part: SpeakingPartId) => {
    stopExaminerSpeech();
    setWorkspace((prev) => ({ ...prev, activePart: part }));
  };

  const handleSelectPack = (packId: string) => {
    stopExaminerSpeech();
    setPart2Phase('idle');
    setPart2Seconds(PART2_PREP_SECONDS);
    setWorkspace((prev) => ({
      ...prev,
      packId,
      part1QuestionIdx: 0,
      part3QuestionIdx: 0,
    }));
  };

  const handleStartPart2Prep = () => {
    setPart2Phase('prep');
    setPart2Seconds(PART2_PREP_SECONDS);
    speakAsExaminer(
      `Here is your topic card. ${activePack.part2CueCard.topicPrompt} You now have one minute to prepare and make notes.`,
    );
  };

  const handleStartPart2SpeakingNow = () => {
    setPart2Phase('speaking');
    setPart2Seconds(PART2_SPEAK_SECONDS);
    speakAsExaminer(
      'Please begin speaking about your topic now. You have two minutes.',
    );
  };

  const handleResetPart2 = () => {
    stopExaminerSpeech();
    setPart2Phase('idle');
    setPart2Seconds(PART2_PREP_SECONDS);
  };

  const handleUpdatePartTranscript = (nextTranscript: string) => {
    setWorkspace((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [prev.activePart]: {
          ...prev.records[prev.activePart],
          transcript: nextTranscript,
          updatedAtIso: new Date().toISOString(),
        },
      },
    }));
  };

  const handleUpdatePartDuration = (nextDurationSeconds: number) => {
    setWorkspace((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [prev.activePart]: {
          ...prev.records[prev.activePart],
          durationSeconds: nextDurationSeconds,
        },
      },
    }));
  };

  const handleSaveAudioUrl = (url: string | null) => {
    setAudioUrls((prev) => {
      if (prev[activePart]) {
        URL.revokeObjectURL(prev[activePart]!);
      }
      return { ...prev, [activePart]: url };
    });
  };

  const handleClearPartRecording = () => {
    handleSaveAudioUrl(null);
    setWorkspace((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [prev.activePart]: {
          transcript: '',
          durationSeconds: 0,
          updatedAtIso: null,
        },
      },
    }));
  };

  const handleToggleChecklistItem = (id: string) => {
    setWorkspace((prev) => {
      const exists = prev.checkedDescriptorIds.includes(id);
      return {
        ...prev,
        checkedDescriptorIds: exists
          ? prev.checkedDescriptorIds.filter((i) => i !== id)
          : [...prev.checkedDescriptorIds, id],
      };
    });
  };

  const handleChangeRubricBand = (key: SpeakingCriterionKey, band: number) => {
    setWorkspace((prev) => ({
      ...prev,
      rubricBands: {
        ...prev.rubricBands,
        [key]: band,
      },
    }));
  };

  const handleSaveSpeakingToDashboard = (overallBand: number) => {
    const toPct = (b: number) => Math.min(100, Math.round((b / 9) * 100));
    const diagnosticBreakdown: DiagnosticCategoryMetric[] = [
      {
        category: 'Speaking Fluency & Coherence',
        skill: 'speaking',
        accuracyPercent: toPct(workspace.rubricBands.fluencyCoherence),
      },
      {
        category: 'Speaking Lexical Resource',
        skill: 'speaking',
        accuracyPercent: toPct(workspace.rubricBands.lexicalResource),
      },
      {
        category: 'Speaking Grammatical Range',
        skill: 'speaking',
        accuracyPercent: toPct(workspace.rubricBands.grammaticalRange),
      },
      {
        category: 'Speaking Pronunciation',
        skill: 'speaking',
        accuracyPercent: toPct(workspace.rubricBands.pronunciation),
      },
    ];

    onRecordSpeakingAttempt({
      date: getLocalDateIso(),
      type: 'speaking',
      title: `Speaking Simulator — ${activePack.themeTitle}`,
      bandScore: overallBand,
      durationMinutes: 14,
      diagnosticBreakdown,
    });
    setSavedNotice(`Band ${overallBand.toFixed(1)} saved to Dashboard`);
    window.setTimeout(() => setSavedNotice(null), 4000);
  };

  const currentPart1Question =
    activePack.part1Questions[workspace.part1QuestionIdx] ??
    activePack.part1Questions[0];
  const currentPart3Question =
    activePack.part3Questions[workspace.part3QuestionIdx] ??
    activePack.part3Questions[0];

  return (
    <div className="space-y-6">
      {/* Top Header: Topic Pack Selector & 3-Part IELTS Speaking Stepper */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white tracking-tight">
              IELTS Speaking Simulator
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              3-part Examiner simulation · Web Speech voice prompts · MediaRecorder playback & live speech analytics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="speaking-pack-select" className="sr-only">
              Select Speaking Exam Pack
            </label>
            <select
              id="speaking-pack-select"
              value={workspace.packId}
              onChange={(e) => handleSelectPack(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
            >
              {SPEAKING_TOPIC_PACKS.map((pack) => (
                <option key={pack.id} value={pack.id}>
                  {pack.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3-Part Test Flow Tabs */}
        <div
          role="tablist"
          aria-label="Speaking exam parts"
          className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2"
        >
          {(
            [
              {
                id: 'part1' as const,
                title: 'Part 1 · Interview',
                meta: '4–5 min',
              },
              {
                id: 'part2' as const,
                title: 'Part 2 · Cue Card',
                meta: '1m prep + 2m talk',
              },
              {
                id: 'part3' as const,
                title: 'Part 3 · Discussion',
                meta: '4–5 min',
              },
            ] as const
          ).map((tab) => {
            const selected = activePart === tab.id;
            const hasTranscript =
              workspace.records[tab.id].transcript.trim().length > 0;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectPart(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-navy-900 text-white dark:bg-navy-600'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.title}</span>
                <span
                  className={`font-mono text-[11px] ${
                    selected
                      ? 'text-slate-300'
                      : hasTranscript
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {tab.meta}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main 2-Column Workspace: Left Examiner / Cue Card Prompt, Right Voice Recorder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane (lg:col-span-5): Active Part Examiner Deck */}
        <section
          aria-label={`${activePartLabel} examiner prompt`}
          className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          {/* PART 1: Introduction & Sequential Interview */}
          {activePart === 'part1' && (
            <div className="space-y-4" data-testid="speaking-part1-panel">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-navy-900 dark:text-sky-300">
                  Part 1 · Introduction & Interview
                </span>
                <span
                  data-testid="part1-question-counter"
                  className="font-mono tabular-nums"
                >
                  Question {workspace.part1QuestionIdx + 1} /{' '}
                  {activePack.part1Questions.length}
                </span>
              </div>

              <p className="text-xs italic text-slate-500 dark:text-slate-400 leading-relaxed">
                {activePack.part1Intro}
              </p>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Examiner Prompt
                </p>
                <p
                  data-testid="part1-current-question"
                  className="font-serif text-lg font-semibold text-slate-950 dark:text-white leading-snug"
                >
                  “{currentPart1Question}”
                </p>
              </div>

              {/* Examiner Web Speech & Question Navigation Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!examinerSpeakingText ? (
                  <button
                    type="button"
                    onClick={() => speakAsExaminer(currentPart1Question)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ask Question Aloud</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopExaminerSpeech}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Stop Voice</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={workspace.part1QuestionIdx === 0}
                  onClick={() => {
                    stopExaminerSpeech();
                    setWorkspace((prev) => ({
                      ...prev,
                      part1QuestionIdx: Math.max(0, prev.part1QuestionIdx - 1),
                    }));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                {workspace.part1QuestionIdx <
                activePack.part1Questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = workspace.part1QuestionIdx + 1;
                      setWorkspace((prev) => ({
                        ...prev,
                        part1QuestionIdx: nextIdx,
                      }));
                      speakAsExaminer(activePack.part1Questions[nextIdx]);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <span>Next Question</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectPart('part2')}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0"
                  >
                    <span>Proceed to Part 2</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>

              {examinerSpeakingText && (
                <p
                  data-testid="examiner-speaking-status"
                  className="text-xs font-medium text-navy-800 dark:text-sky-400"
                >
                  Examiner speaking aloud via Web Speech API...
                </p>
              )}
            </div>
          )}

          {/* PART 2: Cue Card + Strict 1-Min Prep Timer + Digital Notepad + 2-Min Speaking Timer */}
          {activePart === 'part2' && (
            <div className="space-y-4" data-testid="speaking-part2-panel">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-navy-900 dark:text-sky-300">
                  Part 2 · Individual Long Turn
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  1m Prep → 2m Talk
                </span>
              </div>

              {/* Authentic Candidate Task Cue Card */}
              <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/70 p-4 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Candidate Task Card
                </p>
                <p className="font-serif text-base font-semibold text-slate-950 dark:text-white leading-snug">
                  {activePack.part2CueCard.topicPrompt}
                </p>
                <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-semibold">
                    {activePack.part2CueCard.bulletIntro}
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    {activePack.part2CueCard.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="pt-1 font-medium text-slate-800 dark:text-slate-200">
                    {activePack.part2CueCard.closingPrompt}
                  </p>
                </div>
              </div>

              {/* Strict 1-Minute Prep / 2-Minute Speaking Timer Strip */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <Clock
                      className={`w-4 h-4 shrink-0 ${
                        part2Phase === 'speaking'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-navy-800 dark:text-sky-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      data-testid="part2-phase-label"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {part2Phase === 'idle' && 'Ready · 1-Min Preparation'}
                      {part2Phase === 'prep' && 'Preparation Time (1 Min)'}
                      {part2Phase === 'speaking' && 'Speaking Time (2 Min)'}
                      {part2Phase === 'completed' && 'Part 2 Completed'}
                    </span>
                  </div>
                  <span
                    data-testid="part2-timer-display"
                    className={`font-mono text-xl font-bold tabular-nums ${
                      part2Phase === 'speaking'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-950 dark:text-white'
                    }`}
                  >
                    {formatSpeakingTimer(part2Seconds)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {part2Phase === 'idle' || part2Phase === 'completed' ? (
                    <button
                      type="button"
                      onClick={handleStartPart2Prep}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Start 1-Min Prep</span>
                    </button>
                  ) : null}

                  {part2Phase === 'prep' && (
                    <button
                      type="button"
                      onClick={handleStartPart2SpeakingNow}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Begin 2-Min Speaking</span>
                    </button>
                  )}

                  {part2Phase !== 'idle' && (
                    <button
                      type="button"
                      onClick={handleResetPart2}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Reset Timer</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Digital Bullet-Point Notepad */}
              <div className="space-y-1.5">
                <label
                  htmlFor="part2-prep-notepad"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <FileEdit className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                  <span>Digital Cue-Card Notepad (Bullet Notes)</span>
                </label>
                <textarea
                  id="part2-prep-notepad"
                  data-testid="part2-notes-textarea"
                  value={workspace.part2Notes}
                  onChange={(e) =>
                    setWorkspace((prev) => ({
                      ...prev,
                      part2Notes: e.target.value,
                    }))
                  }
                  rows={5}
                  placeholder="• Location & architecture&#10;• First visit / memory&#10;• Key C1/C2 vocabulary to include..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
                />
              </div>
            </div>
          )}

          {/* PART 3: Abstract Two-Way Discussion linked to Part 2 */}
          {activePart === 'part3' && (
            <div className="space-y-4" data-testid="speaking-part3-panel">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-navy-900 dark:text-sky-300">
                  Part 3 · Abstract Discussion
                </span>
                <span
                  data-testid="part3-question-counter"
                  className="font-mono tabular-nums"
                >
                  Question {workspace.part3QuestionIdx + 1} /{' '}
                  {activePack.part3Questions.length}
                </span>
              </div>

              <p className="text-xs italic text-slate-500 dark:text-slate-400 leading-relaxed">
                {activePack.part3BridgeNote}
              </p>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Follow-Up Discussion Prompt
                </p>
                <p
                  data-testid="part3-current-question"
                  className="font-serif text-lg font-semibold text-slate-950 dark:text-white leading-snug"
                >
                  “{currentPart3Question}”
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!examinerSpeakingText ? (
                  <button
                    type="button"
                    onClick={() => speakAsExaminer(currentPart3Question)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ask Question Aloud</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopExaminerSpeech}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Stop Voice</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={workspace.part3QuestionIdx === 0}
                  onClick={() => {
                    stopExaminerSpeech();
                    setWorkspace((prev) => ({
                      ...prev,
                      part3QuestionIdx: Math.max(0, prev.part3QuestionIdx - 1),
                    }));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  disabled={
                    workspace.part3QuestionIdx >=
                    activePack.part3Questions.length - 1
                  }
                  onClick={() => {
                    const nextIdx = workspace.part3QuestionIdx + 1;
                    setWorkspace((prev) => ({
                      ...prev,
                      part3QuestionIdx: nextIdx,
                    }));
                    speakAsExaminer(activePack.part3Questions[nextIdx]);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right Pane (lg:col-span-7): Audio Capture & Live Speech-to-Text */}
        <div className="lg:col-span-7 min-w-0">
          <SpeakingRecorderConsole
            partId={activePart}
            partLabel={activePartLabel}
            transcript={activeRecord.transcript}
            durationSeconds={activeRecord.durationSeconds}
            audioUrl={audioUrls[activePart]}
            onUpdateTranscript={handleUpdatePartTranscript}
            onUpdateDuration={handleUpdatePartDuration}
            onSaveAudioUrl={handleSaveAudioUrl}
            onClearPartRecording={handleClearPartRecording}
          />
        </div>
      </div>

      {/* Automated Self-Analysis Metrics (WPM, Fillers, C1/C2 Highlighter) */}
      <SpeakingAnalysisPanel analysis={analysis} partLabel={activePartLabel} />

      {/* 4-Criterion Self-Scoring Speaking Rubric */}
      <SpeakingRubricPanel
        rubricBands={workspace.rubricBands}
        checkedIds={workspace.checkedDescriptorIds}
        targetBand={targetBand}
        justSavedMessage={savedNotice}
        onToggleCheck={handleToggleChecklistItem}
        onChangeCriterionBand={handleChangeRubricBand}
        onSaveToDashboard={handleSaveSpeakingToDashboard}
      />
    </div>
  );
}
