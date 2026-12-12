import { Menu, Plus } from 'lucide-react';
import type { PublicUser, WorkspaceView } from '../types/study';

interface TopBarProps {
  activeView: WorkspaceView;
  currentUser: PublicUser | null;
  onOpenMobileMenu: () => void;
  onGenerateNotes: () => void;
  onOpenAuth: () => void;
}

const VIEW_LABELS: Record<WorkspaceView, string> = {
  curriculum: 'Python Learning Path',
  notes: 'Python Notes Studio',
  quizzes: 'Python Practice Quizzes',
  flashcards: 'Python Flashcards',
  progress: 'Study Progress',
};

export function TopBar({
  activeView,
  currentUser,
  onOpenMobileMenu,
  onGenerateNotes,
  onOpenAuth,
}: TopBarProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-8 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 whitespace-nowrap">Python Study Buddy</span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-semibold text-slate-900 truncate">{VIEW_LABELS[activeView]}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {!currentUser && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 transition-colors rounded-md"
          >
            Sign In
          </button>
        )}
        <button
          type="button"
          onClick={onGenerateNotes}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Python Note</span>
        </button>
      </div>
    </header>
  );
}
