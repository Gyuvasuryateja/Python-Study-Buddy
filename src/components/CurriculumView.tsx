import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Code2,
  HelpCircle,
  Pencil,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  COMMON_COMPLEXITIES_TABLE,
  PYTHON_CURRICULUM,
  TOTAL_CURRICULUM_TOPICS,
  type CurriculumModule,
} from '../data/pythonCurriculum';
import { getTopicGuide } from '../data/topicGuides';
import type { PythonTopic, QuizDifficulty, QuizRecord, StudyNoteRecord } from '../types/study';
import { QUIZ_DIFFICULTIES } from '../types/study';

export interface ModuleAssessmentRequest {
  subject: PythonTopic;
  moduleTitle: string;
  topics: string[];
  focusTopic?: string;
  difficulty: QuizDifficulty;
  questionCount: number;
}

interface CurriculumViewProps {
  notes: StudyNoteRecord[];
  quizzes: QuizRecord[];
  onLearnTopicWithAI: (prefill: {
    subject: PythonTopic;
    curriculumTopic?: string;
    titleHint: string;
    rawContent: string;
    mode: 'ai' | 'manual';
  }) => void;
  onOpenNoteInStudio: (noteId: string) => void;
  onFilterModuleNotes: (moduleTopic: PythonTopic) => void;
  onStartModuleAssessment: (req: ModuleAssessmentRequest) => Promise<void>;
  onOpenQuiz: (quizId: string) => void;
}

function buildTopicPrompt(mod: CurriculumModule, groupTitle: string, topic: string): string {
  if (mod.number === '01') {
    return `Explain "${topic}" in Python for DSA preparation (from Module ${mod.number}: ${mod.title} -> ${groupTitle}). Include clear syntax rules, multiple runnable beginner-friendly Python 3 examples, and common edge cases.`;
  }
  return `Teach "${topic}" in Python 3.11+ (from Module ${mod.number}: ${mod.title} -> ${groupTitle}). Include clear intuition, multiple runnable Python code examples, Big-O time and space complexity analysis, common edge cases, and interview gotchas.`;
}

function findMatchingNote(
  notes: StudyNoteRecord[],
  moduleTopic: PythonTopic,
  topic: string
): StudyNoteRecord | undefined {
  const topicLower = topic.toLowerCase().trim();
  const exactMatch = notes.find(
    (n) => n.subject === moduleTopic && n.curriculumTopic.toLowerCase().trim() === topicLower
  );
  if (exactMatch) return exactMatch;

  const normalized = topicLower.replace(/[^a-z0-9]+/g, ' ').trim();
  const words = normalized.split(' ').filter((w) => w.length >= 3);
  return notes.find((n) => {
    if (n.subject !== moduleTopic) return false;
    const titleLower = n.title.toLowerCase();
    if (titleLower.includes(normalized)) return true;
    if (words.length > 0 && words.every((w) => titleLower.includes(w))) return true;
    return false;
  });
}

