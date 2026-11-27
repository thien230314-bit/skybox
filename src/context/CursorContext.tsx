import React, { createContext, useContext, useCallback } from 'react';

export type CursorVariant = 'default' | 'badge' | 'pointer' | 'hidden';

interface CursorState {
  variant: CursorVariant;
  label: string;
}

interface CursorContextValue {
  cursor: CursorState;
  enabled: boolean;
  setCursor: (variant: CursorVariant, label?: string) => void;
  resetCursor: () => void;
}

const DEFAULT_STATE: CursorState = { variant: 'default', label: '' };

const CursorContext = createContext<CursorContextValue>({
  cursor: DEFAULT_STATE,
  enabled: false,
  setCursor: () => {},
  resetCursor: () => {},
});

/**
 * Custom magnetic cursor is disabled per user preference so the browser uses
 * the clean native OS cursor everywhere.
 */
export function CursorProvider({ children }: { children: React.ReactNode }) {
  const noopSet = useCallback(() => {}, []);
  const noopReset = useCallback(() => {}, []);

  return (
    <CursorContext.Provider
      value={{
        cursor: DEFAULT_STATE,
        enabled: false,
        setCursor: noopSet,
        resetCursor: noopReset,
      }}
    >
      {children}
    </CursorContext.Provider>
  );
}

export function useCursor() {
  return useContext(CursorContext);
}
