import { useEffect, useMemo, useState } from 'react';
import { PYTHON_CURRICULUM } from '../data/pythonCurriculum';
import type { PublicUser, StudyNoteRecord } from '../types/study';
import { PYTHON_TOPICS } from '../types/study';
import { FlashcardFace } from './FlashcardFace';

interface FlashcardsViewProps {
  notes: StudyNoteRecord[];
  currentUser: PublicUser | null;
  onRequireAuth: () => void;
  onToggleMastered: (noteId: string, flashcardId: string, mastered: boolean) => Promise<void>;
}

export function FlashcardsView({
  notes,
  currentUser,
  onRequireAuth,
  onToggleMastered,
}: FlashcardsViewProps) {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const selectedModuleDef = useMemo(
    () => PYTHON_CURRICULUM.find((m) => m.moduleTopic === subjectFilter) || null,
    [subjectFilter]
  );

  const deck = useMemo(() => {
    const cards: Array<{
      id: string;
      noteId: string;
      noteTitle: string;
      subject: string;
      curriculumTopic: string;
      front: string;
      back: string;
      mastered: boolean;
    }> = [];

    for (const note of notes) {
      if (subjectFilter !== 'All' && note.subject !== subjectFilter) continue;
      if (topicFilter !== 'All') {
        const needle = topicFilter.toLowerCase();
        const matchesTopic =
          note.curriculumTopic.toLowerCase() === needle ||
          note.title.toLowerCase().includes(needle);
        if (!matchesTopic) continue;
      }
      for (const card of note.flashcards) {
        if (onlyUnmastered && card.mastered) continue;
        cards.push({
          id: card.id,
          noteId: note.id,
          noteTitle: note.title,
          subject: note.subject,
          curriculumTopic: note.curriculumTopic || '',
          front: card.front,
          back: card.back,
          mastered: card.mastered,
        });
      }
    }
    return cards;
  }, [notes, subjectFilter, topicFilter, onlyUnmastered]);

  const safeIdx = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const activeCard = deck[safeIdx] || null;
  const activeCardId = activeCard?.id || null;

  useEffect(() => {
    setFlipped(false);
    setToggleError(null);
  }, [activeCardId]);

  const handleToggle = async () => {
    if (!activeCard) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setToggling(true);
    setToggleError(null);
    try {
      await onToggleMastered(activeCard.noteId, activeCard.id, !activeCard.mastered);
    } catch (err) {
      setToggleError(
        err instanceof Error ? err.message : 'Unable to update flashcard status.'
      );
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Python Code-Error Flashcards</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Find the error in each Python code snippet, then flip the card to reveal the answer and
            corrected code on the back.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setTopicFilter('All');
              setIndex(0);
              setFlipped(false);
            }}
            aria-label="Filter deck by Learning Path module"
            className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700"
          >
            <option value="All">All 19 DSA Modules</option>
            {PYTHON_TOPICS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {selectedModuleDef && (
            <select
              value={topicFilter}
              onChange={(e) => {
                setTopicFilter(e.target.value);
                setIndex(0);
                setFlipped(false);
              }}
              aria-label="Filter deck by curriculum topic"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 max-w-[220px]"
            >
              <option value="All">All Module Topics</option>
              {selectedModuleDef.groups.map((grp) => (
                <optgroup key={grp.groupTitle} label={grp.groupTitle}>
                  {grp.topics.map((t) => (
                    <option key={`${grp.groupTitle}-${t}`} value={t}>
                      {t}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => {
              setOnlyUnmastered(!onlyUnmastered);
              setIndex(0);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              onlyUnmastered
                ? 'bg-sky-50 text-sky-800 border-sky-200'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Needs Review Only
          </button>
        </div>
      </div>

      {!activeCard ? (
        <div className="bg-white border border-slate-200 rounded-lg p-14 text-center space-y-2">
          <div className="text-sm font-semibold text-slate-900">No flashcards in this filter</div>
          <p className="text-xs text-slate-500">
            {onlyUnmastered
              ? 'All Python cards in this filter are marked mastered.'
              : 'Generate Smart Notes for this Learning Path topic to add flashcards.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                Card {safeIdx + 1} / {deck.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeCard.subject}</span>
              {activeCard.curriculumTopic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-700 font-medium">{activeCard.curriculumTopic}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[260px]">{activeCard.noteTitle}</span>
            </div>
            <span
              className={
                activeCard.mastered
                  ? 'text-emerald-700 font-semibold'
                  : 'text-amber-700 font-medium'
              }
            >
              {activeCard.mastered ? 'Mastered' : 'Needs Review'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped(!flipped)}
            className="w-full min-h-[260px] p-6 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg text-left flex flex-col justify-between gap-4 transition-colors"
          >
            <span className="text-xs font-medium text-slate-500">
              {flipped
                ? 'Back — Error Explanation & Fix (Click to flip back)'
                : 'Front — Find the Error in This Python Code (Click to flip)'}
            </span>
            <div className="flex-1 flex items-center w-full">
              <FlashcardFace content={flipped ? activeCard.back : activeCard.front} />
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => {
                  setIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safeIdx >= deck.length - 1}
                onClick={() => {
                  setIndex((i) => Math.min(deck.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>

            <button
              type="button"
              disabled={toggling}
              onClick={() => void handleToggle()}
              className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors disabled:opacity-50 ${
                activeCard.mastered
                  ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  : 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {toggling
                ? 'Saving...'
                : activeCard.mastered
                  ? 'Mark Needs Review'
                  : 'Mark Mastered'}
            </button>
          </div>

          {toggleError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-md"
            >
              {toggleError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
