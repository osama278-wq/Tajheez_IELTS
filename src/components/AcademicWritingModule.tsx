import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eraser,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  SpellCheck,
} from 'lucide-react';
import type { DiagnosticCategoryMetric, TestAttempt } from '../types/ielts';
import type {
  AiExaminerFeedback,
  WritingCriterionKey,
  WritingTaskId,
  WritingWorkspaceState,
} from '../types/writing';
import { getPromptById, getPromptsForTask } from '../data/writingTasks';
import { extractContextSentence } from '../utils/learningAnalytics';
import {
  TASK1_RECOMMENDED_SECONDS,
  TASK2_RECOMMENDED_SECONDS,
  calculateCombinedWritingBand,
  calculateWritingRubricBand,
  formatWritingTimer,
  getWordCountStatus,
  validateEvaluationPayload,
} from '../utils/writingUtils';
import {
  loadWritingWorkspace,
  saveWritingWorkspace,
} from '../utils/writingStorage';
import { getLocalDateIso } from '../utils/ieltsScoring';
import { WritingTask1Visual } from './WritingTask1Visual';
import { WritingRubricPanel } from './WritingRubricPanel';
import { WritingAiFeedbackPanel } from './WritingAiFeedbackPanel';

interface AcademicWritingModuleProps {
  targetBand: number;
  resetSignal: number;
  onRecordWritingAttempt: (attempt: Omit<TestAttempt, 'id'>) => void;
  onQuickAddVocab: (payload: {
    word: string;
    contextSentence: string;
    skill: 'writing';
    sourceContext: string;
  }) => { added: boolean; message: string };
}

type EvaluationTab = 'rubric' | 'model' | 'ai';

