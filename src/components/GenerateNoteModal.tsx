import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ApiError } from '../api/client';
import { PYTHON_CURRICULUM } from '../data/pythonCurriculum';
import type { PythonTopic } from '../types/study';
import { PYTHON_TOPICS } from '../types/study';

export interface NoteModalPrefill {
  subject: PythonTopic;
  curriculumTopic?: string;
  titleHint: string;
  rawContent: string;
  mode?: 'ai' | 'manual';
}

interface GenerateNoteModalProps {
  open: boolean;
  prefill?: NoteModalPrefill | null;
  onClose: () => void;
  onGenerate: (input: {
    titleHint?: string;
    subject: PythonTopic;
    curriculumTopic?: string;
    rawContent: string;
  }) => Promise<void>;
  onCreateManual: (input: {
    title: string;
    subject: PythonTopic;
    curriculumTopic?: string;
    rawContent: string;
    summary: string;
    codeExample: string;
  }) => Promise<void>;
}

const PYTHON_STARTER_TOPICS: Array<{
  label: string;
  subject: PythonTopic;
  curriculumTopic: string;
  titleHint: string;
  rawContent: string;
}> = [
  {
    label: "Kadane's Algorithm",
    subject: '3. Arrays',
    curriculumTopic: "Kadane's Algorithm",
    titleHint: "Kadane's Maximum Subarray Algorithm in Python",
    rawContent:
      "Explain Kadane's Algorithm in Python for O(n) time and O(1) space maximum contiguous subarray sum, including handling all-negative arrays and tracking start/end indices.",
  },
  {
    label: 'Dijkstra Shortest Path',
    subject: '16. Graphs',
    curriculumTopic: "Dijkstra's Algorithm",
    titleHint: "Dijkstra's Shortest Path with heapq in Python",
    rawContent:
      "Explain Dijkstra's Algorithm using Python heapq priority queues, lazy stale-distance skipping, O((V+E) log V) complexity, and why negative edge weights require Bellman-Ford.",
  },
  {
    label: '0/1 Knapsack DP',
    subject: '18. Dynamic Programming (DP)',
    curriculumTopic: '0/1 Knapsack',
    titleHint: '0/1 Knapsack Memoization, Tabulation & 1D Space Optimization',
    rawContent:
      'Explain 0/1 Knapsack in Python from top-down memoization to 2D tabulation and 1D backward-loop space optimization, contrasting with Unbounded Knapsack forward iteration.',
  },
];

