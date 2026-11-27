import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark';

type ThemeOrigin = HTMLElement | { x: number; y: number } | null | undefined;

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  toggleTheme: (origin?: ThemeOrigin) => void;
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

  const toggleTheme = useCallback(
    (origin?: ThemeOrigin) => {
      const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
      const root = document.documentElement;
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!docWithVT.startViewTransition || reducedMotion) {
        setThemeState(next);
        return;
      }

      let x = window.innerWidth - 120;
      let y = 36;
      if (origin && 'getBoundingClientRect' in origin) {
        const rect = origin.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else if (origin && 'x' in origin && 'y' in origin) {
        x = origin.x;
        y = origin.y;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const vt = docWithVT.startViewTransition(() => {
        root.classList.add('theme-switching');
        root.classList.toggle('dark', next === 'dark');
        root.dataset.theme = next;
        flushSync(() => {
          setThemeState(next);
        });
      });

      vt.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 480,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Ignore View Transition interruption errors
        });

      vt.finished.finally(() => {
        root.classList.remove('theme-switching');
      });
    },
    [theme]
  );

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