export function AcademicWritingModule({
  targetBand,
  resetSignal,
  onRecordWritingAttempt,
  onQuickAddVocab,
}: AcademicWritingModuleProps) {
  const [workspace, setWorkspace] = useState<WritingWorkspaceState>(() =>
    loadWritingWorkspace(),
  );
  const [evalTab, setEvalTab] = useState<EvaluationTab>('rubric');
  const [isEvaluatingAi, setIsEvaluatingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmClearDraft, setConfirmClearDraft] = useState(false);
  const [modelVocabMessage, setModelVocabMessage] = useState<string | null>(null);
  const [modelVocabHint, setModelVocabHint] = useState<string | null>(null);

  const prevResetSignalRef = useRef(resetSignal);
  const sampleModelRef = useRef<HTMLDivElement | null>(null);

  // Sync reset or JSON backup restore signal
  useEffect(() => {
    if (resetSignal !== prevResetSignalRef.current) {
      prevResetSignalRef.current = resetSignal;
      setWorkspace(loadWritingWorkspace());
      setAiError(null);
      setSavedNotice(null);
      setConfirmClearDraft(false);
    }
  }, [resetSignal]);

  // Persist workspace automatically to localStorage
  useEffect(() => {
    saveWritingWorkspace(workspace);
  }, [workspace]);

  const activeTaskId = workspace.activeTaskId;
  const activeDraft = workspace.tasks[activeTaskId];
  const taskPrompts = useMemo(
    () => getPromptsForTask(activeTaskId),
    [activeTaskId],
  );
  const activePrompt = useMemo(
    () => getPromptById(activeDraft.promptId),
    [activeDraft.promptId],
  );

  // 1-second countdown timer for the active task
  useEffect(() => {
    if (!activeDraft.timerRunning) return;
    const interval = window.setInterval(() => {
      setWorkspace((prev) => {
        const draft = prev.tasks[prev.activeTaskId];
        if (!draft.timerRunning) return prev;
        if (draft.remainingSeconds <= 1) {
          return {
            ...prev,
            tasks: {
              ...prev.tasks,
              [prev.activeTaskId]: {
                ...draft,
                remainingSeconds: 0,
                timerRunning: false,
              },
            },
          };
        }
        return {
          ...prev,
          tasks: {
            ...prev.tasks,
            [prev.activeTaskId]: {
              ...draft,
              remainingSeconds: draft.remainingSeconds - 1,
            },
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeDraft.timerRunning, activeTaskId]);

  const wordStatus = useMemo(
    () => getWordCountStatus(activeDraft.essayText, activePrompt.minWords),
    [activeDraft.essayText, activePrompt.minWords],
  );

  const task1WordStatus = useMemo(() => {
    const p1 = getPromptById(workspace.tasks.task1.promptId);
    return getWordCountStatus(workspace.tasks.task1.essayText, p1.minWords);
  }, [workspace.tasks.task1.essayText, workspace.tasks.task1.promptId]);

  const task2WordStatus = useMemo(() => {
    const p2 = getPromptById(workspace.tasks.task2.promptId);
    return getWordCountStatus(workspace.tasks.task2.essayText, p2.minWords);
  }, [workspace.tasks.task2.essayText, workspace.tasks.task2.promptId]);

  // Official combined writing estimate (Task 2 weighted 2x Task 1)
  const task1EvaluatedBand =
    workspace.tasks.task1.aiFeedback?.overallBand ??
    (workspace.tasks.task1.checkedDescriptorIds.length > 0
      ? calculateWritingRubricBand(workspace.tasks.task1.rubricBands)
      : null);
  const task2EvaluatedBand =
    workspace.tasks.task2.aiFeedback?.overallBand ??
    (workspace.tasks.task2.checkedDescriptorIds.length > 0
      ? calculateWritingRubricBand(workspace.tasks.task2.rubricBands)
      : null);
  const combinedWritingBand = calculateCombinedWritingBand(
    task1EvaluatedBand,
    task2EvaluatedBand,
  );

  // Effective spellCheck: forced OFF when Exam Mode is ON
  const effectiveSpellCheck = !workspace.examMode && workspace.spellCheckEnabled;

  const handleSelectTask = (taskId: WritingTaskId) => {
    setConfirmClearDraft(false);
    setAiError(null);
    setSavedNotice(null);
    setWorkspace((prev) => ({
      ...prev,
      activeTaskId: taskId,
      tasks: {
        task1: { ...prev.tasks.task1, timerRunning: false },
        task2: { ...prev.tasks.task2, timerRunning: false },
      },
    }));
  };

  const handleSelectPrompt = (promptId: string) => {
    setAiError(null);
    setSavedNotice(null);
    setWorkspace((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [prev.activeTaskId]: {
          ...prev.tasks[prev.activeTaskId],
          promptId,
          aiFeedback: null,
        },
      },
    }));
  };

  const handleChangeEssay = (nextText: string) => {
    setConfirmClearDraft(false);
    setWorkspace((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [prev.activeTaskId]: {
          ...prev.tasks[prev.activeTaskId],
          essayText: nextText,
          lastSavedAtIso: new Date().toISOString(),
        },
      },
    }));
  };

  const handleToggleTimer = () => {
    setWorkspace((prev) => {
      const draft = prev.tasks[prev.activeTaskId];
      const resetDuration =
        prev.activeTaskId === 'task1'
          ? TASK1_RECOMMENDED_SECONDS
          : TASK2_RECOMMENDED_SECONDS;
      const nextSeconds =
        draft.remainingSeconds === 0 ? resetDuration : draft.remainingSeconds;
      return {
        ...prev,
        tasks: {
          ...prev.tasks,
          [prev.activeTaskId]: {
            ...draft,
            remainingSeconds: nextSeconds,
            timerRunning: !draft.timerRunning,
          },
        },
      };
    });
  };

  const handleResetTimer = () => {
    const defaultSeconds =
      activeTaskId === 'task1'
        ? TASK1_RECOMMENDED_SECONDS
        : TASK2_RECOMMENDED_SECONDS;
    setWorkspace((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [prev.activeTaskId]: {
          ...prev.tasks[prev.activeTaskId],
          remainingSeconds: defaultSeconds,
          timerRunning: false,
        },
      },
    }));
  };

  const handleToggleExamMode = () => {
    setWorkspace((prev) => ({
      ...prev,
      examMode: !prev.examMode,
    }));
  };

  const handleToggleSpellCheck = () => {
    if (workspace.examMode) return;
    setWorkspace((prev) => ({
      ...prev,
      spellCheckEnabled: !prev.spellCheckEnabled,
    }));
  };

  const handleClearCurrentDraft = () => {
    setConfirmClearDraft(false);
    setAiError(null);
    setWorkspace((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [prev.activeTaskId]: {
          ...prev.tasks[prev.activeTaskId],
          essayText: '',
          aiFeedback: null,
          lastSavedAtIso: new Date().toISOString(),
        },
      },
    }));
  };

  const handleToggleChecklistItem = (id: string) => {
    setWorkspace((prev) => {
      const draft = prev.tasks[prev.activeTaskId];
      const exists = draft.checkedDescriptorIds.includes(id);
      const nextChecked = exists
        ? draft.checkedDescriptorIds.filter((item) => item !== id)
        : [...draft.checkedDescriptorIds, id];
      return {
        ...prev,
        tasks: {
          ...prev.tasks,
          [prev.activeTaskId]: {
            ...draft,
            checkedDescriptorIds: nextChecked,
          },
        },
      };
    });
  };

  const handleChangeCriterionBand = (key: WritingCriterionKey, band: number) => {
    setWorkspace((prev) => {
      const draft = prev.tasks[prev.activeTaskId];
      return {
        ...prev,
        tasks: {
          ...prev.tasks,
          [prev.activeTaskId]: {
            ...draft,
            rubricBands: {
              ...draft.rubricBands,
              [key]: band,
            },
          },
        },
      };
    });
  };

  const handleLogWritingScore = (bandScore: number, source: 'Rubric' | 'AI Examiner') => {
    const taskTitle =
      activeTaskId === 'task1'
        ? `Writing Task 1 — ${activePrompt.label}`
        : `Writing Task 2 — ${activePrompt.label}`;

    const criteriaSource =
      source === 'AI Examiner' && activeDraft.aiFeedback
        ? {
            taskAchievement: activeDraft.aiFeedback.criteria.taskAchievement.band,
            coherenceCohesion:
              activeDraft.aiFeedback.criteria.coherenceCohesion.band,
            lexicalResource: activeDraft.aiFeedback.criteria.lexicalResource.band,
            grammaticalRange: activeDraft.aiFeedback.criteria.grammaticalRange.band,
          }
        : activeDraft.rubricBands;

    const toPct = (b: number) => Math.min(100, Math.round((b / 9) * 100));
    const prefix = activeTaskId === 'task1' ? 'Task 1' : 'Task 2';
    const diagnosticBreakdown: DiagnosticCategoryMetric[] = [
      {
        category:
          activeTaskId === 'task1' ? 'Task 1 Achievement' : 'Task 2 Response',
        skill: 'writing',
        accuracyPercent: toPct(criteriaSource.taskAchievement),
      },
      {
        category: `${prefix} Coherence`,
        skill: 'writing',
        accuracyPercent: toPct(criteriaSource.coherenceCohesion),
      },
      {
        category: 'Writing Lexical Resource',
        skill: 'writing',
        accuracyPercent: toPct(criteriaSource.lexicalResource),
      },
      {
        category: 'Writing Grammatical Range',
        skill: 'writing',
        accuracyPercent: toPct(criteriaSource.grammaticalRange),
      },
    ];

    onRecordWritingAttempt({
      date: getLocalDateIso(),
      type: 'writing',
      title: `${taskTitle} (${source})`,
      bandScore,
      durationMinutes: activePrompt.recommendedMinutes,
      diagnosticBreakdown,
    });

    setSavedNotice(`Band ${bandScore.toFixed(1)} saved to Dashboard`);
    window.setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleAddSampleModelVocab = () => {
    const selection = window.getSelection();
    const container = sampleModelRef.current;
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.isCollapsed ||
      !container
    ) {
      setModelVocabMessage(null);
      setModelVocabHint(
        'Highlight any academic word or phrase in the Band 8.5+ Model Answer below, then click Add to Vocab Bank.',
      );
      return;
    }

    const range = selection.getRangeAt(0);
    if (
      !container.contains(range.startContainer) ||
      !container.contains(range.endContainer)
    ) {
      setModelVocabMessage(null);
      setModelVocabHint(
        'Select text inside the Band 8.5+ Model Answer to save it to your Vocabulary Bank.',
      );
      return;
    }

    const cleanedWord = selection
      .toString()
      .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
      .trim();

    if (!cleanedWord || cleanedWord.split(/\s+/).length > 6) {
      setModelVocabMessage(null);
      setModelVocabHint(
        'Select a single word or short academic phrase (up to 6 words).',
      );
      return;
    }

    const contextSentence = extractContextSentence(
      activePrompt.sampleBand85ModelAnswer,
      cleanedWord,
    );

    const result = onQuickAddVocab({
      word: cleanedWord,
      contextSentence,
      skill: 'writing',
      sourceContext: `Model Answer · ${activeTaskId === 'task1' ? 'Task 1' : 'Task 2'}`,
    });

    setModelVocabHint(null);
    setModelVocabMessage(result.message);
    window.setTimeout(() => setModelVocabMessage(null), 4500);
    selection.removeAllRanges();
  };

  const handleRequestAiEvaluation = async () => {
    const payload = {
      taskId: activeTaskId,
      promptId: activePrompt.id,
      promptTitle: activePrompt.title,
      promptBody: activePrompt.promptBody,
      essayText: activeDraft.essayText,
      minWords: activePrompt.minWords,
      visualDataSummary: activePrompt.visualDataSummary,
    };

    const check = validateEvaluationPayload(payload);
    if (!check.valid) {
      setAiError(check.error);
      return;
    }

    setIsEvaluatingAi(true);
    setAiError(null);

    try {
      const response = await fetch('/api/writing/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAiError(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to complete AI Examiner evaluation right now.',
        );
        return;
      }

      const feedback = data as AiExaminerFeedback;
      setWorkspace((prev) => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [prev.activeTaskId]: {
            ...prev.tasks[prev.activeTaskId],
            aiFeedback: feedback,
          },
        },
      }));
    } catch {
      setAiError(
        'Could not reach the evaluation service. Please check your connection and try again.',
      );
    } finally {
      setIsEvaluatingAi(false);
    }
  };

  const lastSavedTimeLabel = useMemo(() => {
    if (!activeDraft.lastSavedAtIso) return null;
    try {
      return new Date(activeDraft.lastSavedAtIso).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  }, [activeDraft.lastSavedAtIso]);

  return (
    <div className="space-y-6">
      {/* Top Header Bar: Dual-Task Switcher + Countdown Timer + Exam Mode Lock */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-slate-950 dark:text-white tracking-tight">
              Academic Writing Studio
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Task 1 (20 min · 150+ words) & Task 2 (40 min · 250+ words) · Official 4-criterion rubric & AI Examiner
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Countdown Timer */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              <Clock
                className={`w-4 h-4 shrink-0 ${
                  activeDraft.remainingSeconds <= 180
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-navy-800 dark:text-sky-400'
                }`}
                aria-hidden="true"
              />
              <span
                data-testid="writing-timer-display"
                className={`font-mono text-base font-bold tabular-nums ${
                  activeDraft.remainingSeconds <= 180
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {formatWritingTimer(activeDraft.remainingSeconds)}
              </span>
              <button
                type="button"
                onClick={handleToggleTimer}
                aria-label={
                  activeDraft.timerRunning ? 'Pause task timer' : 'Start task timer'
                }
                className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {activeDraft.timerRunning ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                aria-label="Reset task timer"
                className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Exam Mode Lock Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={workspace.examMode}
              onClick={handleToggleExamMode}
              className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                workspace.examMode
                  ? 'border-navy-900 dark:border-sky-500 bg-navy-900/5 dark:bg-sky-500/10 text-navy-900 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  workspace.examMode
                    ? 'bg-navy-900 dark:bg-sky-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    workspace.examMode ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Exam Mode</span>
            </button>
          </div>
        </div>

        {/* Dual-Task Tabs + Official Combined Band Estimate */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Academic Writing tasks"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTaskId === 'task1'}
              onClick={() => handleSelectTask('task1')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTaskId === 'task1'
                  ? 'bg-navy-900 text-white dark:bg-navy-600'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>Task 1 · Visual Report</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeTaskId === 'task1'
                    ? 'text-slate-300'
                    : task1WordStatus.status === 'met'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {task1WordStatus.wordCount}/150w
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTaskId === 'task2'}
              onClick={() => handleSelectTask('task2')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTaskId === 'task2'
                  ? 'bg-navy-900 text-white dark:bg-navy-600'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>Task 2 · Academic Essay</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeTaskId === 'task2'
                    ? 'text-slate-300'
                    : task2WordStatus.status === 'met'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {task2WordStatus.wordCount}/250w
              </span>
            </button>
          </div>

          {combinedWritingBand !== null && (
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              Combined Writing Est. (1:2 weight):{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                Band {combinedWritingBand.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Split Workspace: Left Prompt & Visual / Right Smart Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Prompt Selector + Official Task Brief + Native SVG Visual */}
        <section
          aria-label="Official Academic Writing prompt"
          className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          {/* Prompt Switcher within Active Task */}
          <div className="space-y-1.5">
            <label
              htmlFor="writing-prompt-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {activeTaskId === 'task1'
                ? 'Select Task 1 Visual Prompt'
                : 'Select Task 2 Essay Topic'}
            </label>
            <select
              id="writing-prompt-select"
              value={activePrompt.id}
              onChange={(e) => handleSelectPrompt(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-sky-500"
            >
              {taskPrompts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-navy-900 dark:text-sky-300">
                {activePrompt.category}
              </span>
              <span className="font-mono tabular-nums">
                {activePrompt.recommendedMinutes} min · Min {activePrompt.minWords} words
              </span>
            </div>

            <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white leading-snug">
              {activePrompt.title}
            </h3>

            <p className="text-xs italic text-slate-500 dark:text-slate-400">
              {activePrompt.instruction}
            </p>

            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activePrompt.promptBody}
            </p>
          </div>

          {/* Native SVG Data Visual for Task 1 */}
          {activePrompt.visualType && (
            <WritingTask1Visual visualType={activePrompt.visualType} />
          )}

          {/* Academic Structure Tips (Hidden in strict Exam Mode) */}
          {!workspace.examMode ? (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Band 8.0+ Planning Guidance
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4 leading-relaxed">
                {activePrompt.planningTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Planning guidance and spell-check are hidden in Exam Mode.</span>
            </div>
          )}
        </section>

        {/* Right Pane: Smart Academic Editor */}
        <section
          aria-label="Academic Writing smart editor"
          className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden"
        >
          {/* Editor Toolbar: Word Count Status + Spell-Check Toggle + Clear Draft */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/50">
            <div className="flex items-center gap-3">
              <div
                data-testid="writing-word-counter"
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold tabular-nums ${
                  wordStatus.status === 'met'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {wordStatus.status === 'met' && (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {wordStatus.wordCount} / {activePrompt.minWords} words
                </span>
              </div>

              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                {wordStatus.status === 'met'
                  ? 'Minimum length reached'
                  : `${wordStatus.remaining} more words to reach minimum`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Spell-Check Toggle (Disabled when Exam Mode is ON) */}
              <button
                type="button"
                role="switch"
                aria-checked={effectiveSpellCheck}
                disabled={workspace.examMode}
                onClick={handleToggleSpellCheck}
                title={
                  workspace.examMode
                    ? 'Spell-check is locked OFF in Exam Mode'
                    : 'Toggle browser spell-check'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                  effectiveSpellCheck
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                }`}
              >
                <SpellCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {workspace.examMode
                    ? 'Spell-Check Locked Off'
                    : effectiveSpellCheck
                      ? 'Spell-Check On'
                      : 'Spell-Check Off'}
                </span>
              </button>

              {!confirmClearDraft ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearDraft(true)}
                  disabled={activeDraft.essayText.length === 0}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <Eraser className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearCurrentDraft}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearDraft(false)}
                    className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Slim Word Progress Bar */}
          <div className="h-1 bg-slate-100 dark:bg-slate-800 w-full">
            <div
              className={`h-full transition-all duration-300 ${
                wordStatus.status === 'met'
                  ? 'bg-emerald-600 dark:bg-emerald-400'
                  : 'bg-navy-800 dark:bg-sky-500'
              }`}
              style={{ width: `${wordStatus.percentOfMinimum}%` }}
            />
          </div>

          {/* Distraction-Free Academic Essay Textarea */}
          <div className="p-5 flex-1">
            <label htmlFor="writing-essay-editor" className="sr-only">
              Write your {activeTaskId === 'task1' ? 'Task 1 report' : 'Task 2 essay'} here
            </label>
            <textarea
              id="writing-essay-editor"
              data-testid="writing-essay-textarea"
              value={activeDraft.essayText}
              onChange={(e) => handleChangeEssay(e.target.value)}
              spellCheck={effectiveSpellCheck}
              autoCorrect={effectiveSpellCheck ? 'on' : 'off'}
              autoCapitalize="sentences"
              rows={17}
              placeholder={
                activeTaskId === 'task1'
                  ? 'Begin your Academic Task 1 report here. Remember to paraphrase the prompt, provide a clear overview of the main trends or stages, and support key comparisons with accurate data...'
                  : 'Begin your Academic Task 2 essay here. Present a clear thesis in your introduction, develop well-supported body paragraphs, and synthesise your argument in the conclusion...'
              }
              className="w-full min-h-[380px] resize-y bg-transparent text-sm sm:text-[15px] leading-7 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Footer Auto-Save Status Bar */}
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {lastSavedTimeLabel
                  ? `Draft auto-saved locally at ${lastSavedTimeLabel}`
                  : 'Drafts auto-save locally as you type'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setEvalTab('ai')}
              className="inline-flex items-center gap-1.5 font-semibold text-navy-800 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Evaluate with AI Examiner</span>
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Evaluation Studio: Self-Assessment Rubric vs AI Examiner Feedback */}
      <section
        aria-label="Structured writing evaluation studio"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
      >
        <div
          role="tablist"
          aria-label="Evaluation mode"
          className="px-5 pt-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={evalTab === 'rubric'}
            onClick={() => setEvalTab('rubric')}
            className={`pb-3.5 inline-flex items-center gap-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              evalTab === 'rubric'
                ? 'border-navy-900 dark:border-sky-400 text-navy-950 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Official IELTS Rubric Self-Assessment</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={evalTab === 'model'}
            onClick={() => setEvalTab('model')}
            className={`pb-3.5 inline-flex items-center gap-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              evalTab === 'model'
                ? 'border-navy-900 dark:border-sky-400 text-navy-950 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BookOpenCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Band 8.5+ Model Answer</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={evalTab === 'ai'}
            onClick={() => setEvalTab('ai')}
            className={`pb-3.5 inline-flex items-center gap-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              evalTab === 'ai'
                ? 'border-navy-900 dark:border-sky-400 text-navy-950 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>AI Examiner Feedback</span>
          </button>
        </div>

        <div className="p-5">
          {evalTab === 'rubric' ? (
            <WritingRubricPanel
              taskId={activeTaskId}
              checkedIds={activeDraft.checkedDescriptorIds}
              rubricBands={activeDraft.rubricBands}
              targetBand={targetBand}
              justSavedMessage={savedNotice}
              onToggleCheck={handleToggleChecklistItem}
              onChangeCriterionBand={handleChangeCriterionBand}
              onLogSelfAssessment={(band) =>
                handleLogWritingScore(band, 'Rubric')
              }
            />
          ) : evalTab === 'model' ? (
            <div className="space-y-4" data-testid="writing-sample-model-panel">
              {workspace.examMode ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <Lock className="w-4 h-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>
                    Reference Band 8.5+ model answers are locked while Exam Mode is enabled. Turn off Exam Mode above to inspect model essays and capture academic vocabulary.
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-slate-950 dark:text-white">
                        Band 8.5+ Reference Model Answer — {activePrompt.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Highlight any academic word or collocation below and click “Add to Vocab Bank” to save it with its context sentence.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSampleModelVocab}
                      data-testid="writing-add-vocab-btn"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Add to Vocab Bank</span>
                    </button>
                  </div>

                  {modelVocabMessage && (
                    <div
                      role="status"
                      data-testid="writing-vocab-feedback"
                      className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{modelVocabMessage}</span>
                    </div>
                  )}

                  {modelVocabHint && (
                    <p
                      role="status"
                      className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300"
                    >
                      {modelVocabHint}
                    </p>
                  )}

                  <article
                    ref={sampleModelRef}
                    data-testid="writing-sample-model-body"
                    className="space-y-4 text-[15px] leading-7 text-slate-800 dark:text-slate-200 max-w-4xl"
                  >
                    {activePrompt.sampleBand85ModelAnswer
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean)
                      .map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                  </article>
                </>
              )}
            </div>
          ) : (
            <WritingAiFeedbackPanel
              taskId={activeTaskId}
              wordCount={wordStatus.wordCount}
              minWords={activePrompt.minWords}
              targetBand={targetBand}
              feedback={activeDraft.aiFeedback}
              isEvaluating={isEvaluatingAi}
              errorMessage={aiError}
              justSavedMessage={savedNotice}
              onRequestEvaluation={handleRequestAiEvaluation}
              onLogAiBand={(band) => handleLogWritingScore(band, 'AI Examiner')}
              onAddVocabFromModelAnswer={(payload) =>
                onQuickAddVocab({
                  ...payload,
                  skill: 'writing',
                })
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}
