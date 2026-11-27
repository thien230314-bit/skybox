import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const STORAGE_KEY = 'aurelia-theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    let rafId = 0;

    if (hasMountedRef.current) {
      root.classList.add('theme-switching');
      root.classList.toggle('dark', theme === 'dark');
      root.dataset.theme = theme;
      void root.offsetHeight;
      rafId = window.requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    } else {
      hasMountedRef.current = true;
      root.classList.toggle('dark', theme === 'dark');
      root.dataset.theme = theme;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      root.classList.remove('theme-switching');
    };
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
