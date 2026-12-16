import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Copy,
  HelpCircle,
  Layers,
  Pencil,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { PYTHON_CURRICULUM } from '../data/pythonCurriculum';
import { getTopicGuide } from '../data/topicGuides';
import type {
  PublicUser,
  PythonTopic,
  QuizAttemptRecord,
  QuizDifficulty,
  QuizRecord,
  StudyNoteRecord,
} from '../types/study';
import { PYTHON_TOPICS, QUIZ_DIFFICULTIES } from '../types/study';
import { FlashcardFace } from './FlashcardFace';

interface NotesViewProps {
  notes: StudyNoteRecord[];
  quizzes: QuizRecord[];
  selectedNote: StudyNoteRecord | null;
  loading: boolean;
  error: string | null;
  search: string;
  subjectFilter: string;
  bookmarkedOnly: boolean;
  currentUser: PublicUser | null;
  onSearchChange: (val: string) => void;
  onSubjectFilterChange: (val: string) => void;
  onBookmarkedOnlyChange: (val: boolean) => void;
  onSelectNote: (noteId: string) => void;
  onRetry: () => void;
  onOpenGenerateModal: () => void;
  onOpenCurriculum: () => void;
  onRequireAuth: () => void;
  onToggleBookmark: (note: StudyNoteRecord) => Promise<void>;
  onUpdateNote: (
    noteId: string,
    patch: {
      title: string;
      subject: PythonTopic;
      curriculumTopic?: string;
      summary: string;
      codeExample: string;
    }
  ) => Promise<void>;
  onToggleFlashcardMastered: (
    noteId: string,
    flashcardId: string,
    mastered: boolean
  ) => Promise<void>;
  onAskTutor: (noteId: string, question: string) => Promise<void>;
  onGenerateQuizFromNote: (
    noteId: string,
    difficulty: QuizDifficulty,
    questionCount: number,
    options?: { stayInNotes?: boolean }
  ) => Promise<void>;
  onSubmitQuizAttempt: (
    quizId: string,
    answers: number[]
  ) => Promise<{ quiz: QuizRecord; attempt: QuizAttemptRecord }>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function NotesView({
  notes,
  quizzes,
  selectedNote,
  loading,
  error,
  search,
  subjectFilter,
  bookmarkedOnly,
  currentUser,
  onSearchChange,
  onSubjectFilterChange,
  onBookmarkedOnlyChange,
  onSelectNote,
  onRetry,
  onOpenGenerateModal,
  onOpenCurriculum,
  onRequireAuth,
  onToggleBookmark,
  onUpdateNote,
  onToggleFlashcardMastered,
  onAskTutor,
  onGenerateQuizFromNote,
  onSubmitQuizAttempt,
  onDeleteNote,
}: NotesViewProps) {
  const [topicFilter, setTopicFilter] = useState('All');
  const [studioTab, setStudioTab] = useState<'notes' | 'quiz' | 'flashcards' | 'tutor'>('notes');
  const [showSource, setShowSource] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const [revealedNoteAnswers, setRevealedNoteAnswers] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState<PythonTopic>('1. Programming Fundamentals');
  const [editCurriculumTopic, setEditCurriculumTopic] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editBusy, setEditBusy] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficulty>('Intermediate');
  const [quizCount, setQuizCount] = useState(5);
  const [quizBusy, setQuizBusy] = useState(false);
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [flashcardBusy, setFlashcardBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Inline Topic Quiz session state
  const [inlineAnswers, setInlineAnswers] = useState<Record<number, number>>({});
  const [inlineSubmitting, setInlineSubmitting] = useState(false);
  const [inlineResult, setInlineResult] = useState<QuizAttemptRecord | null>(null);

  const filterModuleDef = useMemo(
    () => PYTHON_CURRICULUM.find((m) => m.moduleTopic === subjectFilter) || null,
    [subjectFilter]
  );

  const editModuleDef = useMemo(
    () => PYTHON_CURRICULUM.find((m) => m.moduleTopic === editSubject) || PYTHON_CURRICULUM[0],
    [editSubject]
  );

  const displayedNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const topicNeedle = topicFilter === 'All' ? '' : topicFilter.toLowerCase();

    return notes.filter((n) => {
      if (subjectFilter !== 'All' && n.subject !== subjectFilter) {
        return false;
      }
      if (bookmarkedOnly && !n.bookmarked) {
        return false;
      }
      if (
        topicNeedle &&
        n.curriculumTopic.toLowerCase() !== topicNeedle &&
        !n.title.toLowerCase().includes(topicNeedle)
      ) {
        return false;
      }
      if (query) {
        const matchesQuery =
          n.title.toLowerCase().includes(query) ||
          n.curriculumTopic.toLowerCase().includes(query) ||
          n.summary.toLowerCase().includes(query) ||
          n.rawContent.toLowerCase().includes(query) ||
          n.codeExample.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [notes, search, subjectFilter, bookmarkedOnly, topicFilter]);

  const activeNote =
    (selectedNote && displayedNotes.some((n) => n.id === selectedNote.id)
      ? selectedNote
      : displayedNotes[0]) || null;
  const activeNoteId = activeNote?.id || null;

  const linkedQuiz = activeNote
    ? quizzes.find((q) => q.noteId === activeNote.id) || null
    : null;
  const linkedQuizId = linkedQuiz?.id || null;

  const prevSelectedNoteIdRef = useRef<string | null>(selectedNote?.id || null);
  useEffect(() => {
    const nextId = selectedNote?.id || null;
    if (nextId !== prevSelectedNoteIdRef.current) {
      prevSelectedNoteIdRef.current = nextId;
      if (selectedNote && !displayedNotes.some((n) => n.id === selectedNote.id)) {
        setTopicFilter('All');
      }
    }
  }, [selectedNote, displayedNotes]);

  useEffect(() => {
    setCardIndex(0);
    setCardFlipped(false);
    setConfirmDelete(false);
    setEditing(false);
    setShowSource(false);
    setTutorError(null);
    setActionError(null);
    setInlineAnswers({});
    setInlineResult(null);
  }, [activeNoteId]);

  useEffect(() => {
    setInlineAnswers({});
    setInlineResult(null);
  }, [linkedQuizId]);

  const handleSelect = (id: string) => {
    onSelectNote(id);
    setCardIndex(0);
    setCardFlipped(false);
    setConfirmDelete(false);
    setEditing(false);
    setTutorError(null);
    setActionError(null);
    setInlineAnswers({});
    setInlineResult(null);
  };

  const handleBookmarkClick = async () => {
    if (!activeNote) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBookmarkBusy(true);
    setActionError(null);
    try {
      await onToggleBookmark(activeNote);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update bookmark.');
    } finally {
      setBookmarkBusy(false);
    }
  };

  const handleConfirmDeleteNote = async () => {
    if (!activeNote) return;
    setDeleteBusy(true);
    setActionError(null);
    try {
      await onDeleteNote(activeNote.id);
      setConfirmDelete(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete note.');
      setConfirmDelete(false);
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleToggleCardMastered = async (flashcardId: string, mastered: boolean) => {
    if (!activeNote) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setFlashcardBusy(true);
    setActionError(null);
    try {
      await onToggleFlashcardMastered(activeNote.id, flashcardId, mastered);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update flashcard status.');
    } finally {
      setFlashcardBusy(false);
    }
  };

  const handleCopyCode = async (code: string, key = 'primary') => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeKey(key);
      window.setTimeout(() => setCopiedCodeKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const startEditing = () => {
    if (!activeNote) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setEditTitle(activeNote.title);
    setEditSubject(activeNote.subject);
    setEditCurriculumTopic(activeNote.curriculumTopic || '');
    setEditSummary(activeNote.summary);
    setEditCode(activeNote.codeExample || '');
    setEditing(true);
    setActionError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeNote) return;
    setEditBusy(true);
    setActionError(null);
    try {
      await onUpdateNote(activeNote.id, {
        title: editTitle.trim(),
        subject: editSubject,
        curriculumTopic: editCurriculumTopic.trim(),
        summary: editSummary.trim(),
        codeExample: editCode,
      });
      setEditing(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save note edits.');
    } finally {
      setEditBusy(false);
    }
  };

  const handleAskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeNote) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (tutorQuestion.trim().length < 3) return;
    setTutorBusy(true);
    setTutorError(null);
    try {
      await onAskTutor(activeNote.id, tutorQuestion.trim());
      setTutorQuestion('');
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Unable to reach Python AI tutor.');
    } finally {
      setTutorBusy(false);
    }
  };

  const handleCreateQuiz = async (stayInNotes = false) => {
    if (!activeNote) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setQuizBusy(true);
    setActionError(null);
    try {
      await onGenerateQuizFromNote(activeNote.id, quizDifficulty, quizCount, {
        stayInNotes,
      });
      setInlineAnswers({});
      setInlineResult(null);
      if (stayInNotes) {
        setStudioTab('quiz');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Quiz generation failed.');
    } finally {
      setQuizBusy(false);
    }
  };

  const handleSubmitInlineQuiz = async () => {
    if (!linkedQuiz) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const orderedAnswers = linkedQuiz.questions.map((_, idx) => inlineAnswers[idx] ?? -1);
    if (orderedAnswers.some((a) => a < 0)) {
      setActionError('Please answer every question before submitting.');
      return;
    }
    setInlineSubmitting(true);
    setActionError(null);
    try {
      const res = await onSubmitQuizAttempt(linkedQuiz.id, orderedAnswers);
      setInlineResult(res.attempt);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to grade quiz attempt.');
    } finally {
      setInlineSubmitting(false);
    }
  };

  const flashcards = activeNote?.flashcards || [];
  const safeCardIndex = flashcards.length > 0 ? Math.min(cardIndex, flashcards.length - 1) : 0;
  const currentCard = flashcards[safeCardIndex] || null;

  const inlineAnsweredCount = linkedQuiz
    ? linkedQuiz.questions.filter((_, idx) => inlineAnswers[idx] !== undefined).length
    : 0;

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-lg px-5 py-3.5 flex items-center justify-between gap-4"
        >
          <span className="text-sm text-red-800">{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1.5 text-xs font-semibold text-red-800 bg-white border border-red-300 rounded-md hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Python Note Library */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-slate-200 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Python notes or code..."
                aria-label="Search Python notes"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={subjectFilter}
                onChange={(e) => {
                  onSubjectFilterChange(e.target.value);
                  setTopicFilter('All');
                }}
                aria-label="Filter by Learning Path module"
                className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700"
              >
                <option value="All">All 19 DSA Modules</option>
                {PYTHON_TOPICS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onBookmarkedOnlyChange(!bookmarkedOnly)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  bookmarkedOnly
                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                }`}
              >
                Bookmarked
              </button>
            </div>

            {filterModuleDef && (
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                aria-label="Filter by curriculum topic"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700"
              >
                <option value="All">All Topics in Module {filterModuleDef.number}</option>
                {filterModuleDef.groups.map((grp) => (
                  <optgroup key={grp.groupTitle} label={grp.groupTitle}>
                    {grp.topics.map((topic) => (
                      <option key={`${grp.groupTitle}-${topic}`} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </div>

          <div className="divide-y divide-slate-200 max-h-[680px] overflow-y-auto">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 space-y-2 animate-pulse">
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              ))
            ) : displayedNotes.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="text-sm font-semibold text-slate-900">No Python notes found</div>
                <p className="text-xs text-slate-500">
                  Pick any topic from the Learning Path or create Smart Notes with examples and a
                  5-option quiz.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenGenerateModal}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md"
                  >
                    Create Python Note
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCurriculum}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md"
                  >
                    Browse Learning Path
                  </button>
                </div>
              </div>
            ) : (
              displayedNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                const masteredCount = note.flashcards.filter((f) => f.mastered).length;
                const hasQuiz = quizzes.some((q) => q.noteId === note.id);
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => handleSelect(note.id)}
                    className={`w-full text-left p-4 transition-colors focus-visible:outline-none ${
                      isSelected ? 'bg-sky-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {note.title}
                      </div>
                      {note.bookmarked && (
                        <Bookmark className="h-3.5 w-3.5 text-sky-700 fill-sky-700 shrink-0 mt-0.5" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{note.subject}</span>
                      {note.curriculumTopic && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-700 font-medium">{note.curriculumTopic}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {masteredCount}/{note.flashcards.length} cards
                      </span>
                      {hasQuiz && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">Quiz ready</span>
                        </>
                      )}
                      {note.aiGenerated && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-sky-700 font-medium">Gemini Notes</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Note Studio */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {!activeNote ? (
            <div className="p-14 text-center space-y-3">
              <div className="text-base font-semibold text-slate-900">
                Select a Python note to start studying
              </div>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Choose a Python DSA topic from your library, browse the 19-module DSA Learning Path,
                or generate Smart Notes with runnable examples, flashcards, and a 5-option quiz.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onOpenGenerateModal}
                  className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md"
                >
                  New Python Note
                </button>
                <button
                  type="button"
                  onClick={onOpenCurriculum}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md"
                >
                  Browse Learning Path
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Studio Header */}
              <div className="p-6 border-b border-slate-200 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{activeNote.subject}</span>
                      {activeNote.curriculumTopic && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-sky-800">
                            {activeNote.curriculumTopic}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{activeNote.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {activeNote.flashcards.length} flashcards
                      </span>
                    </div>
                    <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                      {activeNote.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={bookmarkBusy}
                      onClick={() => void handleBookmarkClick()}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap disabled:opacity-50 ${
                        activeNote.bookmarked
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          activeNote.bookmarked ? 'fill-sky-700 text-sky-700' : ''
                        }`}
                      />
                      <span>{activeNote.bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                    </button>

                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!currentUser) {
                            onRequireAuth();
                            return;
                          }
                          setConfirmDelete(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 border border-slate-200 rounded-md hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deleteBusy}
                          onClick={() => void handleConfirmDeleteNote()}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50"
                        >
                          {deleteBusy ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={deleteBusy}
                          onClick={() => setConfirmDelete(false)}
                          className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sub-navigation + Quiz Generator Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div
                    role="tablist"
                    aria-label="Note study modes"
                    className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioTab === 'notes'}
                      onClick={() => setStudioTab('notes')}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        studioTab === 'notes'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Notes &amp; Examples
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioTab === 'quiz'}
                      onClick={() => setStudioTab('quiz')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        studioTab === 'quiz'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      <span>
                        Topic Quiz{linkedQuiz ? ` (${linkedQuiz.questions.length})` : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioTab === 'flashcards'}
                      onClick={() => setStudioTab('flashcards')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        studioTab === 'flashcards'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Flashcards ({flashcards.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={studioTab === 'tutor'}
                      onClick={() => setStudioTab('tutor')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        studioTab === 'tutor'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>AI Tutor ({activeNote.tutorThread.length})</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Quiz difficulty"
                      value={quizDifficulty}
                      onChange={(e) => setQuizDifficulty(e.target.value as QuizDifficulty)}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700"
                    >
                      {QUIZ_DIFFICULTIES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Quiz question count"
                      value={quizCount}
                      onChange={(e) => setQuizCount(Number(e.target.value))}
                      className="px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md text-slate-700"
                    >
                      <option value={5}>5 Qs</option>
                      <option value={8}>8 Qs</option>
                      <option value={10}>10 Qs</option>
                    </select>
                    <button
                      type="button"
                      disabled={quizBusy}
                      onClick={() => void handleCreateQuiz(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{quizBusy ? 'Generating Quiz...' : 'New 5-Option Quiz'}</span>
                    </button>
                  </div>
                </div>

                {actionError && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
                  >
                    {actionError}
                  </div>
                )}
              </div>

              {/* Studio Body */}
              <div className="p-6">
                {editing ? (
                  <form onSubmit={handleSaveEdit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Learning Path Module
                        </label>
                        <select
                          value={editSubject}
                          onChange={(e) => {
                            setEditSubject(e.target.value as PythonTopic);
                            setEditCurriculumTopic('');
                          }}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                        >
                          {PYTHON_TOPICS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Curriculum Topic
                        </label>
                        <select
                          value={editCurriculumTopic}
                          onChange={(e) => setEditCurriculumTopic(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                        >
                          <option value="">General / Custom Topic</option>
                          <option value="Full Module Overview">Full Module Overview</option>
                          {editModuleDef.groups.map((grp) => (
                            <optgroup key={grp.groupTitle} label={grp.groupTitle}>
                              {grp.topics.map((topic) => (
                                <option key={`${grp.groupTitle}-${topic}`} value={topic}>
                                  {topic}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Summary
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={5}
                        value={editSummary}
                        onChange={(e) => setEditSummary(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Python Code Example
                      </label>
                      <textarea
                        rows={8}
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={editBusy}
                        className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                      >
                        {editBusy ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {studioTab === 'notes' && (() => {
                      const topicGuide = activeNote.curriculumTopic
                        ? getTopicGuide(activeNote.curriculumTopic, activeNote.subject)
                        : null;
                      const workedExamples =
                        activeNote.workedExamples && activeNote.workedExamples.length > 0
                          ? activeNote.workedExamples
                          : topicGuide
                            ? topicGuide.examples.map((ex) => ({
                                title: ex.title,
                                code: ex.code,
                                output: ex.output,
                                explanation: ex.walkthrough,
                              }))
                            : [];
                      const exampleQuestions =
                        activeNote.exampleQuestions && activeNote.exampleQuestions.length > 0
                          ? activeNote.exampleQuestions
                          : topicGuide
                            ? topicGuide.exampleQuestions.map((eq) => ({
                                question: eq.question,
                                code: eq.code || '',
                                answer: eq.answer,
                                explanation: eq.explanation,
                              }))
                            : [];

                      return (
                      <div className="space-y-7">
                        <div>
                          <h3 className="text-xs font-semibold text-slate-500 mb-2">
                            In-Depth Explanation
                          </h3>
                          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {activeNote.summary}
                          </div>
                        </div>

                        {activeNote.codeExample && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-semibold text-slate-500">
                                Primary Python Programming Example
                              </h3>
                              <button
                                type="button"
                                onClick={() => void handleCopyCode(activeNote.codeExample, 'primary')}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                              >
                                {copiedCodeKey === 'primary' ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Copy Code</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 bg-slate-900 text-slate-100 rounded-md overflow-x-auto text-xs font-mono leading-relaxed">
                              <code>{activeNote.codeExample}</code>
                            </pre>
                          </div>
                        )}

                        {workedExamples.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-slate-500">
                              Multiple Worked Python Examples ({workedExamples.length})
                            </h3>
                            <div className="space-y-3">
                              {workedExamples.map((ex, exIdx) => {
                                const copyKey = `worked-${activeNote.id}-${exIdx}`;
                                return (
                                  <div
                                    key={exIdx}
                                    className="border border-slate-200 rounded-md overflow-hidden bg-white"
                                  >
                                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-slate-800 font-mono tabular-nums">
                                        Example {exIdx + 1}: {ex.title}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => void handleCopyCode(ex.code, copyKey)}
                                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded"
                                      >
                                        {copiedCodeKey === copyKey ? (
                                          <>
                                            <Check className="h-3 w-3 text-emerald-700" />
                                            <span>Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="h-3 w-3" />
                                            <span>Copy</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                    <div className="p-4 space-y-2.5">
                                      <pre className="p-3.5 bg-slate-900 text-slate-100 rounded text-xs font-mono overflow-x-auto leading-relaxed">
                                        <code>{ex.code}</code>
                                      </pre>
                                      {ex.output && (
                                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-xs font-mono text-emerald-800 whitespace-pre-wrap">
                                          <span className="font-semibold text-slate-500 mr-2">
                                            Output:
                                          </span>
                                          {ex.output}
                                        </div>
                                      )}
                                      <p className="text-xs text-slate-700 leading-relaxed">
                                        {ex.explanation}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {activeNote.keyConcepts.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-slate-500">
                              Key Concepts &amp; Pattern Snippets
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {activeNote.keyConcepts.map((concept, idx) => (
                                <div
                                  key={idx}
                                  className="p-4 bg-slate-50/70 border border-slate-200 rounded-md space-y-2"
                                >
                                  <div className="text-sm font-semibold text-slate-900">
                                    {concept.term}
                                  </div>
                                  <p className="text-xs text-slate-700 leading-relaxed">
                                    {concept.definition}
                                  </p>
                                  {concept.codeSnippet && (
                                    <pre className="p-2.5 bg-slate-900 text-slate-100 rounded text-[11px] font-mono overflow-x-auto">
                                      <code>{concept.codeSnippet}</code>
                                    </pre>
                                  )}
                                  {concept.example && (
                                    <p className="text-xs text-slate-500">
                                      Example: {concept.example}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {exampleQuestions.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-slate-500">
                              Worked Example Questions ({exampleQuestions.length})
                            </h3>
                            <div className="space-y-3">
                              {exampleQuestions.map((eq, qIdx) => {
                                const ansKey = `${activeNote.id}::${qIdx}`;
                                const revealed = Boolean(revealedNoteAnswers[ansKey]);
                                return (
                                  <div
                                    key={qIdx}
                                    className="p-4 bg-slate-50/60 border border-slate-200 rounded-md space-y-2.5"
                                  >
                                    <div className="text-xs font-medium text-slate-900 leading-relaxed">
                                      <span className="font-mono tabular-nums text-sky-700 mr-1.5">
                                        Q{qIdx + 1}.
                                      </span>
                                      {eq.question}
                                    </div>
                                    {eq.code && (
                                      <pre className="p-3 bg-slate-900 text-slate-100 rounded text-xs font-mono overflow-x-auto leading-relaxed">
                                        <code>{eq.code}</code>
                                      </pre>
                                    )}
                                    <div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setRevealedNoteAnswers((prev) => ({
                                            ...prev,
                                            [ansKey]: !prev[ansKey],
                                          }))
                                        }
                                        className="px-3 py-1 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded hover:bg-sky-100"
                                      >
                                        {revealed ? 'Hide Answer' : 'Show Answer & Explanation'}
                                      </button>
                                    </div>
                                    {revealed && (
                                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded text-xs space-y-1">
                                        <div className="font-semibold text-emerald-900">
                                          Answer: {eq.answer}
                                        </div>
                                        <div className="text-slate-700 leading-relaxed">
                                          {eq.explanation}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {activeNote.takeaways.length > 0 && (
                          <div className="space-y-2.5">
                            <h3 className="text-xs font-semibold text-slate-500">
                              Key Takeaways &amp; Edge Cases
                            </h3>
                            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                              {activeNote.takeaways.map((point, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {point}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Exposed Topic Quiz Practice Prompt */}
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <div className="text-sm font-semibold text-slate-900">
                              {linkedQuiz
                                ? 'Test Yourself: Programming Topic Quiz Ready'
                                : 'Practice Quiz for This Note'}
                            </div>
                            <div className="text-xs text-slate-600">
                              {linkedQuiz
                                ? `${linkedQuiz.questions.length} programming questions · 5 options (A–E) · ${
                                    linkedQuiz.attempts.length > 0
                                      ? `Last score ${
                                          linkedQuiz.attempts[linkedQuiz.attempts.length - 1]
                                            .percentage
                                        }%`
                                      : 'Not attempted yet'
                                  }`
                                : 'Generate a 5-option programming objective quiz directly from this note.'}
                            </div>
                          </div>
                          {linkedQuiz ? (
                            <button
                              type="button"
                              onClick={() => setStudioTab('quiz')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md whitespace-nowrap"
                            >
                              <CheckSquare className="h-3.5 w-3.5" />
                              <span>Take Topic Quiz</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={quizBusy}
                              onClick={() => void handleCreateQuiz(true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50 whitespace-nowrap"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>{quizBusy ? 'Generating Quiz...' : 'Generate Topic Quiz'}</span>
                            </button>
                          )}
                        </div>

                        <div className="pt-4 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => setShowSource(!showSource)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                          >
                            {showSource ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {showSource ? 'Hide Source Input' : 'View Source Notes / Prompt'}
                            </span>
                          </button>
                          {showSource && (
                            <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                              {activeNote.rawContent}
                            </div>
                          )}
                        </div>
                      </div>
                      );
                    })()}

                    {studioTab === 'quiz' && (
                      <div className="space-y-5">
                        {!linkedQuiz ? (
                          <div className="py-12 text-center space-y-3">
                            <div className="text-sm font-semibold text-slate-900">
                              No Topic Quiz Linked Yet
                            </div>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                              Generate a 5-option programming objective quiz tailored to this
                              Python note.
                            </p>
                            <button
                              type="button"
                              disabled={quizBusy}
                              onClick={() => void handleCreateQuiz(true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>
                                {quizBusy ? 'Generating Quiz...' : 'Generate 5-Option Quiz'}
                              </span>
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                              <div>
                                <div className="text-xs text-slate-500">
                                  Programming Objective Quiz · 5 options (A–E) ·{' '}
                                  <span className="font-mono tabular-nums">
                                    {linkedQuiz.questions.length} questions
                                  </span>
                                </div>
                                <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                                  {linkedQuiz.noteTitle}
                                </h3>
                              </div>
                              {inlineResult && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineResult(null);
                                    setInlineAnswers({});
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Retake Quiz</span>
                                </button>
                              )}
                            </div>

                            {inlineResult && (
                              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-wrap items-center justify-between gap-4">
                                <div>
                                  <div className="text-xs font-medium text-slate-500">
                                    Topic Quiz Score
                                  </div>
                                  <div className="mt-0.5 text-xl font-semibold text-slate-900 font-mono tabular-nums">
                                    {inlineResult.score} / {inlineResult.total} Correct (
                                    {inlineResult.percentage}%)
                                  </div>
                                </div>
                                <div className="text-xs text-slate-600">
                                  Saved for {inlineResult.learnerName}
                                </div>
                              </div>
                            )}

                            <div className="space-y-5">
                              {linkedQuiz.questions.map((q, qIdx) => {
                                const chosen = inlineResult
                                  ? inlineResult.answers[qIdx]
                                  : inlineAnswers[qIdx];
                                return (
                                  <div
                                    key={q.id}
                                    className="p-5 border border-slate-200 rounded-md space-y-3.5"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="text-sm font-semibold text-slate-900 leading-snug">
                                        <span className="font-mono tabular-nums text-slate-400 mr-2">
                                          {qIdx + 1}.
                                        </span>
                                        {q.prompt}
                                      </div>
                                      {inlineResult && (
                                        <span
                                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                                            chosen === q.correctIndex
                                              ? 'text-emerald-700'
                                              : 'text-red-700'
                                          }`}
                                        >
                                          {chosen === q.correctIndex ? (
                                            <>
                                              <CheckCircle2 className="h-3.5 w-3.5" />
                                              <span>Correct</span>
                                            </>
                                          ) : (
                                            <>
                                              <XCircle className="h-3.5 w-3.5" />
                                              <span>Incorrect</span>
                                            </>
                                          )}
                                        </span>
                                      )}
                                    </div>

                                    {q.codeSnippet && (
                                      <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-md overflow-x-auto text-xs font-mono leading-relaxed">
                                        <code>{q.codeSnippet}</code>
                                      </pre>
                                    )}

                                    <div className="space-y-2">
                                      {q.options.map((opt, optIdx) => {
                                        const isSelected = chosen === optIdx;
                                        const isRight = q.correctIndex === optIdx;

                                        let btnStyle =
                                          'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                                        if (inlineResult) {
                                          if (isRight) {
                                            btnStyle =
                                              'bg-emerald-50 border-emerald-300 text-emerald-900';
                                          } else if (isSelected) {
                                            btnStyle = 'bg-red-50 border-red-300 text-red-900';
                                          }
                                        } else if (isSelected) {
                                          btnStyle =
                                            'bg-sky-50 border-sky-600 text-sky-950 font-medium';
                                        }

                                        return (
                                          <button
                                            key={optIdx}
                                            type="button"
                                            disabled={Boolean(inlineResult)}
                                            onClick={() =>
                                              setInlineAnswers((prev) => ({
                                                ...prev,
                                                [qIdx]: optIdx,
                                              }))
                                            }
                                            className={`w-full text-left px-3.5 py-2.5 text-sm border rounded-md flex items-start gap-3 transition-colors ${btnStyle}`}
                                          >
                                            <span className="font-mono tabular-nums text-xs font-semibold mt-0.5 shrink-0">
                                              {OPTION_LETTERS[optIdx] || optIdx + 1}
                                            </span>
                                            <span>{opt}</span>
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {inlineResult && (
                                      <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                                        <span className="font-semibold text-slate-800">
                                          Explanation:{' '}
                                        </span>
                                        {q.explanation}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {!inlineResult && (
                              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                                <span className="text-xs text-slate-500 font-mono tabular-nums">
                                  {inlineAnsweredCount} of {linkedQuiz.questions.length} answered
                                </span>
                                <button
                                  type="button"
                                  disabled={
                                    inlineSubmitting ||
                                    inlineAnsweredCount < linkedQuiz.questions.length
                                  }
                                  onClick={() => void handleSubmitInlineQuiz()}
                                  className="px-5 py-2.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                                >
                                  {inlineSubmitting ? 'Grading...' : 'Submit Answers'}
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {studioTab === 'flashcards' && (
                      <div className="space-y-5">
                        {flashcards.length === 0 || !currentCard ? (
                          <p className="text-sm text-slate-500 py-8 text-center">
                            This note does not have flashcards yet.
                          </p>
                        ) : (
                          <>
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="font-mono tabular-nums">
                                Card {safeCardIndex + 1} of {flashcards.length}
                              </span>
                              <span
                                className={
                                  currentCard.mastered
                                    ? 'text-emerald-700 font-semibold'
                                    : 'text-amber-700 font-medium'
                                }
                              >
                                {currentCard.mastered ? 'Mastered' : 'Needs Review'}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setCardFlipped(!cardFlipped)}
                              className="w-full min-h-[240px] p-6 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg text-left flex flex-col justify-between gap-4 transition-colors"
                            >
                              <span className="text-xs font-medium text-slate-500">
                                {cardFlipped
                                  ? 'Back — Error Explanation & Fix (Click to flip back)'
                                  : 'Front — Find the Error in This Python Code (Click to flip)'}
                              </span>
                              <div className="flex-1 flex items-center w-full">
                                <FlashcardFace
                                  content={cardFlipped ? currentCard.back : currentCard.front}
                                />
                              </div>
                            </button>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={safeCardIndex === 0}
                                  onClick={() => {
                                    setCardIndex((i) => Math.max(0, i - 1));
                                    setCardFlipped(false);
                                  }}
                                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
                                >
                                  Previous
                                </button>
                                <button
                                  type="button"
                                  disabled={safeCardIndex >= flashcards.length - 1}
                                  onClick={() => {
                                    setCardIndex((i) => Math.min(flashcards.length - 1, i + 1));
                                    setCardFlipped(false);
                                  }}
                                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
                                >
                                  Next
                                </button>
                              </div>

                                <button
                                  type="button"
                                  disabled={flashcardBusy}
                                  onClick={() =>
                                    void handleToggleCardMastered(
                                      currentCard.id,
                                      !currentCard.mastered
                                    )
                                  }
                                  className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors disabled:opacity-50 ${
                                    currentCard.mastered
                                      ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                      : 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                                  }`}
                                >
                                  {flashcardBusy
                                    ? 'Saving...'
                                    : currentCard.mastered
                                      ? 'Mark Needs Review'
                                      : 'Mark Mastered'}
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {studioTab === 'tutor' && (
                        <div className="space-y-5">
                          {tutorError && (
                            <div
                              role="alert"
                              className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
                            >
                              {tutorError}
                            </div>
                          )}

                          {activeNote.tutorThread.length === 0 ? (
                            <p className="text-xs text-slate-500">
                              Ask a follow-up Python question grounded in this note (for example:
                              &ldquo;Show how this behaves with mutable default arguments&rdquo;).
                            </p>
                          ) : (
                            <div className="space-y-4">
                              {activeNote.tutorThread.map((item) => (
                                <div
                                  key={item.id}
                                  className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-slate-900">
                                      Q: {item.question}
                                    </span>
                                    <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                      {new Date(item.createdAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </span>
                                  </div>
                                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {item.answer}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                        <form onSubmit={handleAskSubmit} className="space-y-2.5">
                          <textarea
                            rows={3}
                            value={tutorQuestion}
                            onChange={(e) => setTutorQuestion(e.target.value)}
                            placeholder="Ask a Python question about these notes..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                          />
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={tutorBusy || tutorQuestion.trim().length < 3}
                              className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                            >
                              {tutorBusy ? 'Thinking...' : 'Ask Python Tutor'}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
