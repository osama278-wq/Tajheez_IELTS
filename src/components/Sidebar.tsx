import {
  LayoutDashboard,
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  Clock,
  RotateCcw,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/ielts';
import { formatBand } from '../utils/ieltsScoring';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  overallBand: number | null;
  targetBand: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenResetModal: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  group: 'overview' | 'skills' | 'exam';
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', group: 'overview', icon: LayoutDashboard },
  { id: 'listening', label: 'Listening', group: 'skills', icon: Headphones },
  { id: 'reading', label: 'Academic Reading', group: 'skills', icon: BookOpen },
  { id: 'writing', label: 'Academic Writing', group: 'skills', icon: PenTool },
  { id: 'speaking', label: 'Speaking Simulator', group: 'skills', icon: Mic },
  { id: 'mock', label: 'Full Mock Test', group: 'exam', icon: Clock },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  overallBand,
  targetBand,
  isOpenMobile,
  onCloseMobile,
  onOpenResetModal,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderGroup = (
    group: 'overview' | 'skills' | 'exam',
    heading?: string,
  ) => {
    const items = NAV_ITEMS.filter((item) => item.group === group);
    return (
      <div className="space-y-1">
        {heading && (
          <p className="px-3 pt-4 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            {heading}
          </p>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 dark:focus-visible:outline-navy-300 ${
                isActive
                  ? 'bg-navy-900 text-white dark:bg-navy-700 dark:text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="font-serif text-lg font-semibold tracking-tight text-navy-900 dark:text-white whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
        >
          Meridian IELTS
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Primary study navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        {renderGroup('overview')}
        {renderGroup('skills', 'Skill Modules')}
        {renderGroup('exam', 'Examination')}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div className="flex items-baseline justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>Estimated / Target</span>
          <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
            {formatBand(overallBand)} / {targetBand.toFixed(1)}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenResetModal}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-200/70 dark:text-slate-300 dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Saved Progress</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
