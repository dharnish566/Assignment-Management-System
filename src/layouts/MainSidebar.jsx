import React from 'react';
import {
  BookOpen,
  BookOpenCheck,
  ClipboardList,
  Cloud,
  Gauge,
  Group,
  Inbox,
  LayoutDashboard,
  LineChart,
  UserRound,
  UsersRound,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useThemeStore } from '../store/useThemeStore.js';

const studentItems = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
  { label: 'Courses', to: '/student/courses', icon: BookOpen },
  { label: 'My Group', to: '/student/group', icon: UsersRound },
  { label: 'Invitations', to: '/student/invitations', icon: Inbox },
  { label: 'Assignments', to: '/student/assignments', icon: ClipboardList },
  { label: 'Progress', to: '/student/progress', icon: Gauge },
  { label: 'Profile', to: '/student/profile', icon: UserRound },
];

const adminItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Assignments', to: '/admin/assignments', icon: ClipboardList },
  { label: 'Submission Tracker', to: '/admin/tracker', icon: Group },
  { label: 'Dropbox Integration', to: '/admin/integrations/dropbox', icon: Cloud },
  { label: 'Analytics', to: '/admin/analytics', icon: LineChart },
  { label: 'Profile', to: '/admin/profile', icon: UserRound },
];

export default function MainSidebar({ role, onNavigate }) {
  const { isSidebarCollapsed } = useThemeStore();
  const items = role === 'ADMIN' ? adminItems : studentItems;

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen shrink-0 flex flex-col border-r border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] text-[#0f2922] dark:text-[#f0fdf9] transition-all duration-300 ease-in-out select-none ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Logo Header */}
      <div
        className={`flex h-18 items-center px-5 border-b border-[#eef3f0] dark:border-[#162a24] ${
          isSidebarCollapsed ? 'justify-center' : 'gap-3.5'
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#164e3f] to-[#10b981] text-white shadow-md shadow-emerald-900/15">
          <BookOpenCheck size={20} className="stroke-[2.4]" />
        </div>
        {!isSidebarCollapsed && (
          <div className="flex flex-col min-w-0 transition-opacity duration-200">
            <span className="text-xl font-extrabold tracking-tight text-[#164e3f] dark:text-emerald-400 flex items-center gap-1.5">
              Joineazy
            </span>
            <span className="text-[11px] text-[#52796f] dark:text-[#83a598] font-medium">
              Coursework Studio
            </span>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        className="mt-4 flex-1 space-y-1.5 px-3.5 overflow-y-auto"
        aria-label="Primary navigation"
      >
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            end={to === `/${role === 'ADMIN' ? 'admin' : 'student'}`}
            title={isSidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              `group relative flex h-11 items-center rounded-2xl text-sm font-semibold transition-all duration-200 ${
                isSidebarCollapsed ? 'justify-center px-0' : 'gap-3.5 px-4'
              } ${
                isActive
                  ? 'bg-[#164e3f] text-white shadow-md shadow-emerald-950/20 dark:bg-emerald-600'
                  : 'text-[#52796f] dark:text-[#83a598] hover:bg-[#eaf2ee] hover:text-[#164e3f] dark:hover:bg-[#142621] dark:hover:text-[#f0fdf9]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.3 : 1.9}
                  className={`shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-white' : 'text-[#52796f] dark:text-[#83a598] group-hover:text-[#164e3f] dark:group-hover:text-emerald-400'
                  }`}
                />
                {!isSidebarCollapsed && (
                  <span className="truncate">{label}</span>
                )}
                {/* Active Indicator dot when collapsed */}
                {isSidebarCollapsed && isActive && (
                  <span className="absolute right-1.5 h-2 w-1.5 rounded-full bg-white dark:bg-emerald-300" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Promo / Info Banner (Matches Stravix "Upgrade Your Workflow" style) */}
      <div className="p-3.5 border-t border-[#eef3f0] dark:border-[#162a24] mt-auto">
        {!isSidebarCollapsed ? (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#e8f3ed] to-[#d7ebdff0] dark:from-[#11231e] dark:to-[#17302a] p-4 text-[#164e3f] dark:text-[#a7f3d0] border border-[#d2e7dc] dark:border-[#1e3d35]">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#164e3f] text-white dark:bg-emerald-500">
                <Sparkles size={14} />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#164e3f]/70 dark:text-emerald-400">
                {role === 'ADMIN' ? 'Professor' : 'Student'}
              </span>
            </div>
            <p className="mt-2 text-xs font-bold text-[#0f2922] dark:text-white leading-tight">
              Academic Workflow Pro
            </p>
            <p className="mt-1 text-[11px] text-[#52796f] dark:text-[#83a598] leading-snug">
              Sync submissions & groups effortlessly.
            </p>
          </div>
        ) : (
          <div className="flex justify-center" title="Joineazy Online">
            <span className="h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
          </div>
        )}
      </div>
    </aside>
  );
}
