import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, api } from './api/client';
import { AuthModal } from './components/AuthModal';
import { CurriculumView, type ModuleAssessmentRequest } from './components/CurriculumView';
import { FlashcardsView } from './components/FlashcardsView';
import { GenerateNoteModal, type NoteModalPrefill } from './components/GenerateNoteModal';
import { NotesView } from './components/NotesView';
import { ProgressView } from './components/ProgressView';
import { QuizzesView } from './components/QuizzesView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import type {
  DailyConceptRecord,
  PublicUser,
  PythonTopic,
  QuizDifficulty,
  QuizRecord,
  StudyAnalyticsSummary,
  StudyNoteRecord,
  WorkspaceView,
} from './types/study';

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('curriculum');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Session token kept strictly in React memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Workspace data
  const [notes, setNotes] = useState<StudyNoteRecord[]>([]);
  const [quizzes, setQuizzes] = useState<QuizRecord[]>([]);
  const [dailyConcept, setDailyConcept] = useState<DailyConceptRecord | null>(null);
  const [summary, setSummary] = useState<StudyAnalyticsSummary | null>(null);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Modals & notifications
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [notePrefill, setNotePrefill] = useState<NoteModalPrefill | null>(null);
  const [pendingPrefill, setPendingPrefill] = useState<NoteModalPrefill | null>(null);
  const [pendingAssessment, setPendingAssessment] = useState<ModuleAssessmentRequest | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const hasLoadedOnceRef = useRef(false);
  const requestSeqRef = useRef(0);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice(message);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
      noticeTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    if (!hasLoadedOnceRef.current) {
      setLoading(true);
    }
    setError(null);
    try {
      const [notesRes, quizzesRes, summaryRes, dailyRes] = await Promise.all([
        api.listNotes(),
        api.listQuizzes(),
        api.getAnalyticsSummary(),
        api.getConceptOfTheDay(authToken),
      ]);

      if (seq !== requestSeqRef.current) return;

      hasLoadedOnceRef.current = true;
      setNotes(notesRes.notes);
      setQuizzes(quizzesRes.quizzes);
      setSummary(summaryRes.summary);
      setDailyConcept(dailyRes.dailyConcept);
      setSelectedNoteId((prev) => {
        if (prev && notesRes.notes.some((n) => n.id === prev)) return prev;
        return notesRes.notes[0]?.id || null;
      });
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setError(
        err instanceof Error ? err.message : 'Unable to load Python Study Buddy data.'
      );
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [authToken]);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const selectedNote = selectedNoteId
    ? notes.find((n) => n.id === selectedNoteId) || notes[0] || null
    : notes[0] || null;

  const totalFlashcards = summary
    ? summary.totals.totalFlashcards
    : notes.reduce((acc, n) => acc + n.flashcards.length, 0);

  const handleSessionMutation = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T> => {
      try {
        return await fn();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setAuthToken(null);
          setCurrentUser(null);
          setAuthModalOpen(true);
          showNotice('Your session expired. Please sign in again.');
        }
        throw err;
      }
    },
    [showNotice]
  );

  const handleOpenGenerateNotes = (prefill?: NoteModalPrefill) => {
    const nextPrefill = prefill || null;
    if (!authToken || !currentUser) {
      setPendingPrefill(nextPrefill);
      setAuthModalOpen(true);
      return;
    }
    setNotePrefill(nextPrefill);
    setGenerateModalOpen(true);
  };

  const handleGenerateSmartNote = async (input: {
    titleHint?: string;
    subject: PythonTopic;
    curriculumTopic?: string;
    rawContent: string;
  }) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to generate notes.');
    }
    const res = await handleSessionMutation(() => api.generateSmartNote(input, authToken));
    setSearch('');
    setSubjectFilter('All');
    setBookmarkedOnly(false);
    setSelectedNoteId(res.note.id);
    if (res.quiz) {
      setSelectedQuizId(res.quiz.id);
    }
    setActiveView('notes');
    await loadWorkspaceData();
    showNotice(
      res.quiz
        ? `Generated Smart Notes & 5-option Topic Quiz: ${res.note.title}`
        : `Generated Python Smart Notes: ${res.note.title}`
    );
  };

  const handleCreateManualNote = async (input: {
    title: string;
    subject: PythonTopic;
    curriculumTopic?: string;
    rawContent: string;
    summary: string;
    codeExample: string;
  }) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to save notes.');
    }
    const res = await handleSessionMutation(() => api.createManualNote(input, authToken));
    setSearch('');
    setSubjectFilter('All');
    setBookmarkedOnly(false);
    setSelectedNoteId(res.note.id);
    setActiveView('notes');
    await loadWorkspaceData();
    showNotice(`Saved note: ${res.note.title}`);
  };

  const handleUpdateNote = async (
    noteId: string,
    patch: {
      title: string;
      subject: PythonTopic;
      curriculumTopic?: string;
      summary: string;
      codeExample: string;
    }
  ) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to edit notes.');
    }
    await handleSessionMutation(() => api.updateNote(noteId, patch, authToken));
    await loadWorkspaceData();
    showNotice('Note updated');
  };

  const handleToggleBookmark = async (note: StudyNoteRecord) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }
    await handleSessionMutation(() =>
      api.updateNote(note.id, { bookmarked: !note.bookmarked }, authToken)
    );
    await loadWorkspaceData();
  };

  const handleToggleFlashcardMastered = async (
    noteId: string,
    flashcardId: string,
    mastered: boolean
  ) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }
    await handleSessionMutation(() =>
      api.updateNote(noteId, { flashcardMastered: { flashcardId, mastered } }, authToken)
    );
    await loadWorkspaceData();
  };

  const handleAskTutor = async (noteId: string, question: string) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to ask the Python AI tutor.');
    }
    await handleSessionMutation(() => api.askNoteTutor(noteId, question, authToken));
    await loadWorkspaceData();
  };

  const handleGenerateQuiz = async (
    noteId: string,
    difficulty: QuizDifficulty,
    questionCount: number,
    options?: { stayInNotes?: boolean }
  ) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to generate a quiz.');
    }
    const res = await handleSessionMutation(() =>
      api.generateQuiz({ noteId, difficulty, questionCount }, authToken)
    );
    setSelectedQuizId(res.quiz.id);
    if (!options?.stayInNotes) {
      setActiveView('quizzes');
    }
    await loadWorkspaceData();
    showNotice(`Generated ${res.quiz.questions.length}-question 5-option Python quiz`);
  };

  const handleGenerateModuleAssessment = async (
    req: ModuleAssessmentRequest,
    tokenOverride?: string
  ) => {
    const token = tokenOverride || authToken;
    if (!token) {
      setPendingAssessment(req);
      setAuthModalOpen(true);
      return;
    }
    const res = await handleSessionMutation(() => api.generateModuleAssessment(req, token));
    setSelectedQuizId(res.quiz.id);
    setActiveView('quizzes');
    await loadWorkspaceData();
    showNotice(
      req.focusTopic
        ? `Topic Quiz ready: ${res.quiz.noteTitle}`
        : `Module Assessment ready: ${res.quiz.noteTitle}`
    );
  };

  const handleSubmitQuizAttempt = async (quizId: string, answers: number[]) => {
    if (!authToken) {
      setAuthModalOpen(true);
      throw new Error('Please sign in to save quiz attempts.');
    }
    const res = await handleSessionMutation(() =>
      api.submitQuizAttempt(quizId, answers, authToken)
    );
    await loadWorkspaceData();
    showNotice(`Scored ${res.attempt.score}/${res.attempt.total} (${res.attempt.percentage}%)`);
    return res;
  };

  const handleSubmitDailyConcept = async (selectedIndex: number, date?: string) => {
    const res = await handleSessionMutation(() =>
      api.submitConceptOfTheDay({ date, selectedIndex }, authToken)
    );
    setDailyConcept(res.dailyConcept);
    showNotice(
      res.dailyConcept.isCorrect
        ? `Concept of the Day solved (${res.dailyConcept.topic}) — solution unlocked`
        : `Concept of the Day completed (${res.dailyConcept.topic}) — review full solution`
    );
    return res.dailyConcept;
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }
    const res = await handleSessionMutation(() => api.deleteNote(noteId, authToken));
    if (selectedNoteId === noteId) {
      setSelectedNoteId(null);
    }
    await loadWorkspaceData();
    showNotice(`Deleted "${res.title}"`);
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (!authToken) {
      setAuthModalOpen(true);
      return;
    }
    await handleSessionMutation(() => api.deleteQuiz(quizId, authToken));
    if (selectedQuizId === quizId) {
      setSelectedQuizId(null);
    }
    await loadWorkspaceData();
    showNotice('Deleted quiz');
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        noteCount={summary ? summary.totals.totalNotes : notes.length}
        quizCount={summary ? summary.totals.totalQuizzes : quizzes.length}
        flashcardCount={totalFlashcards}
        currentUser={currentUser}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={() => {
          setAuthToken(null);
          setCurrentUser(null);
          showNotice('Signed out');
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeView={activeView}
          currentUser={currentUser}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onGenerateNotes={() => handleOpenGenerateNotes()}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="flex-1 px-6 py-7 max-w-[1280px] w-full mx-auto">

          {activeView === 'curriculum' && (
            <CurriculumView
              notes={notes}
              quizzes={quizzes}
              onLearnTopicWithAI={(prefill) => handleOpenGenerateNotes(prefill)}
              onOpenNoteInStudio={(noteId) => {
                setSubjectFilter('All');
                setSearch('');
                setBookmarkedOnly(false);
                setSelectedNoteId(noteId);
                setActiveView('notes');
              }}
              onFilterModuleNotes={(moduleTopic) => {
                setSearch('');
                setBookmarkedOnly(false);
                setSubjectFilter(moduleTopic);
                setActiveView('notes');
              }}
              onStartModuleAssessment={(req) => handleGenerateModuleAssessment(req)}
              onOpenQuiz={(quizId) => {
                setSelectedQuizId(quizId);
                setActiveView('quizzes');
              }}
            />
          )}

          {activeView === 'notes' && (
            <NotesView
              notes={notes}
              quizzes={quizzes}
              selectedNote={selectedNote}
              loading={loading}
              error={error}
              search={search}
              subjectFilter={subjectFilter}
              bookmarkedOnly={bookmarkedOnly}
              currentUser={currentUser}
              onSearchChange={setSearch}
              onSubjectFilterChange={setSubjectFilter}
              onBookmarkedOnlyChange={setBookmarkedOnly}
              onSelectNote={setSelectedNoteId}
              onRetry={() => void loadWorkspaceData()}
              onOpenGenerateModal={() => handleOpenGenerateNotes()}
              onOpenCurriculum={() => setActiveView('curriculum')}
              onRequireAuth={() => setAuthModalOpen(true)}
              onToggleBookmark={handleToggleBookmark}
              onUpdateNote={handleUpdateNote}
              onToggleFlashcardMastered={handleToggleFlashcardMastered}
              onAskTutor={handleAskTutor}
              onGenerateQuizFromNote={handleGenerateQuiz}
              onSubmitQuizAttempt={handleSubmitQuizAttempt}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeView === 'quizzes' && (
            <QuizzesView
              notes={notes}
              quizzes={quizzes}
              dailyConcept={dailyConcept}
              selectedQuizId={selectedQuizId}
              loading={loading}
              currentUser={currentUser}
              onSelectQuiz={setSelectedQuizId}
              onRequireAuth={() => setAuthModalOpen(true)}
              onGenerateQuiz={handleGenerateQuiz}
              onGenerateModuleAssessment={(req) => handleGenerateModuleAssessment(req)}
              onSubmitAttempt={handleSubmitQuizAttempt}
              onSubmitDailyConcept={handleSubmitDailyConcept}
              onDeleteQuiz={handleDeleteQuiz}
            />
          )}

          {activeView === 'flashcards' && (
            <FlashcardsView
              notes={notes}
              currentUser={currentUser}
              onRequireAuth={() => setAuthModalOpen(true)}
              onToggleMastered={handleToggleFlashcardMastered}
            />
          )}

          {activeView === 'progress' && <ProgressView summary={summary} loading={loading} />}
        </main>
      </div>

      <GenerateNoteModal
        open={generateModalOpen}
        prefill={notePrefill}
        onClose={() => {
          setGenerateModalOpen(false);
          setNotePrefill(null);
        }}
        onGenerate={handleGenerateSmartNote}
        onCreateManual={handleCreateManualNote}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingPrefill(null);
          setPendingAssessment(null);
        }}
        onAuthenticated={(token, user) => {
          setAuthToken(token);
          setCurrentUser(user);
          void loadWorkspaceData();
          showNotice(`Signed in as ${user.name}`);
          if (pendingPrefill) {
            setNotePrefill(pendingPrefill);
            setPendingPrefill(null);
            setGenerateModalOpen(true);
          } else if (pendingAssessment) {
            const req = pendingAssessment;
            setPendingAssessment(null);
            showNotice(
              req.focusTopic
                ? `Generating topic quiz for ${req.focusTopic}...`
                : `Generating assessment for ${req.moduleTitle}...`
            );
            void handleGenerateModuleAssessment(req, token).catch((err) => {
              showNotice(
                err instanceof Error ? err.message : 'Unable to generate module assessment.'
              );
            });
          }
        }}
        onLogin={(input) => api.login(input)}
        onRegister={(input) => api.register(input)}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-md px-4 py-2.5 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-md shadow-md flex items-center gap-4"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-500 hover:text-slate-900 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
