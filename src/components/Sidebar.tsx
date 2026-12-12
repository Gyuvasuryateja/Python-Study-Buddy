import { BarChart3, BookOpen, CheckSquare, Layers, ListOrdered, LogIn, LogOut, X } from 'lucide-react';
import type { PublicUser, WorkspaceView } from '../types/study';
import { UserAvatar } from './UserAvatar';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  noteCount: number;
  quizCount: number;
  flashcardCount: number;
  currentUser: PublicUser | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  noteCount,
  quizCount,
  flashcardCount,
  currentUser,
  onOpenAuth,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: typeof BookOpen;
    count?: number;
  }> = [
    { id: 'curriculum', label: 'Learning Path', icon: ListOrdered, count: 19 },
    { id: 'notes', label: 'Python Notes', icon: BookOpen, count: noteCount },
    { id: 'quizzes', label: 'Python Quizzes', icon: CheckSquare, count: quizCount },
    { id: 'flashcards', label: 'Flashcard Deck', icon: Layers, count: flashcardCount },
    { id: 'progress', label: 'Study Progress', icon: BarChart3 },
  ];

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#F1F5F9] border-r border-slate-200 w-64">
      <div>
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              onSelectView('curriculum');
              onCloseMobile();
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
          >
            Python Study Buddy
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="px-3 py-5 space-y-1" aria-label="Study workspace">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isActive
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-sky-700' : 'text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span className="font-mono tabular-nums text-xs text-slate-500">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-5 pt-4 pb-3 border-t border-slate-200 space-y-2">
          <div className="text-xs font-medium text-slate-500">Python DSA Study Flow</div>
          <ol className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li>01. Follow the 19-module DSA Learning Path from Fundamentals to Advanced DSA.</li>
            <li>02. Review Smart Notes, code examples, and debugging flashcards per topic.</li>
            <li>03. Take 5-option Python DSA quizzes and track mastery by module.</li>
          </ol>
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 bg-[#F1F5F9]">
        {currentUser ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar name={currentUser.name} size="md" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{currentUser.role}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LogIn className="h-3.5 w-3.5 text-slate-600" />
            <span>Create Account / Sign In</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
