import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Eye,
  Layers,
  List,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { SkillId, SrsRating, VocabItem } from '../types/ielts';
import { getLocalDateIso } from '../utils/ieltsScoring';
import {
  isVocabDueForReview,
  previewSrsIntervalLabel,
} from '../utils/learningAnalytics';

interface VocabularyBankSectionProps {
  items: VocabItem[];
  onAddWord: (item: Omit<VocabItem, 'id'>) => void;
  onToggleMastered: (id: string) => void;
  onReviewSrsWord: (id: string, rating: SrsRating) => void;
  onDeleteWord: (id: string) => void;
}

const SKILL_FILTERS: Array<{ id: 'all' | SkillId; label: string }> = [
  { id: 'all', label: 'All Skills' },
  { id: 'listening', label: 'Listening' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'speaking', label: 'Speaking' },
];

const SKILL_NAMES: Record<SkillId, string> = {
  listening: 'Listening',
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
};

export function VocabularyBankSection({
  items,
  onAddWord,
  onToggleMastered,
  onReviewSrsWord,
  onDeleteWord,
}: VocabularyBankSectionProps) {
  const [viewMode, setViewMode] = useState<'list' | 'flashcards'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState<'all' | SkillId>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // SRS Flashcard Deck state
  const [cardRevealed, setCardRevealed] = useState(false);
  const [practiceAllMode, setPracticeAllMode] = useState(false);
  const [practiceCursor, setPracticeCursor] = useState(0);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);

  // Add Word form state
  const [word, setWord] = useState('');
  const [partOfSpeech, setPartOfSpeech] =
    useState<VocabItem['partOfSpeech']>('Verb');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [skill, setSkill] = useState<SkillId>('writing');
  const [bandLevel, setBandLevel] = useState<number>(7.5);
  const [formError, setFormError] = useState<string | null>(null);

  const todayIso = getLocalDateIso();
  const masteredCount = items.filter((item) => item.mastered).length;

  const dueCards = useMemo(
    () => items.filter((item) => isVocabDueForReview(item, todayIso)),
    [items, todayIso],
  );

  const activeDeck = practiceAllMode ? items : dueCards;
  const activeCard =
    activeDeck.length > 0
      ? activeDeck[practiceCursor % activeDeck.length]
      : null;

  const filteredItems = items.filter((item) => {
    const matchesSkill = skillFilter === 'all' || item.skill === skillFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.word.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q) ||
      item.example.toLowerCase().includes(q);
    return matchesSkill && matchesQuery;
  });

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanWord = word.trim();
    const cleanDef = definition.trim();
    if (!cleanWord || !cleanDef) {
      setFormError('Both the academic term and its definition are required.');
      return;
    }

    onAddWord({
      word: cleanWord,
      partOfSpeech,
      definition: cleanDef,
      example: example.trim(),
      skill,
      bandLevel,
      mastered: false,
      addedDate: todayIso,
      srsIntervalDays: 0,
      srsRepetitions: 0,
      srsEaseFactor: 2.5,
      nextReviewDate: todayIso,
    });

    setWord('');
    setDefinition('');
    setExample('');
    setFormError(null);
    setShowAddForm(false);
  };

  const handleRateCard = (rating: SrsRating) => {
    if (!activeCard) return;
    onReviewSrsWord(activeCard.id, rating);
    setCardRevealed(false);
    setSessionReviewedCount((c) => c + 1);
    if (practiceAllMode) {
      setPracticeCursor((c) => c + 1);
    }
  };

  return (
    <section
      aria-labelledby="vocab-bank-heading"
      data-testid="vocab-bank-section"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2
            id="vocab-bank-heading"
            className="font-serif text-xl font-semibold text-slate-900 dark:text-white"
          >
            Academic Vocabulary Bank &amp; SRS Deck
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {items.length} saved {items.length === 1 ? 'entry' : 'entries'} ·{' '}
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              {masteredCount} mastered
            </span>{' '}
            ·{' '}
            <span className="font-semibold text-navy-800 dark:text-sky-400">
              {dueCards.length} due for SRS review
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Toggle: Word List vs SRS Flashcards */}
          <div
            role="tablist"
            aria-label="Vocabulary Bank view mode"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Word List</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'flashcards'}
              onClick={() => {
                setViewMode('flashcards');
                setCardRevealed(false);
                setPracticeAllMode(false);
                setPracticeCursor(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'flashcards'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>SRS Flashcards ({dueCards.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setViewMode('list');
              setShowAddForm((prev) => !prev);
            }}
            aria-expanded={showAddForm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{showAddForm ? 'Close Form' : 'Add Entry'}</span>
          </button>
        </div>
      </div>

      {/* SRS FLASHCARD REVIEW MODE */}
      {viewMode === 'flashcards' ? (
        <div className="mt-6 space-y-5" data-testid="srs-flashcard-deck">
          {items.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No flashcards in your deck yet.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highlight any word in an Academic Reading passage or Writing model answer and click “Add to Vocab Bank”.
              </p>
            </div>
          ) : !activeCard ? (
            <div className="py-10 px-6 text-center space-y-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20">
              <p className="font-serif text-lg font-semibold text-emerald-800 dark:text-emerald-300">
                All due SRS flashcards reviewed for today
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                You reviewed {sessionReviewedCount}{' '}
                {sessionReviewedCount === 1 ? 'card' : 'cards'} this session. Cards will reappear automatically on their scheduled dates.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPracticeAllMode(true);
                  setPracticeCursor(0);
                  setCardRevealed(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Practice All {items.length} Cards Again</span>
              </button>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-4">
              {/* Deck Progress Strip */}
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  {practiceAllMode
                    ? `Practice Deck · Card ${(practiceCursor % activeDeck.length) + 1} of ${activeDeck.length}`
                    : `Due Queue · ${dueCards.length} remaining`}
                </span>
                <span>Reviewed this session: {sessionReviewedCount}</span>
              </div>

              {/* Flashcard Surface */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium">
                    {activeCard.partOfSpeech} · {SKILL_NAMES[activeCard.skill]} · Band{' '}
                    <span className="font-mono tabular-nums">
                      {activeCard.bandLevel.toFixed(1)}
                    </span>
                  </span>
                  {activeCard.sourceContext && (
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                      {activeCard.sourceContext}
                    </span>
                  )}
                </div>

                <div className="text-center py-3">
                  <h3
                    data-testid="srs-active-word"
                    className="font-serif text-3xl sm:text-4xl font-semibold text-slate-950 dark:text-white tracking-tight"
                  >
                    {activeCard.word}
                  </h3>
                </div>

                {!cardRevealed ? (
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setCardRevealed(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold transition-colors"
                    >
                      <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Reveal Context &amp; Meaning</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="space-y-2 text-center">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                        {activeCard.definition}
                      </p>
                      {activeCard.example && (
                        <p className="text-xs italic text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto">
                          &ldquo;{activeCard.example}&rdquo;
                        </p>
                      )}
                    </div>

                    {/* Spaced Repetition Rating Buttons: Hard / Good / Easy */}
                    <div className="pt-3 grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => handleRateCard('hard')}
                        data-testid="srs-rate-hard"
                        className="px-3 py-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 text-center transition-colors"
                      >
                        <span className="block text-xs font-semibold text-amber-900 dark:text-amber-300">
                          Hard
                        </span>
                        <span className="block mt-0.5 text-[11px] font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                          {previewSrsIntervalLabel(activeCard, 'hard', todayIso)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRateCard('good')}
                        data-testid="srs-rate-good"
                        className="px-3 py-2.5 rounded-lg border border-navy-300 dark:border-sky-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-center transition-colors"
                      >
                        <span className="block text-xs font-semibold text-navy-900 dark:text-sky-300">
                          Good
                        </span>
                        <span className="block mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {previewSrsIntervalLabel(activeCard, 'good', todayIso)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRateCard('easy')}
                        data-testid="srs-rate-easy"
                        className="px-3 py-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/50 text-center transition-colors"
                      >
                        <span className="block text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                          Easy
                        </span>
                        <span className="block mt-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {previewSrsIntervalLabel(activeCard, 'easy', todayIso)}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="mt-5 pb-6 border-b border-slate-200 dark:border-slate-800 space-y-4"
            >
              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2"
                >
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="vocab-word-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Academic Term
                  </label>
                  <input
                    id="vocab-word-input"
                    type="text"
                    placeholder="e.g., Ubiquitous"
                    value={word}
                    onChange={(e) => {
                      setWord(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vocab-pos-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Part of Speech
                  </label>
                  <select
                    id="vocab-pos-select"
                    value={partOfSpeech}
                    onChange={(e) =>
                      setPartOfSpeech(
                        e.target.value as VocabItem['partOfSpeech'],
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Noun">Noun</option>
                    <option value="Verb">Verb</option>
                    <option value="Adjective">Adjective</option>
                    <option value="Adverb">Adverb</option>
                    <option value="Phrase">Academic Phrase</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="vocab-skill-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Primary Skill
                  </label>
                  <select
                    id="vocab-skill-select"
                    value={skill}
                    onChange={(e) => setSkill(e.target.value as SkillId)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="writing">Writing</option>
                    <option value="reading">Reading</option>
                    <option value="listening">Listening</option>
                    <option value="speaking">Speaking</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label
                    htmlFor="vocab-def-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Concise Definition
                  </label>
                  <input
                    id="vocab-def-input"
                    type="text"
                    placeholder="Clear academic meaning in English"
                    value={definition}
                    onChange={(e) => {
                      setDefinition(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vocab-band-select"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Target Band
                  </label>
                  <select
                    id="vocab-band-select"
                    value={bandLevel}
                    onChange={(e) => setBandLevel(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  >
                    {[6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((b) => (
                      <option key={b} value={b}>
                        Band {b.toFixed(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="vocab-example-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Academic Context Sentence (Optional)
                </label>
                <input
                  id="vocab-example-input"
                  type="text"
                  placeholder="e.g., Digital learning tools have become ubiquitous in modern universities."
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormError(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 rounded-lg transition-colors"
                >
                  Save Word
                </button>
              </div>
            </form>
          )}

          {/* Search & Skill Filter Controls */}
          <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search vocabulary bank"
                placeholder="Search terms, definitions, or context..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-700 dark:focus:ring-navy-400"
              />
            </div>

            <div
              role="group"
              aria-label="Filter vocabulary by IELTS skill"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg"
            >
              {SKILL_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSkillFilter(f.id)}
                  aria-pressed={skillFilter === f.id}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    skillFilter === f.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vocabulary List */}
          <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {items.length === 0
                    ? 'Your vocabulary bank is currently empty.'
                    : 'No vocabulary entries match your current filter.'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {items.length === 0
                    ? 'Highlight words in Reading passages or Writing model answers to build your SRS deck.'
                    : 'Clear your search query or switch skill filter to view all saved words.'}
                </p>
              </div>
            ) : (
              filteredItems.map((item) => {
                const due = isVocabDueForReview(item, todayIso);
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="text-base font-semibold text-slate-900 dark:text-white">
                          {item.word}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {item.partOfSpeech} · {SKILL_NAMES[item.skill]} · Band{' '}
                          <span className="font-mono tabular-nums">
                            {item.bandLevel.toFixed(1)}
                          </span>
                          {' · '}
                          <span
                            className={`font-mono ${
                              due
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {due
                              ? 'Due today'
                              : `Next review ${item.nextReviewDate}`}
                          </span>
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.definition}
                      </p>
                      {item.example && (
                        <p className="text-xs italic text-slate-500 dark:text-slate-400">
                          &ldquo;{item.example}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleMastered(item.id)}
                        aria-label={
                          item.mastered
                            ? `Mark "${item.word}" as reviewing`
                            : `Mark "${item.word}" as mastered`
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                          item.mastered
                            ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {item.mastered && (
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{item.mastered ? 'Mastered' : 'Mark Mastered'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteWord(item.id)}
                        aria-label={`Delete "${item.word}" from vocabulary bank`}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </section>
  );
}
