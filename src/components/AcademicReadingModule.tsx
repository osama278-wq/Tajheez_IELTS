import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, Check } from 'lucide-react';
import type { DiagnosticCategoryMetric, TestAttempt } from '../types/ielts';
import type {
  ReadingPassage,
  ReadingPassageWorkspaceState,
  ReadingQuestionType,
  StudyNote,
  TextHighlight,
} from '../types/reading';
import { ACADEMIC_READING_PASSAGES } from '../data/readingPassages';
import {
  READING_TIMED_SECONDS,
  addHighlightSegment,
  formatReadingTimer,
  gradeReadingPassage,
} from '../utils/readingGrading';
import {
  createDefaultPassageWorkspace,
  loadReadingWorkspaces,
  saveReadingWorkspaces,
} from '../utils/readingStorage';
import { getLocalDateIso } from '../utils/ieltsScoring';
import { ReadingPassagePane } from './ReadingPassagePane';
import { ReadingQuestionsPane } from './ReadingQuestionsPane';

const READING_TYPE_LABELS: Record<ReadingQuestionType, string> = {
  tfng: 'True / False / Not Given',
  matching_headings: 'Matching Headings',
  mcq: 'Multiple Choice',
  summary_completion: 'Summary Completion',
};

function buildReadingDiagnostics(
  passage: ReadingPassage,
  resultsById: Record<string, { isCorrect: boolean }>,
): DiagnosticCategoryMetric[] {
  const tally = new Map<ReadingQuestionType, { correct: number; total: number }>();
  for (const q of passage.questions) {
    const entry = tally.get(q.type) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (resultsById[q.id]?.isCorrect) {
      entry.correct += 1;
    }
    tally.set(q.type, entry);
  }
  return Array.from(tally.entries()).map(([type, counts]) => ({
    category: READING_TYPE_LABELS[type],
    skill: 'reading',
    accuracyPercent: Math.round((counts.correct / Math.max(1, counts.total)) * 100),
  }));
}

interface AcademicReadingModuleProps {
  targetBand: number;
  resetSignal: number;
  onRecordReadingAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
  onQuickAddVocab: (payload: {
    word: string;
    contextSentence: string;
    skill: 'reading';
    sourceContext: string;
  }) => { added: boolean; message: string };
}

