// src/store/theme.store.js
import { create } from 'zustand';

const THEME_KEY = 'skillink_theme';

function applyThemeToDocument(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem(THEME_KEY, theme);
}

const initialTheme = localStorage.getItem(THEME_KEY) || 'light';
applyThemeToDocument(initialTheme);

export const useThemeStore = create((set, get) => ({
  theme: initialTheme,

  setTheme(nextTheme) {
    applyThemeToDocument(nextTheme);
    set({ theme: nextTheme });
  },

  toggleTheme() {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDocument(next);
    set({ theme: next });
  },
}));