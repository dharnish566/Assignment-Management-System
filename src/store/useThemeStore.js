import { create } from 'zustand';

const THEME_STORAGE_KEY = 'joineazy_theme';
const SIDEBAR_STORAGE_KEY = 'joineazy_sidebar_collapsed';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

// Initial application
if (typeof window !== 'undefined') {
  applyThemeClass(getInitialTheme());
}

export const useThemeStore = create((set, get) => ({
  theme: getInitialTheme(),
  isSidebarCollapsed:
    typeof window !== 'undefined'
      ? localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
      : false,
  isMobileSidebarOpen: false,

  toggleTheme: () => {
    const current = get().theme;
    const next = current === 'dark' ? 'light' : 'dark';
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    }
    applyThemeClass(next);
    set({ theme: next });
  },

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
    applyThemeClass(theme);
    set({ theme });
  },

  toggleSidebar: () => {
    const next = !get().isSidebarCollapsed;
    if (typeof window !== 'undefined') {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    }
    set({ isSidebarCollapsed: next });
  },

  setSidebarCollapsed: (collapsed) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    }
    set({ isSidebarCollapsed: collapsed });
  },

  toggleMobileSidebar: () => {
    set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen }));
  },

  setMobileSidebarOpen: (isOpen) => {
    set({ isMobileSidebarOpen: isOpen });
  },
}));
