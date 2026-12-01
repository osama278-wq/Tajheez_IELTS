import { useRef, useState, type FormEvent } from 'react';
import {
  BookmarkPlus,
  Check,
  Highlighter,
  StickyNote,
  Trash2,
  X,
  Plus,
} from 'lucide-react';
import type {
  HighlightColor,
  ReadingPassage,
  StudyNote,
  TextHighlight,
} from '../types/reading';
import {
  HIGHLIGHT_COLOR_CLASSES,
  countPassageWords,
  splitParagraphByHighlights,
} from '../utils/readingGrading';
import { extractContextSentence } from '../utils/learningAnalytics';

interface ReadingPassagePaneProps {
  passage: ReadingPassage;
  highlights: TextHighlight[];
  notes: StudyNote[];
  focusedParagraphId: string | null;
  onAddHighlight: (highlight: Omit<TextHighlight, 'id'>) => void;
  onRemoveHighlight: (id: string) => void;
  onClearHighlights: () => void;
  onAddNote: (note: Omit<StudyNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (id: string) => void;
  onAddVocabFromSelection?: (payload: {
    word: string;
    contextSentence: string;
    sourceContext: string;
  }) => { added: boolean; message: string };
  paragraphRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}

const COLOR_OPTIONS: Array<{ id: HighlightColor; label: string; swatch: string }> = [
  { id: 'amber', label: 'Amber', swatch: 'bg-amber-300 dark:bg-amber-500' },
  { id: 'emerald', label: 'Emerald', swatch: 'bg-emerald-300 dark:bg-emerald-500' },
  { id: 'sky', label: 'Sky', swatch: 'bg-sky-300 dark:bg-sky-500' },
];

function computeSelectionOffsets(
  paragraphEl: HTMLElement,
  range: Range,
): { start: number; end: number; text: string } | null {
  if (!paragraphEl.contains(range.startContainer) || !paragraphEl.contains(range.endContainer)) {
    return null;
  }
  const text = range.toString();
  if (!text.trim()) return null;

  const preRange = document.createRange();
  preRange.selectNodeContents(paragraphEl);
  preRange.setEnd(range.startContainer, range.startOffset);
  const start = preRange.toString().length;
  const end = start + text.length;

  if (end <= start) return null;
  return { start, end, text: text.trim() };
}

export function ReadingPassagePane({
  passage,
  highlights,
  notes,
  focusedParagraphId,
  onAddHighlight,
  onRemoveHighlight,
  onClearHighlights,
  onAddNote,
  onDeleteNote,
  onAddVocabFromSelection,
  paragraphRefs,
}: ReadingPassagePaneProps) {
  const [activeColor, setActiveColor] = useState<HighlightColor>('amber');
  const [selectionHint, setSelectionHint] = useState<string | null>(null);
  const [vocabFeedback, setVocabFeedback] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteParagraphId, setNoteParagraphId] = useState<string>('A');
  const [noteQuote, setNoteQuote] = useState<string>('');
  const [noteBody, setNoteBody] = useState<string>('');
  const [noteError, setNoteError] = useState<string | null>(null);

  const textContainerRefs = useRef<Record<string, HTMLParagraphElement | null>>({});

  const wordCount = countPassageWords(passage);