export function GenerateNoteModal({
  open,
  prefill,
  onClose,
  onGenerate,
  onCreateManual,
}: GenerateNoteModalProps) {
  const [mode, setMode] = useState<'ai' | 'manual'>('ai');
  const [titleHint, setTitleHint] = useState('');
  const [subject, setSubject] = useState<PythonTopic>('1. Programming Fundamentals');
  const [curriculumTopic, setCurriculumTopic] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [manualSummary, setManualSummary] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeModuleDef = useMemo(
    () => PYTHON_CURRICULUM.find((m) => m.moduleTopic === subject) || PYTHON_CURRICULUM[0],
    [subject]
  );

  useEffect(() => {
    if (!open) return;
    if (prefill) {
      setMode(prefill.mode || 'ai');
      setSubject(prefill.subject);
      setCurriculumTopic(prefill.curriculumTopic || '');
      setTitleHint(prefill.titleHint);
      setRawContent(prefill.rawContent);
      setManualSummary('');
      setManualCode('');
      setErrorMsg(null);
    } else {
      setMode('ai');
      setSubject('1. Programming Fundamentals');
      setCurriculumTopic('');
      setTitleHint('');
      setRawContent('');
      setManualSummary('');
      setManualCode('');
      setErrorMsg(null);
    }
  }, [open, prefill]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleModuleChange = (nextSubject: PythonTopic) => {
    setSubject(nextSubject);
    setCurriculumTopic('');
  };

  const handleTopicSelect = (nextTopic: string) => {
    setCurriculumTopic(nextTopic);
    if (nextTopic && nextTopic !== 'Full Module Overview') {
      if (!titleHint.trim() || titleHint === curriculumTopic) {
        setTitleHint(nextTopic);
      }
      if (mode === 'ai' && !rawContent.trim()) {
        setRawContent(
          `Explain "${nextTopic}" from ${activeModuleDef.moduleTopic} in clear, beginner-friendly language with runnable Python 3 programming examples and common edge cases.`
        );
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'ai') {
      if (rawContent.trim().length < 10) {
        setErrorMsg('Please enter at least 10 characters of Python notes or a topic.');
        return;
      }
      setSubmitting(true);
      try {
        await onGenerate({
          titleHint: titleHint.trim() || undefined,
          subject,
          curriculumTopic: curriculumTopic.trim() || undefined,
          rawContent: rawContent.trim(),
        });
        setTitleHint('');
        setCurriculumTopic('');
        setRawContent('');
        onClose();
      } catch (err) {
        setErrorMsg(
          err instanceof ApiError ? err.message : 'Unable to generate Python Smart Notes.'
        );
      } finally {
        setSubmitting(false);
      }
    } else {
      if (titleHint.trim().length < 3 || manualSummary.trim().length < 10) {
        setErrorMsg('Please enter a title (3+ chars) and summary (10+ chars).');
        return;
      }
      setSubmitting(true);
      try {
        await onCreateManual({
          title: titleHint.trim(),
          subject,
          curriculumTopic: curriculumTopic.trim() || undefined,
          summary: manualSummary.trim(),
          codeExample: manualCode,
          rawContent: rawContent.trim() || manualSummary.trim(),
        });
        setTitleHint('');
        setCurriculumTopic('');
        setRawContent('');
        setManualSummary('');
        setManualCode('');
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof ApiError ? err.message : 'Unable to save note.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/35" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="New Python study note"
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg"
      >
        <div className="px-6 h-14 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">New Python Study Note</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => {
                setMode('ai');
                setErrorMsg(null);
              }}
              className={`py-1.5 text-xs font-medium rounded transition-colors ${
                mode === 'ai' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Generate Smart Notes with Gemini
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('manual');
                setErrorMsg(null);
              }}
              className={`py-1.5 text-xs font-medium rounded transition-colors ${
                mode === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Write Manual Note
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
            >
              {errorMsg}
            </div>
          )}

          {mode === 'ai' && (
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500">Suggested Python Topics</div>
              <div className="flex flex-wrap gap-2">
                {PYTHON_STARTER_TOPICS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setSubject(sample.subject);
                      setCurriculumTopic(sample.curriculumTopic);
                      setTitleHint(sample.titleHint);
                      setRawContent(sample.rawContent);
                      setErrorMsg(null);
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Learning Path Module
              </label>
              <select
                value={subject}
                onChange={(e) => handleModuleChange(e.target.value as PythonTopic)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                {PYTHON_TOPICS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Curriculum Topic
              </label>
              <select
                value={curriculumTopic}
                onChange={(e) => handleTopicSelect(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                <option value="">General / Custom Topic</option>
                <option value="Full Module Overview">Full Module Overview</option>
                {activeModuleDef.groups.map((grp) => (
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
              {mode === 'ai' ? 'Note Title (Optional)' : 'Note Title'}
            </label>
            <input
              type="text"
              required={mode === 'manual'}
              value={titleHint}
              onChange={(e) => setTitleHint(e.target.value)}
              placeholder={
                mode === 'ai'
                  ? 'Auto-generated from topic if blank'
                  : 'e.g., Python Dictionaries & Hash Maps'
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
            />
          </div>

          {mode === 'manual' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Summary</label>
                <textarea
                  rows={3}
                  required
                  value={manualSummary}
                  onChange={(e) => setManualSummary(e.target.value)}
                  placeholder="Write a concise summary of this Python concept..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Python Code Example (Optional)
                </label>
                <textarea
                  rows={5}
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder={'def greet(name: str) -> str:\n    return f"Hello, {name}"'}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {mode === 'ai'
                ? 'Python Topic, Lecture Notes, or Code Snippet to Explain'
                : 'Detailed Notes (Optional)'}
            </label>
            <textarea
              rows={mode === 'ai' ? 6 : 3}
              required={mode === 'ai'}
              value={rawContent}
              onChange={(e) => setRawContent(e.target.value)}
              placeholder={
                mode === 'ai'
                  ? 'Enter any Python concept (e.g. "Python GIL and multiprocessing") or paste Python code/notes to generate a structured breakdown, examples, and flashcards...'
                  : 'Additional study notes...'
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md disabled:opacity-50"
            >
              {mode === 'ai' && <Sparkles className="h-3.5 w-3.5" />}
              <span>
                {submitting
                  ? mode === 'ai'
                    ? 'Generating...'
                    : 'Saving...'
                  : mode === 'ai'
                    ? 'Generate Python Notes'
                    : 'Save Note'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