export function CurriculumView({
  notes,
  quizzes,
  onLearnTopicWithAI,
  onOpenNoteInStudio,
  onFilterModuleNotes,
  onStartModuleAssessment,
  onOpenQuiz,
}: CurriculumViewProps) {
  const [selectedModuleId, setSelectedModuleId] = useState(PYTHON_CURRICULUM[0].id);
  const [topicQuery, setTopicQuery] = useState('');
  const [expandedTopicKey, setExpandedTopicKey] = useState<string | null>(null);
  const [revealedGuideAnswers, setRevealedGuideAnswers] = useState<Record<string, boolean>>({});
  const [assessmentFocusTopic, setAssessmentFocusTopic] = useState('');
  const [assessmentDifficulty, setAssessmentDifficulty] =
    useState<QuizDifficulty>('Intermediate');
  const [assessmentCount, setAssessmentCount] = useState(8);
  const [assessmentBusy, setAssessmentBusy] = useState(false);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  const trimmedQuery = topicQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!trimmedQuery) return PYTHON_CURRICULUM;
    return PYTHON_CURRICULUM.map((mod) => {
      const moduleMatches =
        mod.title.toLowerCase().includes(trimmedQuery) ||
        mod.level.toLowerCase().includes(trimmedQuery) ||
        mod.description.toLowerCase().includes(trimmedQuery);

      if (moduleMatches) return mod;

      const matchingGroups = mod.groups
        .map((grp) => ({
          ...grp,
          topics: grp.topics.filter(
            (t) =>
              t.toLowerCase().includes(trimmedQuery) ||
              grp.groupTitle.toLowerCase().includes(trimmedQuery)
          ),
        }))
        .filter((grp) => grp.topics.length > 0);

      if (matchingGroups.length === 0) return null;
      return { ...mod, groups: matchingGroups };
    }).filter((m): m is CurriculumModule => m !== null);
  }, [trimmedQuery]);

  const activeModule =
    filteredModules.find((m) => m.id === selectedModuleId) || filteredModules[0] || null;

  const moduleNotesCount = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const note of notes) {
      counts[note.subject] = (counts[note.subject] || 0) + 1;
    }
    return counts;
  }, [notes]);

  const activeModuleNotes = useMemo(() => {
    if (!activeModule) return [];
    return notes.filter((n) => n.subject === activeModule.moduleTopic);
  }, [activeModule, notes]);

  const activeModuleAssessment = useMemo(() => {
    if (!activeModule) return null;
    return (
      quizzes.find(
        (q) => q.subject === activeModule.moduleTopic && q.quizType === 'module-assessment'
      ) || null
    );
  }, [activeModule, quizzes]);

  const handleRunAssessment = async (mod: CurriculumModule) => {
    setAssessmentBusy(true);
    setAssessmentError(null);
    try {
      const allTopics = mod.groups.flatMap((g) => g.topics);
      const validFocus =
        assessmentFocusTopic && allTopics.includes(assessmentFocusTopic)
          ? assessmentFocusTopic
          : undefined;
      await onStartModuleAssessment({
        subject: mod.moduleTopic,
        moduleTitle: mod.title,
        topics: allTopics,
        focusTopic: validFocus,
        difficulty: assessmentDifficulty,
        questionCount: assessmentCount,
      });
    } catch (err) {
      setAssessmentError(
        err instanceof Error ? err.message : 'Unable to generate module assessment.'
      );
    } finally {
      setAssessmentBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Path Overview Bar */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-base font-semibold text-slate-900">
            Structured 19-Module Python DSA Roadmap
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Follow Python Data Structures &amp; Algorithms sequentially from Programming Fundamentals
            and Big-O Complexity to Arrays, Trees, Graphs, Dynamic Programming, and Advanced DSA.
            Every topic expands with worked Python examples and practice Qs, plus Smart Notes and a
            5-option assessment per module.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span>{PYTHON_CURRICULUM.length} modules</span>
            <span aria-hidden="true">·</span>
            <span>{TOTAL_CURRICULUM_TOPICS} structured topics</span>
            <span aria-hidden="true">·</span>
            <span>{notes.length} saved study notes</span>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={topicQuery}
            onChange={(e) => setTopicQuery(e.target.value)}
            placeholder="Find a DSA topic (e.g. Kadane, Dijkstra, DP)..."
            aria-label="Search curriculum topics"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
          />
        </div>
      </section>

      {filteredModules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-2">
          <div className="text-sm font-semibold text-slate-900">No matching DSA topics</div>
          <p className="text-xs text-slate-500">
            Try searching for another term like &ldquo;Binary Search&rdquo;, &ldquo;Recursion&rdquo;,
            or &ldquo;Knapsack&rdquo;, or clear the search box.
          </p>
          <button
            type="button"
            onClick={() => setTopicQuery('')}
            className="mt-2 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Module Rail (01 -> 19) */}
          <section className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 text-xs font-semibold text-slate-500">
              Curriculum Modules ({filteredModules.length})
            </div>
            <div className="divide-y divide-slate-200 max-h-[760px] overflow-y-auto">
              {filteredModules.map((mod) => {
                const isSelected = activeModule?.id === mod.id;
                const topicCount = mod.groups.reduce((acc, g) => acc + g.topics.length, 0);
                const savedCount = moduleNotesCount[mod.moduleTopic] || 0;
                const modAssess = quizzes.find(
                  (q) => q.subject === mod.moduleTopic && q.quizType === 'module-assessment'
                );
                const lastAssessScore =
                  modAssess && modAssess.attempts.length > 0
                    ? modAssess.attempts[modAssess.attempts.length - 1].percentage
                    : null;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setSelectedModuleId(mod.id);
                      setExpandedTopicKey(null);
                      setAssessmentFocusTopic('');
                      setAssessmentError(null);
                    }}
                    className={`w-full text-left px-4 py-3.5 transition-colors focus-visible:outline-none ${
                      isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-slate-900 leading-snug">
                        <span className="font-mono tabular-nums text-sky-700 mr-2">
                          {mod.number}.
                        </span>
                        {mod.title}
                      </div>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pl-6">
                      <span>{mod.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{topicCount} topics</span>
                      {savedCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-emerald-700 font-medium">
                            {savedCount} {savedCount === 1 ? 'note' : 'notes'}
                          </span>
                        </>
                      )}
                      {lastAssessScore !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-sky-700 font-medium">
                            Assessment {lastAssessScore}%
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Module Syllabus Stage */}
          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
            {activeModule && (
              <div>
                <div className="p-6 border-b border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums font-semibold text-sky-700">
                          Module {activeModule.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeModule.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {activeModule.groups.reduce((acc, g) => acc + g.topics.length, 0)} topics
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-slate-900">
                        {activeModule.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {activeModule.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {activeModuleNotes.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onFilterModuleNotes(activeModule.moduleTopic)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Saved Notes ({activeModuleNotes.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onLearnTopicWithAI({
                            subject: activeModule.moduleTopic,
                            titleHint: `${activeModule.title} Study Guide`,
                            rawContent: `Create a comprehensive Python study guide covering Module ${activeModule.number} (${activeModule.title}): ${activeModule.groups
                              .map((g) => `${g.groupTitle}: ${g.topics.join(', ')}`)
                              .join('; ')}. Include clear runnable Python code examples.`,
                            mode: 'ai',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Module Overview Notes</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Structured Groups & Topics */}
                <div className="p-6 space-y-7">
                  {activeModule.number === '02' && (
                    <div className="border border-slate-200 rounded-md overflow-hidden bg-slate-50/40">
                      <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">
                          Common Time Complexities Reference
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          O(1) → O(n!)
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 bg-white text-slate-500 font-semibold">
                              <th className="py-2 pl-4 pr-3">Complexity</th>
                              <th className="py-2 px-3">Meaning</th>
                              <th className="py-2 pl-3 pr-4">Common DSA Example</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 bg-white">
                            {COMMON_COMPLEXITIES_TABLE.map((row) => (
                              <tr key={row.complexity}>
                                <td className="py-2 pl-4 pr-3 font-mono font-semibold text-sky-800 whitespace-nowrap">
                                  {row.complexity}
                                </td>
                                <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                                  {row.meaning}
                                </td>
                                <td className="py-2 pl-3 pr-4 text-slate-600">{row.example}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeModule.groups.map((group, groupIdx) => (
                    <div key={group.groupTitle} className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <h4 className="text-sm font-semibold text-slate-900">
                          <span className="font-mono tabular-nums text-slate-400 mr-2">
                            {activeModule.number}.{groupIdx + 1}
                          </span>
                          {group.groupTitle}
                        </h4>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {group.topics.length} {group.topics.length === 1 ? 'topic' : 'topics'}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-md overflow-hidden">
                        {group.topics.map((topic, topicIdx) => {
                          const existingNote = findMatchingNote(
                            notes,
                            activeModule.moduleTopic,
                            topic
                          );
                          const topicKey = `${activeModule.id}::${group.groupTitle}::${topic}`;
                          const isExpanded = expandedTopicKey === topicKey;
                          const guide = getTopicGuide(topic, activeModule.moduleTopic);

                          return (
                            <div key={topicKey} className="bg-white">
                              <div className="px-4 py-3 hover:bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 transition-colors">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedTopicKey((prev) =>
                                      prev === topicKey ? null : topicKey
                                    )
                                  }
                                  className="flex items-center gap-2.5 min-w-0 text-left flex-1 focus-visible:outline-none"
                                >
                                  <span className="font-mono tabular-nums text-xs text-slate-400 w-6 shrink-0">
                                    {String(topicIdx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="text-sm font-medium text-slate-900">
                                    {topic}
                                  </span>
                                  {guide && (
                                    <span className="text-xs font-mono tabular-nums text-slate-500 hidden sm:inline whitespace-nowrap">
                                      · {guide.examples.length} examples · {guide.exampleQuestions.length} Qs
                                    </span>
                                  )}
                                  {existingNote && (
                                    <span className="text-xs text-emerald-700 font-medium whitespace-nowrap">
                                      · Note Saved
                                    </span>
                                  )}
                                </button>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {guide && (
                                    <button
                                      type="button"
                                      aria-expanded={isExpanded}
                                      onClick={() =>
                                        setExpandedTopicKey((prev) =>
                                          prev === topicKey ? null : topicKey
                                        )
                                      }
                                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                                        isExpanded
                                          ? 'bg-slate-900 text-white border-slate-900'
                                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {isExpanded ? (
                                        <ChevronUp className="h-3 w-3" />
                                      ) : (
                                        <ChevronDown className="h-3 w-3" />
                                      )}
                                      <span>Study Guide</span>
                                    </button>
                                  )}
                                  {existingNote && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenNoteInStudio(existingNote.id)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 whitespace-nowrap"
                                    >
                                      <span>Open Note</span>
                                      <ArrowRight className="h-3 w-3" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onLearnTopicWithAI({
                                        subject: activeModule.moduleTopic,
                                        curriculumTopic: topic,
                                        titleHint: topic,
                                        rawContent: buildTopicPrompt(
                                          activeModule,
                                          group.groupTitle,
                                          topic
                                        ),
                                        mode: 'ai',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 whitespace-nowrap"
                                  >
                                    <Sparkles className="h-3 w-3" />
                                    <span>Smart Notes</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onLearnTopicWithAI({
                                        subject: activeModule.moduleTopic,
                                        curriculumTopic: topic,
                                        titleHint: topic,
                                        rawContent: '',
                                        mode: 'manual',
                                      })
                                    }
                                    title={`Write your own note for ${topic}`}
                                    aria-label={`Write manual note for ${topic}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-100 whitespace-nowrap"
                                  >
                                    <Pencil className="h-3 w-3" />
                                    <span>Write</span>
                                  </button>
                                </div>
                              </div>

                              {isExpanded && guide && (
                                <div className="px-5 py-5 bg-slate-50/80 border-t border-slate-200 space-y-5">
                                  <div className="space-y-2.5">
                                    <div className="text-xs font-semibold text-sky-800">
                                      In-Depth Guide · {topic}
                                    </div>
                                    <p className="text-sm font-medium text-slate-900 leading-relaxed">
                                      {guide.summary}
                                    </p>
                                    <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                                      {guide.explanation.map((para, pIdx) => (
                                        <p key={pIdx}>{para}</p>
                                      ))}
                                    </div>
                                  </div>

                                  {guide.keyRules.length > 0 && (
                                    <div className="p-3.5 bg-white border border-slate-200 rounded-md space-y-2">
                                      <div className="text-xs font-semibold text-slate-700">
                                        Key Rules &amp; Common Pitfalls
                                      </div>
                                      <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                                        {guide.keyRules.map((rule, rIdx) => (
                                          <li key={rIdx} className="leading-relaxed">
                                            {rule}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {guide.examples.length > 0 && (
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                        <Code2 className="h-3.5 w-3.5 text-sky-700" />
                                        <span>
                                          Worked Python Examples ({guide.examples.length})
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-1 gap-3">
                                        {guide.examples.map((ex, exIdx) => (
                                          <div
                                            key={exIdx}
                                            className="bg-white border border-slate-200 rounded-md overflow-hidden"
                                          >
                                            <div className="px-3.5 py-2 bg-slate-100/80 border-b border-slate-200 text-xs font-semibold text-slate-800 font-mono tabular-nums">
                                              Example {exIdx + 1}: {ex.title}
                                            </div>
                                            <div className="p-3.5 space-y-2.5">
                                              <pre className="p-3 bg-slate-900 text-slate-100 rounded text-[11px] font-mono overflow-x-auto leading-relaxed">
                                                <code>{ex.code}</code>
                                              </pre>
                                              {ex.output && (
                                                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono text-emerald-800 whitespace-pre-wrap">
                                                  <span className="font-semibold text-slate-500 mr-2">
                                                    Output:
                                                  </span>
                                                  {ex.output}
                                                </div>
                                              )}
                                              <p className="text-xs text-slate-600 leading-relaxed">
                                                {ex.walkthrough}
                                              </p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {guide.exampleQuestions.length > 0 && (
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                        <HelpCircle className="h-3.5 w-3.5 text-sky-700" />
                                        <span>
                                          Example Practice Questions (
                                          {guide.exampleQuestions.length})
                                        </span>
                                      </div>
                                      <div className="space-y-2.5">
                                        {guide.exampleQuestions.map((eq, qIdx) => {
                                          const answerKey = `${topicKey}::${qIdx}`;
                                          const isRevealed = Boolean(
                                            revealedGuideAnswers[answerKey]
                                          );
                                          return (
                                            <div
                                              key={qIdx}
                                              className="p-3.5 bg-white border border-slate-200 rounded-md space-y-2.5"
                                            >
                                              <div className="text-xs font-medium text-slate-900 leading-relaxed">
                                                <span className="font-mono tabular-nums text-sky-700 mr-1.5">
                                                  Q{qIdx + 1}.
                                                </span>
                                                {eq.question}
                                              </div>
                                              {eq.code && (
                                                <pre className="p-2.5 bg-slate-900 text-slate-100 rounded text-[11px] font-mono overflow-x-auto leading-relaxed">
                                                  <code>{eq.code}</code>
                                                </pre>
                                              )}
                                              <div>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setRevealedGuideAnswers((prev) => ({
                                                      ...prev,
                                                      [answerKey]: !prev[answerKey],
                                                    }))
                                                  }
                                                  className="px-2.5 py-1 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded hover:bg-sky-100"
                                                >
                                                  {isRevealed ? 'Hide Answer' : 'Show Answer'}
                                                </button>
                                              </div>
                                              {isRevealed && (
                                                <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded text-xs space-y-1">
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
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* End-of-Module Completion Assessment */}
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
                          <Award className="h-4 w-4" />
                          <span>End-of-Module Programming Assessment</span>
                        </div>
                        <h4 className="text-base font-semibold text-slate-900">
                          Assess Your Mastery of Module {activeModule.number}: {activeModule.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Take a code-grounded objective quiz with 5 options per question (A–E)
                          spanning the entire module or focused on any specific topic above.
                        </p>
                      </div>

                      {activeModuleAssessment && (
                        <button
                          type="button"
                          onClick={() => onOpenQuiz(activeModuleAssessment.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 whitespace-nowrap"
                        >
                          <span>
                            {activeModuleAssessment.attempts.length > 0
                              ? `Open Assessment (Last ${
                                  activeModuleAssessment.attempts[
                                    activeModuleAssessment.attempts.length - 1
                                  ].percentage
                                }%)`
                              : 'Open Saved Assessment'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {assessmentError && (
                      <div
                        role="alert"
                        className="px-3.5 py-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
                      >
                        {assessmentError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          aria-label="Assessment scope or topic"
                          value={assessmentFocusTopic}
                          onChange={(e) => setAssessmentFocusTopic(e.target.value)}
                          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800 max-w-[240px]"
                        >
                          <option value="">Full Module Assessment</option>
                          {activeModule.groups.map((grp) => (
                            <optgroup key={grp.groupTitle} label={grp.groupTitle}>
                              {grp.topics.map((topic) => (
                                <option key={`${grp.groupTitle}-${topic}`} value={topic}>
                                  {topic}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <select
                          aria-label="Assessment difficulty"
                          value={assessmentDifficulty}
                          onChange={(e) =>
                            setAssessmentDifficulty(e.target.value as QuizDifficulty)
                          }
                          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-800"
                        >
                          {QUIZ_DIFFICULTIES.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label="Assessment question count"
                          value={assessmentCount}
                          onChange={(e) => setAssessmentCount(Number(e.target.value))}
                          className="px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md text-slate-800"
                        >
                          <option value={5}>5 Questions (A–E)</option>
                          <option value={8}>8 Questions (A–E)</option>
                          <option value={10}>10 Questions (A–E)</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={assessmentBusy}
                        onClick={() => void handleRunAssessment(activeModule)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50 whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {assessmentBusy
                            ? 'Generating...'
                            : assessmentFocusTopic
                              ? `Quiz: ${assessmentFocusTopic}`
                              : `Start Module ${activeModule.number} Assessment`}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
