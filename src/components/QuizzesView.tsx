import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { PYTHON_CURRICULUM } from '../data/pythonCurriculum';
import type {
  DailyConceptRecord,
  PublicUser,
  PythonTopic,
  QuizAttemptRecord,
  QuizDifficulty,
  QuizRecord,
  StudyNoteRecord,
} from '../types/study';
import { PYTHON_TOPICS, QUIZ_DIFFICULTIES } from '../types/study';

interface QuizzesViewProps {
  notes: StudyNoteRecord[];
  quizzes: QuizRecord[];
  dailyConcept: DailyConceptRecord | null;
  selectedQuizId: string | null;
  loading: boolean;
  currentUser: PublicUser | null;
  onSelectQuiz: (id: string) => void;
  onRequireAuth: () => void;
  onGenerateQuiz: (
    noteId: string,
    difficulty: QuizDifficulty,
    questionCount: number
  ) => Promise<void>;
  onGenerateModuleAssessment: (input: {
    subject: PythonTopic;
    moduleTitle: string;
    topics: string[];
    focusTopic?: string;
    difficulty: QuizDifficulty;
    questionCount: number;
  }) => Promise<void>;
  onSubmitAttempt: (
    quizId: string,
    answers: number[]
  ) => Promise<{ quiz: QuizRecord; attempt: QuizAttemptRecord }>;
  onSubmitDailyConcept: (
    selectedIndex: number,
    date?: string
  ) => Promise<DailyConceptRecord>;
  onDeleteQuiz: (quizId: string) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function QuizzesView({
  notes,
  quizzes,
  dailyConcept,
  selectedQuizId,
  loading,
  currentUser,
  onSelectQuiz,
  onRequireAuth,
  onGenerateQuiz,
  onGenerateModuleAssessment,
  onSubmitAttempt,
  onSubmitDailyConcept,
  onDeleteQuiz,
}: QuizzesViewProps) {
  const [quizSection, setQuizSection] = useState<'all' | 'daily'>('all');
  const [genMode, setGenMode] = useState<'note' | 'module'>('module');
  const [sourceNoteId, setSourceNoteId] = useState(notes[0]?.id || '');
  const [selectedModuleTopic, setSelectedModuleTopic] = useState<PythonTopic>(
    PYTHON_CURRICULUM[0].moduleTopic
  );
  const [selectedFocusTopic, setSelectedFocusTopic] = useState('');
  const [libraryModuleFilter, setLibraryModuleFilter] = useState('All');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active quiz session state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [latestResult, setLatestResult] = useState<QuizAttemptRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [quizActionError, setQuizActionError] = useState<string | null>(null);

  // Concept of the Day session state
  const [dailySelectedIdx, setDailySelectedIdx] = useState<number | null>(null);
  const [dailySubmitting, setDailySubmitting] = useState(false);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const [copiedSolution, setCopiedSolution] = useState(false);

  const selectedModuleDef = useMemo(
    () =>
      PYTHON_CURRICULUM.find((m) => m.moduleTopic === selectedModuleTopic) || PYTHON_CURRICULUM[0],
    [selectedModuleTopic]
  );

  const filteredQuizzes = useMemo(() => {
    if (libraryModuleFilter === 'All') return quizzes;
    return quizzes.filter((q) => q.subject === libraryModuleFilter);
  }, [quizzes, libraryModuleFilter]);

  const prevSelectedQuizIdRef = useRef<string | null>(selectedQuizId);
  useEffect(() => {
    if (selectedQuizId !== prevSelectedQuizIdRef.current) {
      prevSelectedQuizIdRef.current = selectedQuizId;
      if (
        selectedQuizId &&
        quizzes.some((q) => q.id === selectedQuizId) &&
        !filteredQuizzes.some((q) => q.id === selectedQuizId)
      ) {
        setLibraryModuleFilter('All');
      }
    }
  }, [selectedQuizId, quizzes, filteredQuizzes]);

  const activeQuiz =
    (selectedQuizId ? filteredQuizzes.find((q) => q.id === selectedQuizId) : null) ||
    filteredQuizzes[0] ||
    null;
  const activeQuizId = activeQuiz?.id || null;

  useEffect(() => {
    setAnswers({});
    setLatestResult(null);
    setConfirmDelete(false);
    setQuizActionError(null);
  }, [activeQuizId]);

  const dailyConceptDate = dailyConcept?.date || null;
  useEffect(() => {
    setDailySelectedIdx(null);
    setDailyError(null);
  }, [dailyConceptDate]);

  const effectiveNoteId = notes.some((n) => n.id === sourceNoteId)
    ? sourceNoteId
    : notes[0]?.id || '';

  const handleSelectQuiz = (id: string) => {
    onSelectQuiz(id);
    setAnswers({});
    setLatestResult(null);
    setConfirmDelete(false);
    setQuizActionError(null);
  };

  const handleGenerate = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setGenerating(true);
    setGenError(null);
    try {
      if (genMode === 'note') {
        if (!effectiveNoteId) return;
        await onGenerateQuiz(effectiveNoteId, difficulty, questionCount);
      } else {
        const allTopics = selectedModuleDef.groups.flatMap((g) => g.topics);
        const focusTopic =
          selectedFocusTopic && allTopics.includes(selectedFocusTopic)
            ? selectedFocusTopic
            : undefined;
        await onGenerateModuleAssessment({
          subject: selectedModuleDef.moduleTopic,
          moduleTitle: selectedModuleDef.title,
          topics: allTopics,
          focusTopic,
          difficulty,
          questionCount: Math.max(5, questionCount),
        });
      }
      setLibraryModuleFilter('All');
      setQuizSection('all');
      setAnswers({});
      setLatestResult(null);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const orderedAnswers = activeQuiz.questions.map((_, idx) => answers[idx] ?? -1);
    if (orderedAnswers.some((a) => a < 0)) {
      setQuizActionError('Please answer every question before submitting.');
      return;
    }

    setSubmitting(true);
    setQuizActionError(null);
    try {
      const res = await onSubmitAttempt(activeQuiz.id, orderedAnswers);
      setLatestResult(res.attempt);
    } catch (err) {
      setQuizActionError(err instanceof Error ? err.message : 'Unable to grade quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitDaily = async () => {
    if (!dailyConcept || dailySelectedIdx === null) return;
    setDailySubmitting(true);
    setDailyError(null);
    try {
      await onSubmitDailyConcept(dailySelectedIdx, dailyConcept.date);
    } catch (err) {
      setDailyError(err instanceof Error ? err.message : 'Unable to submit Concept of the Day.');
    } finally {
      setDailySubmitting(false);
    }
  };

  const handleCopySolutionCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedSolution(true);
      window.setTimeout(() => setCopiedSolution(false), 1800);
    } catch {
      setCopiedSolution(false);
    }
  };

  const answeredCount = activeQuiz
    ? activeQuiz.questions.filter((_, idx) => answers[idx] !== undefined).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Mode Switcher + Concept of the Day Quick Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          <button
            type="button"
            onClick={() => setQuizSection('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              quizSection === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            All Quizzes &amp; Assessments
          </button>
          <button
            type="button"
            onClick={() => setQuizSection('daily')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              quizSection === 'daily' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5 text-sky-700" />
            <span>Concept of the Day</span>
            {dailyConcept && (
              <span
                className={`ml-1 font-mono tabular-nums text-[11px] ${
                  dailyConcept.completed ? 'text-emerald-700 font-semibold' : 'text-sky-700'
                }`}
              >
                {dailyConcept.completed ? 'Done' : 'New'}
              </span>
            )}
          </button>
        </div>

        {dailyConcept && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="font-mono tabular-nums text-slate-500">{dailyConcept.date}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-800">{dailyConcept.topic}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500">{dailyConcept.subject}</span>
            {quizSection === 'all' && (
              <button
                type="button"
                onClick={() => setQuizSection('daily')}
                className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md whitespace-nowrap"
              >
                {dailyConcept.completed ? 'View Today’s Solution' : 'Solve Today’s Concept'}
              </button>
            )}
          </div>
        )}
      </section>

      {quizSection === 'daily' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          {!dailyConcept ? (
            <div className="py-12 text-center text-sm text-slate-500">
              {loading ? 'Loading Concept of the Day...' : 'Concept of the Day is unavailable right now.'}
            </div>
          ) : (
            <>
              <div className="pb-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Concept of the Day
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{dailyConcept.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dailyConcept.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-800">
                      Topic: {dailyConcept.topic}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold text-slate-900">
                    {dailyConcept.conceptTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Refreshes automatically every calendar day on a single Python syllabus topic.
                    Complete the question below to unlock the full step-by-step solution and runnable code.
                  </p>
                </div>

                {dailyConcept.completed && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      dailyConcept.isCorrect ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {dailyConcept.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Solved Correctly</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-600" />
                        <span>Completed — Solution Unlocked</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="p-5 border border-slate-200 rounded-md space-y-4">
                <div className="text-sm font-semibold text-slate-900 leading-snug">
                  {dailyConcept.question.prompt}
                </div>

                {dailyConcept.question.codeSnippet && (
                  <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-md overflow-x-auto text-xs font-mono leading-relaxed">
                    <code>{dailyConcept.question.codeSnippet}</code>
                  </pre>
                )}

                <div className="space-y-2">
                  {dailyConcept.question.options.map((opt, optIdx) => {
                    const activeChoice = dailyConcept.completed
                      ? dailyConcept.selectedIndex
                      : dailySelectedIdx;
                    const isSelected = activeChoice === optIdx;
                    const isCorrectOpt = dailyConcept.solution?.correctIndex === optIdx;

                    let optionStyle =
                      'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                    if (dailyConcept.completed && dailyConcept.solution) {
                      if (isCorrectOpt) {
                        optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium';
                      } else if (isSelected) {
                        optionStyle = 'bg-red-50 border-red-300 text-red-900';
                      }
                    } else if (isSelected) {
                      optionStyle = 'bg-sky-50 border-sky-600 text-sky-950 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={dailyConcept.completed}
                        onClick={() => setDailySelectedIdx(optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 text-sm border rounded-md flex items-start gap-3 transition-colors ${optionStyle}`}
                      >
                        <span className="font-mono tabular-nums text-xs font-semibold mt-0.5 shrink-0">
                          {OPTION_LETTERS[optIdx] || optIdx + 1}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {dailyError && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
                  >
                    {dailyError}
                  </div>
                )}

                {!dailyConcept.completed && (
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      Select option A–E and submit to reveal today&apos;s full Python solution.
                    </span>
                    <button
                      type="button"
                      disabled={dailySubmitting || dailySelectedIdx === null}
                      onClick={() => void handleSubmitDaily()}
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                    >
                      {dailySubmitting ? 'Checking...' : 'Submit & Reveal Solution'}
                    </button>
                  </div>
                )}
              </div>

              {dailyConcept.completed && dailyConcept.solution && (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-md space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Lightbulb className="h-4 w-4 text-emerald-700" />
                      <span>
                        Official Solution · Option{' '}
                        {OPTION_LETTERS[dailyConcept.solution.correctIndex] ||
                          dailyConcept.solution.correctIndex + 1}
                      </span>
                    </div>
                    {dailyConcept.completedAt && (
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        Completed {dailyConcept.completedAt.slice(0, 10)}
                        {dailyConcept.learnerName ? ` · ${dailyConcept.learnerName}` : ''}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700">Concept Overview</div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {dailyConcept.solution.conceptSummary}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700">
                      Step-by-Step Explanation
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {dailyConcept.solution.explanation}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-700">
                        Runnable Python Solution
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopySolutionCode(dailyConcept.solution!.solutionCode)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-100"
                      >
                        {copiedSolution ? (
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
                    <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-md overflow-x-auto text-xs font-mono leading-relaxed">
                      <code>{dailyConcept.solution.solutionCode}</code>
                    </pre>
                    {dailyConcept.solution.solutionOutput && (
                      <div className="p-3 bg-white border border-slate-200 rounded-md text-xs font-mono text-slate-700 whitespace-pre-wrap">
                        <span className="font-semibold text-slate-500 mr-2">Output:</span>
                        {dailyConcept.solution.solutionOutput}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">Key Takeaway: </span>
                    {dailyConcept.solution.keyTakeaway}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {quizSection === 'all' && (
        <>
          {/* Quiz & Module Assessment Generator Bar */}
          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Python Programming Quiz &amp; Module Assessment Generator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every quiz includes at least 5 programming-based questions with 5 options (A–E),
              strictly covering your Python Learning Path topics.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => setGenMode('module')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                genMode === 'module' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Learning Path Topic / Module
            </button>
            <button
              type="button"
              onClick={() => setGenMode('note')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                genMode === 'note' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              From Saved Note
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {genMode === 'note' ? (
            <select
              aria-label="Source Python note"
              value={effectiveNoteId}
              onChange={(e) => setSourceNoteId(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800 max-w-[300px]"
            >
              {notes.length === 0 ? (
                <option value="">No Python notes yet</option>
              ) : (
                notes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.subject} — {n.title}
                  </option>
                ))
              )}
            </select>
          ) : (
            <>
              <select
                aria-label="Python curriculum module"
                value={selectedModuleTopic}
                onChange={(e) => {
                  setSelectedModuleTopic(e.target.value as PythonTopic);
                  setSelectedFocusTopic('');
                }}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800 max-w-[260px]"
              >
                {PYTHON_CURRICULUM.map((m) => (
                  <option key={m.id} value={m.moduleTopic}>
                    {m.moduleTopic}
                  </option>
                ))}
              </select>

              <select
                aria-label="Specific curriculum topic"
                value={selectedFocusTopic}
                onChange={(e) => setSelectedFocusTopic(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800 max-w-[240px]"
              >
                <option value="">Full Module Completion Assessment</option>
                {selectedModuleDef.groups.map((grp) => (
                  <optgroup key={grp.groupTitle} label={grp.groupTitle}>
                    {grp.topics.map((topic) => (
                      <option key={`${grp.groupTitle}-${topic}`} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </>
          )}

          <select
            aria-label="Quiz difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800"
          >
            {QUIZ_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Question count"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md text-slate-800"
          >
            <option value={5}>5 Questions</option>
            <option value={8}>8 Questions</option>
            <option value={10}>10 Questions</option>
          </select>

          <button
            type="button"
            disabled={generating || (genMode === 'note' && !effectiveNoteId)}
            onClick={() => void handleGenerate()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {generating
                ? 'Generating...'
                : genMode === 'module'
                  ? selectedFocusTopic
                    ? 'Generate Topic Quiz (A–E)'
                    : 'Generate Module Assessment'
                  : 'Generate 5-Option Quiz'}
            </span>
          </button>
        </div>

        {genError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
          >
            {genError}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quiz Library */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-3.5 border-b border-slate-200 space-y-2.5">
            <div className="text-xs font-semibold text-slate-500">
              Quizzes &amp; Assessments ({filteredQuizzes.length})
            </div>
            <select
              aria-label="Filter quizzes by Learning Path module"
              value={libraryModuleFilter}
              onChange={(e) => {
                const nextFilter = e.target.value;
                setLibraryModuleFilter(nextFilter);
                setAnswers({});
                setLatestResult(null);
                setConfirmDelete(false);
                setQuizActionError(null);
                const matching =
                  nextFilter === 'All'
                    ? quizzes
                    : quizzes.filter((q) => q.subject === nextFilter);
                if (matching.length > 0 && (!selectedQuizId || !matching.some((q) => q.id === selectedQuizId))) {
                  onSelectQuiz(matching[0].id);
                }
              }}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700"
            >
              <option value="All">All 19 DSA Modules</option>
              {PYTHON_TOPICS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-6 text-xs text-slate-500">Loading quizzes...</div>
            ) : filteredQuizzes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No quizzes in this module yet. Use the generator above to create a 5-option
                programming quiz or module assessment.
              </div>
            ) : (
              filteredQuizzes.map((quiz) => {
                const selected = activeQuiz?.id === quiz.id;
                const lastAttempt = quiz.attempts[quiz.attempts.length - 1];
                return (
                  <button
                    key={quiz.id}
                    type="button"
                    onClick={() => handleSelectQuiz(quiz.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      selected ? 'bg-sky-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {quiz.noteTitle}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{quiz.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {quiz.quizType === 'module-assessment' ? 'Module Assessment' : 'Topic Quiz'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{quiz.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{quiz.questions.length} Qs</span>
                      {lastAttempt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-emerald-700 font-medium">
                            Last {lastAttempt.percentage}%
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Active Quiz Runner */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6">
          {!activeQuiz ? (
            <div className="py-14 text-center text-sm text-slate-500">
              Select or generate a quiz or module assessment to begin practicing.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="pb-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>
                      {activeQuiz.quizType === 'module-assessment'
                        ? 'Module Completion Assessment'
                        : 'Topic Programming Quiz'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuiz.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuiz.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {activeQuiz.questions.length} questions (5 options A–E)
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">
                    {activeQuiz.noteTitle}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {latestResult && (
                    <button
                      type="button"
                      onClick={() => {
                        setLatestResult(null);
                        setAnswers({});
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>
                  )}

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
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-slate-200 rounded-md hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={async () => {
                          setDeleting(true);
                          setQuizActionError(null);
                          try {
                            await onDeleteQuiz(activeQuiz.id);
                            setConfirmDelete(false);
                          } catch (err) {
                            setQuizActionError(
                              err instanceof Error ? err.message : 'Unable to delete quiz.'
                            );
                            setConfirmDelete(false);
                          } finally {
                            setDeleting(false);
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-md disabled:opacity-50"
                      >
                        {deleting ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                        className="px-2 py-1.5 text-xs text-slate-600 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {quizActionError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
                >
                  {quizActionError}
                </div>
              )}

              {latestResult && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500">Assessment Result</div>
                    <div className="mt-0.5 text-xl font-semibold text-slate-900 font-mono tabular-nums">
                      {latestResult.score} / {latestResult.total} Correct ({latestResult.percentage}%)
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">
                    Attempt saved for {latestResult.learnerName}
                  </div>
                </div>
              )}

              <div className="space-y-6">
                {activeQuiz.questions.map((q, qIndex) => {
                  const chosen = latestResult ? latestResult.answers[qIndex] : answers[qIndex];
                  return (
                    <div
                      key={q.id}
                      className="p-5 border border-slate-200 rounded-md space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900 leading-snug">
                          <span className="font-mono tabular-nums text-slate-400 mr-2">
                            {qIndex + 1}.
                          </span>
                          {q.prompt}
                        </div>
                        {latestResult && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                              chosen === q.correctIndex ? 'text-emerald-700' : 'text-red-700'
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
                          if (latestResult) {
                            if (isRight) {
                              btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900';
                            } else if (isSelected) {
                              btnStyle = 'bg-red-50 border-red-300 text-red-900';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-sky-50 border-sky-600 text-sky-950 font-medium';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={Boolean(latestResult)}
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [qIndex]: optIdx }))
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

                      {latestResult && (
                        <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                          <span className="font-semibold text-slate-800">Explanation: </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!latestResult && (
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {answeredCount} of {activeQuiz.questions.length} answered
                  </span>
                  <button
                    type="button"
                    disabled={submitting || answeredCount < activeQuiz.questions.length}
                    onClick={() => void handleSubmitQuiz()}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
                  >
                    {submitting ? 'Grading...' : 'Submit Answers'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
        </>
      )}
    </div>
  );
}
