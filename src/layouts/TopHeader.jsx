import React, { useState } from 'react';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Sparkles,
} from 'lucide-react';
import UserMenu from './UserMenu.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';
import { useThemeStore } from '../store/useThemeStore.js';

export default function TopHeader({ title }) {
  const { isSidebarCollapsed, toggleSidebar, toggleMobileSidebar } = useThemeStore();
  const [searchVal, setSearchVal] = useState('');

  return (
    <header className="sticky top-0 z-30 flex h-18 w-full items-center justify-between border-b border-[#e4ebe7] dark:border-[#1a332c] bg-white/85 dark:bg-[#0c1613]/85 backdrop-blur-md px-4 sm:px-8 transition-colors duration-200">
      {/* Left End: Sidebar toggle button + Page Title */}
      <div className="flex items-center gap-3 sm:gap-5 min-w-0">
        {/* Desktop Collapse/Expand Sidebar Button */}
        <button
          onClick={toggleSidebar}
          className="hidden lg:flex h-9.5 w-9.5 items-center justify-center rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#142621] text-[#52796f] dark:text-[#83a598] hover:bg-[#eef5f1] dark:hover:bg-[#1a352e] hover:text-[#164e3f] shadow-sm transition-all duration-200 active:scale-95"
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen size={18} className="transition-transform duration-200" />
          ) : (
            <PanelLeftClose size={18} className="transition-transform duration-200" />
          )}
        </button>

        {/* Mobile Hamburger Drawer Button */}
        <button
          onClick={toggleMobileSidebar}
          className="lg:hidden flex h-9.5 w-9.5 items-center justify-center rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#142621] text-[#52796f] dark:text-[#83a598] hover:bg-[#eef5f1] shadow-sm transition-all duration-200 active:scale-95"
          aria-label="Toggle navigation menu"
        >
          <Menu size={19} />
        </button>

        {/* Page Title */}
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-extrabold text-[#0f2922] dark:text-white capitalize tracking-tight truncate">
            {title || 'Dashboard'}
          </h1>
        </div>
      </div>

      {/* Center Search Input (Stravix format) */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52796f] dark:text-[#83a598] pointer-events-none"
          />
          <input
            type="search"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search coursework, submissions, deadlines..."
            className="h-10 w-full rounded-2xl border border-[#e4ebe7] dark:border-[#223d35] bg-[#f8faf9] dark:bg-[#142621] pl-10 pr-4 text-xs font-medium text-[#0f2922] dark:text-slate-100 placeholder:text-[#52796f]/60 focus:bg-white dark:focus:bg-[#162c26] focus:border-[#164e3f] focus:outline-none focus:ring-2 focus:ring-emerald-700/10 transition"
          />
        </div>
      </div>

      {/* Right End: Notification Bell + Theme Toggle + User Profile */}
      <div className="flex items-center gap-2 sm:gap-3.5">
        {/* Notification Icon (Stravix style) */}
        <div className="relative">
          <button
            type="button"
            className="flex h-9.5 w-9.5 items-center justify-center rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#142621] text-[#52796f] dark:text-[#83a598] hover:bg-[#eef5f1] dark:hover:bg-[#1a352e] hover:text-[#164e3f] shadow-sm transition active:scale-95"
            title="Notifications"
          >
            <Bell size={17} />
          </button>
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0c1613]" />
        </div>

        {/* Theme Changer */}
        <div className="flex items-center">
          <ThemeToggle />
        </div>

        {/* User Menu + Logout Dialog */}
        <div className="border-l border-[#e4ebe7] dark:border-[#1a332c] pl-2 sm:pl-3.5">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
