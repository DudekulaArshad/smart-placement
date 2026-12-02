import {
  Bot,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { StudentProfile } from '@/types/placement';

export type NavTab =
  | 'overview'
  | 'drives'
  | 'tracker'
  | 'prep'
  | 'assistant'
  | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  profile: StudentProfile;
  eligibleCount: number;
  totalDrivesCount: number;
  activeAppCount: number;
  storedChatsCount: number;
}

export function Navbar({
  activeTab,
  onTabChange,
  profile,
  eligibleCount,
  totalDrivesCount,
  activeAppCount,
  storedChatsCount,
}: NavbarProps) {
  const navItems: {
    id: NavTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'drives',
      label: 'Drives',
      icon: Compass,
      badge: `${eligibleCount}/${totalDrivesCount}`,
    },
    {
      id: 'tracker',
      label: 'My Tracker',
      icon: ClipboardList,
      badge: activeAppCount > 0 ? activeAppCount : undefined,
    },
    { id: 'prep', label: 'Interview Prep', icon: Sparkles },
    {
      id: 'assistant',
      label: 'AI Assistant',
      icon: Bot,
      badge: storedChatsCount > 0 ? storedChatsCount : undefined,
    },
    { id: 'profile', label: 'Profile & CGPA', icon: UserCheck },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onTabChange('overview')}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Smart Placement
              </span>
              <span className="hidden rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-bold text-primary-700 sm:inline-flex">
                Class of {profile.graduationYear}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Student Career &amp; Placement Assistant
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 rounded-xl bg-slate-100/80 p-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onTabChange('profile')}
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-left transition hover:border-primary-300 hover:bg-primary-50/50"
        >
          <div className="hidden text-right sm:block">
            <div className="text-xs font-bold text-slate-900">
              {profile.name}
            </div>
            <div className="flex items-center justify-end gap-1.5 text-[11px] text-slate-500">
              <span>{profile.branch}</span>
              <span>•</span>
              <span className="font-semibold text-primary-700">
                {profile.cgpa.toFixed(2)} CGPA
              </span>
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white">
            {profile.name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
        </button>
      </div>

      {/* Mobile / Tablet Nav */}
      <div className="border-t border-slate-100 bg-white px-3 py-2 lg:hidden">
        <div className="custom-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle status strip */}
      <div className="hidden border-t border-slate-100 bg-slate-50/70 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] text-slate-500 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {eligibleCount} of {totalDrivesCount} active campus drives eligible
            </span>
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" />
              Backlogs: {profile.activeBacklogs}
            </span>
          </div>
          <span>Campus Placement Cycle 2026–27</span>
        </div>
      </div>
    </header>
  );
}