export function AcademicReadingModule({
  targetBand,
  resetSignal,
  onRecordReadingAttempt,
  onQuickAddVocab,
}: AcademicReadingModuleProps) {
  const [activePassageId, setActivePassageId] = useState<string>(
    ACADEMIC_READING_PASSAGES[0].id,
  );
  const [workspaces, setWorkspaces] = useState<
    Record<string, ReadingPassageWorkspaceState>
  >(() => loadReadingWorkspaces());
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [focusedParagraphId, setFocusedParagraphId] = useState<string | null>(
    null,
  );

  const paragraphRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const focusTimeoutRef = useRef<number | null>(null);
  const onRecordRef = useRef(onRecordReadingAttempt);
  onRecordRef.current = onRecordReadingAttempt;

  // Reload reading workspaces cleanly when platform resets or restores a JSON backup
  useEffect(() => {
    if (resetSignal > 0) {
      setWorkspaces(loadReadingWorkspaces());
      setFocusedParagraphId(null);
      setTimerRunning(true);
    }
  }, [resetSignal]);

  // Persist workspaces automatically to localStorage
  useEffect(() => {
    saveReadingWorkspaces(workspaces);
  }, [workspaces]);

  const activePassage = useMemo(
    () =>
      ACADEMIC_READING_PASSAGES.find((p) => p.id === activePassageId) ??
      ACADEMIC_READING_PASSAGES[0],
    [activePassageId],
  );

  const currentWorkspace: ReadingPassageWorkspaceState =
    workspaces[activePassage.id] ?? createDefaultPassageWorkspace();

  const updateCurrentWorkspace = (
    updater: (
      prev: ReadingPassageWorkspaceState,
    ) => ReadingPassageWorkspaceState,
  ) => {
    setWorkspaces((prev) => {
      const existing = prev[activePassage.id] ?? createDefaultPassageWorkspace();
      return {
        ...prev,
        [activePassage.id]: updater(existing),
      };
    });
  };

  // Live 1-second 60-minute countdown in Timed Mode; auto-submits when time expires
  useEffect(() => {
    if (
      currentWorkspace.submitted ||
      currentWorkspace.untimedMode ||
      !timerRunning
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setWorkspaces((prev) => {
        const existing =
          prev[activePassage.id] ?? createDefaultPassageWorkspace();
        if (existing.submitted || existing.untimedMode) return prev;

        const nextRemaining = Math.max(0, existing.remainingSeconds - 1);
        const nextElapsed = existing.elapsedSeconds + 1;

        if (nextRemaining === 0) {
          return {
            ...prev,
            [activePassage.id]: {
              ...existing,
              remainingSeconds: 0,
              elapsedSeconds: nextElapsed,
              submitted: true,
              autoSubmittedByTimer: true,
            },
          };
        }

        return {
          ...prev,
          [activePassage.id]: {
            ...existing,
            remainingSeconds: nextRemaining,
            elapsedSeconds: nextElapsed,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    activePassage.id,
    currentWorkspace.submitted,
    currentWorkspace.untimedMode,
    timerRunning,
  ]);

  // Log attempt automatically when timer auto-submits a passage
  const autoLoggedIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!currentWorkspace.autoSubmittedByTimer || !currentWorkspace.submitted) {
      autoLoggedIdsRef.current.delete(activePassage.id);
      return;
    }
    if (autoLoggedIdsRef.current.has(activePassage.id)) return;
    autoLoggedIdsRef.current.add(activePassage.id);

    const summary = gradeReadingPassage(
      activePassage,
      currentWorkspace.answers,
    );
    onRecordRef.current({
      date: getLocalDateIso(),
      title: `Academic Reading — ${activePassage.title}`,
      type: 'reading',
      bandScore: summary.bandScore,
      rawScore: summary.correctCount,
      maxRawScore: summary.totalQuestions,
      durationMinutes: Math.max(
        1,
        Math.round(currentWorkspace.elapsedSeconds / 60),
      ),
      diagnosticBreakdown: buildReadingDiagnostics(
        activePassage,
        summary.resultsById,
      ),
    });
  }, [
    activePassage,
    currentWorkspace.answers,
    currentWorkspace.autoSubmittedByTimer,
    currentWorkspace.elapsedSeconds,
    currentWorkspace.submitted,
  ]);

  const grading = useMemo(
    () =>
      currentWorkspace.submitted
        ? gradeReadingPassage(activePassage, currentWorkspace.answers)
        : null,
    [activePassage, currentWorkspace.answers, currentWorkspace.submitted],
  );

  const handleAnswerChange = (questionId: string, value: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: value,
      },
    }));
  };

  const handleSubmit = () => {
    if (currentWorkspace.submitted) return;
    const summary = gradeReadingPassage(activePassage, currentWorkspace.answers);

    updateCurrentWorkspace((prev) => ({
      ...prev,
      submitted: true,
      autoSubmittedByTimer: false,
    }));

    const durationMins = currentWorkspace.untimedMode
      ? 20
      : Math.max(1, Math.round(currentWorkspace.elapsedSeconds / 60));

    onRecordReadingAttempt({
      date: getLocalDateIso(),
      title: `Academic Reading — ${activePassage.title}`,
      type: 'reading',
      bandScore: summary.bandScore,
      rawScore: summary.correctCount,
      maxRawScore: summary.totalQuestions,
      durationMinutes: durationMins,
      diagnosticBreakdown: buildReadingDiagnostics(
        activePassage,
        summary.resultsById,
      ),
    });
  };

  const handleRetake = () => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      answers: {},
      submitted: false,
      autoSubmittedByTimer: false,
      remainingSeconds: READING_TIMED_SECONDS,
      elapsedSeconds: 0,
    }));
    setTimerRunning(true);
    setFocusedParagraphId(null);
  };

  const handleToggleUntimed = () => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      untimedMode: !prev.untimedMode,
    }));
  };

  const handleResetTimer = () => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      remainingSeconds: READING_TIMED_SECONDS,
      elapsedSeconds: 0,
    }));
    setTimerRunning(true);
  };

  const handleAddHighlight = (incoming: Omit<TextHighlight, 'id'>) => {
    const id = `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    updateCurrentWorkspace((prev) => ({
      ...prev,
      highlights: addHighlightSegment(prev.highlights, incoming, id),
    }));
  };

  const handleRemoveHighlight = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((h) => h.id !== id),
    }));
  };

  const handleClearHighlights = () => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      highlights: [],
    }));
  };

  const handleAddNote = (note: Omit<StudyNote, 'id' | 'createdAt'>) => {
    const newNote: StudyNote = {
      ...note,
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    updateCurrentWorkspace((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
  };

  const handleDeleteNote = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleLocateParagraph = (paragraphId: string) => {
    const node = paragraphRefs.current[paragraphId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setFocusedParagraphId(paragraphId);
    if (focusTimeoutRef.current) {
      window.clearTimeout(focusTimeoutRef.current);
    }
    focusTimeoutRef.current = window.setTimeout(() => {
      setFocusedParagraphId(null);
    }, 3200);
  };

  const isLowTime =
    !currentWorkspace.untimedMode &&
    !currentWorkspace.submitted &&
    currentWorkspace.remainingSeconds <= 300;

  return (
    <div className="space-y-5">
      {/* Module Header: Passage Selector + 60-Minute Timer & Untimed Practice Toggle */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Academic Reading Practice
            </h1>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Split-screen exam workbench · 14 questions per passage
            </span>
          </div>

          {/* Passage Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Academic reading passages"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ACADEMIC_READING_PASSAGES.map((p) => {
              const isSelected = p.id === activePassage.id;
              const ws = workspaces[p.id];
              const isGraded = ws?.submitted;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActivePassageId(p.id);
                    setFocusedParagraphId(null);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-navy-900 dark:bg-navy-700 text-white border-navy-900 dark:border-navy-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>
                    {p.shortLabel}:{' '}
                    {p.id === 'vertical-farming'
                      ? 'Urban Vertical Farming'
                      : 'Cognitive Neuroplasticity'}
                  </span>
                  {isGraded && (
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected
                          ? 'text-emerald-300'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                      aria-label="Completed"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls: 60-Minute Timer + Practice Mode (Untimed) Toggle */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Clock
              className={`w-4 h-4 shrink-0 ${
                isLowTime
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              aria-hidden="true"
            />
            {currentWorkspace.untimedMode ? (
              <span
                data-testid="reading-timer-display"
                className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap"
              >
                Untimed Practice
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span
                  data-testid="reading-timer-display"
                  className={`font-mono text-lg font-semibold tabular-nums ${
                    isLowTime
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-navy-900 dark:text-white'
                  }`}
                >
                  {formatReadingTimer(currentWorkspace.remainingSeconds)}
                </span>

                {!currentWorkspace.submitted && (
                  <>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      aria-label={
                        timerRunning
                          ? 'Pause 60-minute reading timer'
                          : 'Resume 60-minute reading timer'
                      }
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {timerRunning ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetTimer}
                      aria-label="Reset reading timer to 60 minutes"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div
            className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800"
            aria-hidden="true"
          />

          <button
            type="button"
            role="switch"
            aria-checked={currentWorkspace.untimedMode}
            onClick={handleToggleUntimed}
            className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className={`w-8 h-4.5 rounded-full relative transition-colors ${
                currentWorkspace.untimedMode
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                  currentWorkspace.untimedMode ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </span>
            <span>Practice Mode (Untimed)</span>
          </button>
        </div>
      </div>

      {/* Split-Screen Workbench: Left Passage Pane + Right Questions Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <ReadingPassagePane
          passage={activePassage}
          highlights={currentWorkspace.highlights}
          notes={currentWorkspace.notes}
          focusedParagraphId={focusedParagraphId}
          onAddHighlight={handleAddHighlight}
          onRemoveHighlight={handleRemoveHighlight}
          onClearHighlights={handleClearHighlights}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
          onAddVocabFromSelection={(payload) =>
            onQuickAddVocab({
              ...payload,
              skill: 'reading',
            })
          }
          paragraphRefs={paragraphRefs}
        />

        <ReadingQuestionsPane
          passage={activePassage}
          answers={currentWorkspace.answers}
          submitted={currentWorkspace.submitted}
          autoSubmittedByTimer={currentWorkspace.autoSubmittedByTimer}
          grading={grading}
          targetBand={targetBand}
          onChangeAnswer={handleAnswerChange}
          onSubmit={handleSubmit}
          onRetake={handleRetake}
          onLocateParagraph={handleLocateParagraph}
        />
      </div>
    </div>
  );
}
