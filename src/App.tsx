import { useEffect, useMemo, useState } from 'react';
import type {
  NavSection,
  SkillId,
  SrsRating,
  StudyState,
  TestAttempt,
  ThemeMode,
  VocabItem,
} from './types/ielts';
import {
  applySrsReviewRating,
  buildFullBackupPayload,
  parseAndValidateBackupJson,
} from './utils/learningAnalytics';
import {
  FULL_MOCK_TOTAL_SECONDS,
  calculateOverallBand,
  computeStreakUpdate,
  getLocalDateIso,
  getSkillLatestBands,
} from './utils/ieltsScoring';
import {
  createEmptyStudyState,
  createInitialStudyState,
  loadStudyState,
  loadThemeMode,
  saveStudyState,
  saveThemeMode,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { AcademicReadingModule } from './components/AcademicReadingModule';
import { ListeningModule } from './components/ListeningModule';
import { AcademicWritingModule } from './components/AcademicWritingModule';
import { SpeakingSimulatorModule } from './components/SpeakingSimulatorModule';
import { MockTestView } from './components/MockTestView';
import { LogScoreModal } from './components/LogScoreModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { clearReadingWorkspaces } from './utils/readingStorage';
import { clearListeningWorkspace } from './utils/listeningStorage';
import { clearWritingWorkspace } from './utils/writingStorage';
import { clearSpeakingWorkspace } from './utils/speakingStorage';

export default function App() {
  const [state, setState] = useState<StudyState>(() => loadStudyState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalDefaultType, setLogModalDefaultType] = useState<
    SkillId | 'full_mock'
  >('reading');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [readingResetSignal, setReadingResetSignal] = useState(0);

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  // Persist study state automatically to localStorage
  useEffect(() => {
    saveStudyState(state);
  }, [state]);

  // Live 1-second tick for Full Mock Test Mode countdown
  useEffect(() => {
    if (!state.mockTimer.isRunning) return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (!prev.mockTimer.isRunning) return prev;
        if (prev.mockTimer.remainingSeconds <= 1) {
          return {
            ...prev,
            mockTimer: {
              ...prev.mockTimer,
              remainingSeconds: 0,
              isRunning: false,
            },
          };
        }
        return {
          ...prev,
          mockTimer: {
            ...prev.mockTimer,
            remainingSeconds: prev.mockTimer.remainingSeconds - 1,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.mockTimer.isRunning]);

  const skillBands = useMemo(
    () => getSkillLatestBands(state.testHistory),
    [state.testHistory],
  );

  const overallBand = useMemo(
    () => calculateOverallBand(skillBands),
    [skillBands],
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeTargetBand = (targetBand: number) => {
    setState((prev) => ({ ...prev, targetBand }));
  };

  const applyTodayStudyCheckIn = (prev: StudyState): StudyState => {
    const todayIso = getLocalDateIso();
    const updated = computeStreakUpdate(
      prev.lastStudyDate,
      prev.studyStreak,
      todayIso,
    );
    const nextDates = prev.studyDates.includes(todayIso)
      ? prev.studyDates
      : [...prev.studyDates, todayIso].slice(-30);

    return {
      ...prev,
      studyStreak: updated.streak,
      lastStudyDate: updated.lastDate,
      studyDates: nextDates,
    };
  };

  const handleCheckInToday = () => {
    setState((prev) => applyTodayStudyCheckIn(prev));
  };

  const handleSaveAttempt = (attempt: Omit<TestAttempt, 'id'>) => {
    const newAttempt: TestAttempt = {
      ...attempt,
      id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setState((prev) => {
      const withStreak = applyTodayStudyCheckIn(prev);
      return {
        ...withStreak,
        testHistory: [newAttempt, ...withStreak.testHistory],
      };
    });
  };

  const handleDeleteAttempt = (id: string) => {
    setState((prev) => ({
      ...prev,
      testHistory: prev.testHistory.filter((item) => item.id !== id),
    }));
  };

  const handleAddWord = (item: Omit<VocabItem, 'id'>) => {
    const newItem: VocabItem = {
      ...item,
      id: `vocab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setState((prev) => ({
      ...prev,
      vocabularyBank: [newItem, ...prev.vocabularyBank],
    }));
  };

  const handleQuickAddVocab = (payload: {
    word: string;
    contextSentence: string;
    skill: SkillId;
    sourceContext: string;
  }): { added: boolean; message: string } => {
    const normalized = payload.word.trim().toLowerCase();
    const exists = state.vocabularyBank.some(
      (item) => item.word.trim().toLowerCase() === normalized,
    );
    if (exists) {
      return {
        added: false,
        message: `“${payload.word}” is already in your Vocabulary Bank.`,
      };
    }

    const todayIso = getLocalDateIso();
    const formattedWord =
      payload.word.charAt(0).toUpperCase() + payload.word.slice(1);
    const isPhrase = payload.word.trim().includes(' ');

    const newItem: VocabItem = {
      id: `vocab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      word: formattedWord,
      partOfSpeech: isPhrase ? 'Phrase' : 'Noun',
      definition: `Captured from ${payload.sourceContext} — review meaning and usage in context.`,
      example: payload.contextSentence,
      skill: payload.skill,
      bandLevel: 8.0,
      mastered: false,
      addedDate: todayIso,
      sourceContext: payload.sourceContext,
      srsIntervalDays: 0,
      srsRepetitions: 0,
      srsEaseFactor: 2.5,
      nextReviewDate: todayIso,
    };

    setState((prev) => ({
      ...prev,
      vocabularyBank: [newItem, ...prev.vocabularyBank],
    }));

    return {
      added: true,
      message: `Added “${formattedWord}” with context sentence to your Vocab Bank.`,
    };
  };

  const handleReviewSrsWord = (id: string, rating: SrsRating) => {
    const todayIso = getLocalDateIso();
    setState((prev) => {
      const withStreak = applyTodayStudyCheckIn(prev);
      return {
        ...withStreak,
        vocabularyBank: withStreak.vocabularyBank.map((item) =>
          item.id === id ? applySrsReviewRating(item, rating, todayIso) : item,
        ),
      };
    });
  };

  const handleToggleMastered = (id: string) => {
    setState((prev) => ({
      ...prev,
      vocabularyBank: prev.vocabularyBank.map((item) =>
        item.id === id ? { ...item, mastered: !item.mastered } : item,
      ),
    }));
  };

  const handleDeleteWord = (id: string) => {
    setState((prev) => ({
      ...prev,
      vocabularyBank: prev.vocabularyBank.filter((item) => item.id !== id),
    }));
  };

  const handleExportBackup = () => {
    const readJsonKey = (key: string): unknown => {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : undefined;
      } catch {
        return undefined;
      }
    };

    const payload = buildFullBackupPayload(state, theme, {
      reading: readJsonKey('meridian_ielts_reading_v1'),
      listening: readJsonKey('meridian_ielts_listening_v1'),
      writing: readJsonKey('meridian_ielts_writing_v1'),
      speaking: readJsonKey('meridian_ielts_speaking_v1'),
    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meridian-ielts-backup-${getLocalDateIso()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportBackup = (
    rawJson: string,
  ): { ok: boolean; message: string } => {
    const parsed = parseAndValidateBackupJson(rawJson);
    if (!parsed.ok) {
      return { ok: false, message: parsed.error };
    }

    const { backup } = parsed;
    const writeJsonKey = (key: string, val: unknown) => {
      try {
        if (val !== undefined) {
          window.localStorage.setItem(key, JSON.stringify(val));
        }
      } catch {
        // Ignore storage quota errors
      }
    };

    if (backup.workspaces) {
      writeJsonKey('meridian_ielts_reading_v1', backup.workspaces.reading);
      writeJsonKey('meridian_ielts_listening_v1', backup.workspaces.listening);
      writeJsonKey('meridian_ielts_writing_v1', backup.workspaces.writing);
      writeJsonKey('meridian_ielts_speaking_v1', backup.workspaces.speaking);
    }

    setState(backup.studyState);
    setTheme(backup.theme);
    setReadingResetSignal((n) => n + 1);

    return {
      ok: true,
      message: `Progress restored: ${backup.studyState.testHistory.length} assessments and ${backup.studyState.vocabularyBank.length} vocabulary cards loaded.`,
    };
  };

  const handleStartPauseMock = () => {
    setState((prev) => {
      const nextRunning = !prev.mockTimer.isRunning;
      const base = nextRunning ? applyTodayStudyCheckIn(prev) : prev;
      return {
        ...base,
        mockTimer: {
          ...base.mockTimer,
          isRunning: nextRunning,
          startedAtIso:
            base.mockTimer.startedAtIso ?? new Date().toISOString(),
        },
      };
    });
  };

  const handleResetMock = () => {
    setState((prev) => ({
      ...prev,
      mockTimer: {
        remainingSeconds: FULL_MOCK_TOTAL_SECONDS,
        isRunning: false,
        activeSection: 'listening',
        startedAtIso: null,
      },
    }));
  };

  const handleSelectMockSection = (section: SkillId) => {
    setState((prev) => ({
      ...prev,
      mockTimer: {
        ...prev.mockTimer,
        activeSection: section,
      },
    }));
  };

  const handleOpenLogModal = (defaultType: SkillId | 'full_mock' = 'reading') => {
    setLogModalDefaultType(defaultType);
    setLogModalOpen(true);
  };

  const handleRestoreDemo = () => {
    clearReadingWorkspaces();
    clearListeningWorkspace();
    clearWritingWorkspace();
    clearSpeakingWorkspace();
    setReadingResetSignal((n) => n + 1);
    setState(createInitialStudyState());
  };

  const handleClearAll = () => {
    clearReadingWorkspaces();
    clearListeningWorkspace();
    clearWritingWorkspace();
    clearSpeakingWorkspace();
    setReadingResetSignal((n) => n + 1);
    setState(createEmptyStudyState());
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        overallBand={overallBand}
        targetBand={state.targetBand}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenResetModal={() => setResetModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectSection={setActiveSection}
        />

        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 ${
            activeSection === 'reading' ||
            activeSection === 'listening' ||
            activeSection === 'writing' ||
            activeSection === 'speaking'
              ? 'max-w-7xl py-6'
              : 'max-w-6xl py-8'
          }`}
        >
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              overallBand={overallBand}
              skillBands={skillBands}
              onChangeTargetBand={handleChangeTargetBand}
              onCheckInToday={handleCheckInToday}
              onNavigate={setActiveSection}
              onOpenLogModal={() => handleOpenLogModal('reading')}
              onDeleteAttempt={handleDeleteAttempt}
              onAddWord={handleAddWord}
              onToggleMastered={handleToggleMastered}
              onReviewSrsWord={handleReviewSrsWord}
              onDeleteWord={handleDeleteWord}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
            />
          )}

          {activeSection === 'listening' && (
            <ListeningModule
              targetBand={state.targetBand}
              resetSignal={readingResetSignal}
              onRecordListeningAttempt={handleSaveAttempt}
            />
          )}

          {activeSection === 'reading' && (
            <AcademicReadingModule
              targetBand={state.targetBand}
              resetSignal={readingResetSignal}
              onRecordReadingAttempt={handleSaveAttempt}
              onQuickAddVocab={handleQuickAddVocab}
            />
          )}

          {activeSection === 'writing' && (
            <AcademicWritingModule
              targetBand={state.targetBand}
              resetSignal={readingResetSignal}
              onRecordWritingAttempt={handleSaveAttempt}
              onQuickAddVocab={handleQuickAddVocab}
            />
          )}

          {activeSection === 'speaking' && (
            <SpeakingSimulatorModule
              targetBand={state.targetBand}
              resetSignal={readingResetSignal}
              onRecordSpeakingAttempt={handleSaveAttempt}
            />
          )}

          {activeSection === 'mock' && (
            <MockTestView
              timer={state.mockTimer}
              onStartPause={handleStartPauseMock}
              onResetTimer={handleResetMock}
              onSelectMockSection={handleSelectMockSection}
              onOpenFullMockLog={() => handleOpenLogModal('full_mock')}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Meridian IELTS Academic Self-Study Platform</span>
            <span>All progress saved locally in browser storage</span>
          </div>
        </footer>
      </div>

      <LogScoreModal
        key={`${logModalDefaultType}-${logModalOpen}`}
        isOpen={logModalOpen}
        defaultType={logModalDefaultType}
        onClose={() => setLogModalOpen(false)}
        onSaveAttempt={handleSaveAttempt}
      />

      <ResetConfirmModal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onRestoreDemo={handleRestoreDemo}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
