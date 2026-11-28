import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MainSidebar from './MainSidebar.jsx';
import TopHeader from './TopHeader.jsx';
import { useThemeStore } from '../store/useThemeStore.js';
import { X } from 'lucide-react';

export default function AppShell({ role }) {
  const location = useLocation();
  const { isSidebarCollapsed, isMobileSidebarOpen, setMobileSidebarOpen } = useThemeStore();

  const rawPath = location.pathname.split('/').filter(Boolean);
  const pageName = rawPath.at(-1)?.replace('-', ' ') || 'dashboard';
  const displayTitle = pageName[0].toUpperCase() + pageName.slice(1);

  return (
    <div className="flex min-h-screen bg-canvas text-ink transition-colors duration-200">
      {/* Desktop Fixed Sidebar (Does NOT scroll when page scrolls) */}
      <div className="hidden lg:block shrink-0">
        <MainSidebar role={role} />
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl transition-transform duration-300 transform translate-x-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-full">
              <MainSidebar role={role} onNavigate={() => setMobileSidebarOpen(false)} />
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute top-4 right-4 z-50 flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area: Dynamic Left Margin based on fixed sidebar width */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <TopHeader title={displayTitle} />

        <main className="w-full flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
          <div className="mx-auto max-w-[1360px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
