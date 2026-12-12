import type { StudyAnalyticsSummary } from '../types/study';

interface ProgressViewProps {
  summary: StudyAnalyticsSummary | null;
  loading: boolean;
}

export function ProgressView({ summary, loading }: ProgressViewProps) {
  if (loading && !summary) {
    return (
      <div className="space-y-6">
        <div className="h-28 bg-white border border-slate-200 rounded-lg animate-pulse" />
        <div className="h-64 bg-white border border-slate-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
        Study progress metrics are currently unavailable.
      </div>
    );
  }

  const masteryRate =
    summary.totals.totalFlashcards === 0
      ? 0
      : Math.round((summary.totals.masteredFlashcards / summary.totals.totalFlashcards) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Python Study Progress</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Real-time retention and quiz accuracy tracked across Python curriculum topics.
        </p>
      </div>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Python Notes</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {summary.totals.totalNotes}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {summary.totals.bookmarkedNotes} bookmarked
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Flashcards Mastered</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {summary.totals.masteredFlashcards}/{summary.totals.totalFlashcards}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {masteryRate}% deck retention
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Python Quizzes</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {summary.totals.totalQuizzes}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {summary.totals.totalAttempts} graded attempts
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Average Quiz Score</div>
          <div className="mt-1.5 text-2xl font-semibold text-emerald-700 font-mono tabular-nums">
            {summary.totals.totalAttempts > 0 ? `${summary.totals.averageQuizScore}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {summary.totals.totalAttempts > 0 ? 'Across completed quizzes' : 'No attempts yet'}
          </div>
        </div>
      </section>

      {/* Topic Mastery Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Breakdown by Python Topic</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 pl-6 pr-3">Python Category</th>
                <th className="py-3 px-3 text-right">Notes</th>
                <th className="py-3 px-3 text-right">Flashcards Mastered</th>
                <th className="py-3 px-3 text-right">Quizzes</th>
                <th className="py-3 pl-3 pr-6 text-right">Avg Quiz Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {summary.bySubject.map((row) => (
                <tr key={row.subject} className="h-11">
                  <td className="py-2.5 pl-6 pr-3 font-medium text-slate-900">{row.subject}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.notes}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.masteredCards}/{row.totalCards}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.quizzes}
                  </td>
                  <td className="py-2.5 pl-3 pr-6 text-right font-mono tabular-nums text-slate-900 font-medium">
                    {row.avgScore !== null ? `${row.avgScore}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Quiz Attempts */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Your Graded Quiz History</h3>
        </div>
        {summary.recentAttempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No quizzes completed yet. Take a Python quiz to record your first real score.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-6 pr-3">Quiz Topic</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Difficulty</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 pl-3 pr-6 text-right">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {summary.recentAttempts.map((att) => (
                  <tr key={att.id} className="h-11">
                    <td className="py-2.5 pl-6 pr-3 font-medium text-slate-900">
                      {att.noteTitle}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{att.subject}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{att.difficulty}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs font-semibold text-emerald-700">
                      {att.score}/{att.total} ({att.percentage}%)
                    </td>
                    <td className="py-2.5 pl-3 pr-6 text-right font-mono tabular-nums text-xs text-slate-500">
                      {new Date(att.completedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