  const captureCurrentSelection = (): {
    paragraphId: string;
    start: number;
    end: number;
    text: string;
  } | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      return null;
    }
    const range = selection.getRangeAt(0);
    for (const para of passage.paragraphs) {
      const el = textContainerRefs.current[para.id];
      if (!el) continue;
      const offsets = computeSelectionOffsets(el, range);
      if (offsets) {
        return {
          paragraphId: para.id,
          ...offsets,
        };
      }
    }
    return null;
  };

  const handleHighlightSelection = () => {
    const captured = captureCurrentSelection();
    if (!captured) {
      setSelectionHint('Select text inside a single paragraph first, then click Highlight.');
      return;
    }
    onAddHighlight({
      paragraphId: captured.paragraphId,
      start: captured.start,
      end: captured.end,
      text: captured.text,
      color: activeColor,
    });
    window.getSelection()?.removeAllRanges();
    setSelectionHint(null);
  };

  const handleAddSelectionToVocab = () => {
    const captured = captureCurrentSelection();
    if (!captured) {
      setVocabFeedback(null);
      setSelectionHint(
        'Highlight a word or academic phrase inside a paragraph first, then click Add to Vocab Bank.',
      );
      return;
    }

    const cleanedWord = captured.text
      .replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '')
      .trim();

    if (!cleanedWord || cleanedWord.split(/\s+/).length > 6) {
      setVocabFeedback(null);
      setSelectionHint(
        'Select a single word or short academic phrase (up to 6 words) to save to your Vocabulary Bank.',
      );
      return;
    }

    const para = passage.paragraphs.find((p) => p.id === captured.paragraphId);
    const contextSentence = extractContextSentence(
      para?.text ?? captured.text,
      cleanedWord,
    );

    if (onAddVocabFromSelection) {
      const result = onAddVocabFromSelection({
        word: cleanedWord,
        contextSentence,
        sourceContext: `${passage.shortLabel} · Para ${captured.paragraphId}`,
      });
      setVocabFeedback(result.message);
      window.setTimeout(() => setVocabFeedback(null), 4500);
    }

    window.getSelection()?.removeAllRanges();
    setSelectionHint(null);
  };

  const handleQuoteToNote = () => {
    const captured = captureCurrentSelection();
    if (captured) {
      setNoteParagraphId(captured.paragraphId);
      setNoteQuote(captured.text.slice(0, 180));
      window.getSelection()?.removeAllRanges();
    }
    setNotesOpen(true);
    setSelectionHint(null);
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteBody.trim();
    if (!trimmed) {
      setNoteError('Enter a brief study note before saving.');
      return;
    }
    onAddNote({
      paragraphId: noteParagraphId,
      quote: noteQuote.trim() || undefined,
      body: trimmed,
    });
    setNoteQuote('');
    setNoteBody('');
    setNoteError(null);
  };

  return (
    <section
      aria-label="Academic reading passage"
      className="min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col lg:h-[calc(100vh-14.5rem)] lg:min-h-[540px] overflow-hidden"
    >
      {/* Sticky Annotation & Notes Toolbar */}
      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Highlight color"
            className="inline-flex items-center gap-1.5 pr-1"
          >
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActiveColor(opt.id)}
                aria-label={`Select ${opt.label} highlight color`}
                aria-pressed={activeColor === opt.id}
                className={`w-5 h-5 rounded-full ${opt.swatch} transition-transform ${
                  activeColor === opt.id
                    ? 'ring-2 ring-offset-2 ring-navy-900 dark:ring-white dark:ring-offset-slate-900 scale-105'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleHighlightSelection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Highlighter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Highlight</span>
          </button>

          {onAddVocabFromSelection && (
            <button
              type="button"
              onClick={handleAddSelectionToVocab}
              data-testid="reading-add-vocab-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Add to Vocab Bank</span>
            </button>
          )}

          {highlights.length > 0 && (
            <button
              type="button"
              onClick={onClearHighlights}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0"
            >
              Clear ({highlights.length})
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleQuoteToNote}
          aria-expanded={notesOpen}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            notesOpen
              ? 'border-navy-800 dark:border-navy-400 bg-navy-900 dark:bg-navy-700 text-white'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
          }`}
        >
          <StickyNote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Notes ({notes.length})</span>
        </button>
      </div>

      {vocabFeedback && (
        <div
          role="status"
          data-testid="reading-vocab-feedback"
          className="px-5 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-300 shrink-0"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{vocabFeedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setVocabFeedback(null)}
            aria-label="Dismiss vocabulary notice"
            className="p-0.5 rounded hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {selectionHint && (
        <div
          role="status"
          className="px-5 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200 shrink-0"
        >
          <span>{selectionHint}</span>
          <button
            type="button"
            onClick={() => setSelectionHint(null)}
            aria-label="Dismiss selection notice"
            className="p-0.5 rounded hover:bg-amber-200/50 dark:hover:bg-amber-900/50"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Collapsible Study Notes Drawer */}
      {notesOpen && (
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-4 shrink-0 max-h-72 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Passage Study Notes
            </h3>
            <button
              type="button"
              onClick={() => setNotesOpen(false)}
              aria-label="Close study notes panel"
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Hide
            </button>
          </div>

          <form onSubmit={handleNoteSubmit} className="space-y-2.5">
            {noteError && (
              <p role="alert" className="text-xs text-red-700 dark:text-red-400 font-medium">
                {noteError}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <label className="sr-only" htmlFor="note-paragraph-select">
                Paragraph reference
              </label>
              <select
                id="note-paragraph-select"
                value={noteParagraphId}
                onChange={(e) => setNoteParagraphId(e.target.value)}
                className="sm:w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
              >
                {passage.paragraphs.map((p) => (
                  <option key={p.id} value={p.id}>
                    Paragraph {p.id}
                  </option>
                ))}
              </select>

              <input
                type="text"
                aria-label="Study note text"
                placeholder="Write a summary cue, paraphrase, or keyword note..."
                value={noteBody}
                onChange={(e) => {
                  setNoteBody(e.target.value);
                  if (noteError) setNoteError(null);
                }}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Note</span>
              </button>
            </div>

            {noteQuote && (
              <div className="flex items-start justify-between gap-2 text-xs italic text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5">
                <span className="truncate">Excerpt: &ldquo;{noteQuote}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setNoteQuote('')}
                  aria-label="Clear quoted excerpt"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </form>

          {notes.length > 0 && (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="py-2.5 first:pt-1 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[11px] font-semibold text-navy-800 dark:text-navy-300">
                      Paragraph {note.paragraphId}
                    </p>
                    {note.quote && (
                      <p className="text-[11px] italic text-slate-500 dark:text-slate-400 line-clamp-2">
                        &ldquo;{note.quote}&rdquo;
                      </p>
                    )}
                    <p className="text-xs text-slate-800 dark:text-slate-200">
                      {note.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label={`Delete note on Paragraph ${note.paragraphId}`}
                    className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Independently Scrollable Reading Passage Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
        <header className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {passage.discipline} · {wordCount} words · Paragraphs A–
            {passage.paragraphs[passage.paragraphs.length - 1]?.id}
          </p>
          <h2 className="font-serif text-2xl sm:text-[26px] font-semibold leading-snug text-slate-950 dark:text-white">
            {passage.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {passage.subtitle}
          </p>
        </header>

        <article className="space-y-5">
          {passage.paragraphs.map((para) => {
            const paraHighlights = highlights.filter(
              (h) => h.paragraphId === para.id,
            );
            const segments = splitParagraphByHighlights(
              para.text,
              paraHighlights,
            );
            const isEvidenceFocused = focusedParagraphId === para.id;

            return (
              <div
                key={para.id}
                ref={(el) => {
                  paragraphRefs.current[para.id] = el;
                }}
                data-paragraph-id={para.id}
                className={`rounded-lg p-3 -mx-3 transition-colors duration-300 ${
                  isEvidenceFocused
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/40 ring-1 ring-emerald-400/70 dark:ring-emerald-600/70'
                    : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    aria-label={`Paragraph ${para.id}`}
                    className="font-serif text-base font-bold text-navy-900 dark:text-navy-300 w-5 shrink-0 pt-0.5 select-none"
                  >
                    {para.id}
                  </span>
                  <p
                    ref={(el) => {
                      textContainerRefs.current[para.id] = el;
                    }}
                    className="text-[15px] leading-[1.78] text-slate-800 dark:text-slate-200 flex-1 min-w-0"
                  >
                    {segments.map((seg, idx) =>
                      seg.highlight ? (
                        <mark
                          key={`${seg.highlight.id}-${idx}`}
                          onClick={() => onRemoveHighlight(seg.highlight!.id)}
                          title="Click highlighted text to remove highlight"
                          className={`${HIGHLIGHT_COLOR_CLASSES[seg.highlight.color]} cursor-pointer`}
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      ),
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </article>
      </div>
    </section>
  );
}
