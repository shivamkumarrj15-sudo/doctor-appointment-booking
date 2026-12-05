import { useCallback, useState } from 'react';
import { STORAGE_KEYS } from '../utils/storageKeys';

export type PortalThemeMode = 'dark' | 'light';

export function usePortalTheme() {
  const [theme, setTheme] = useState<PortalThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      return localStorage.getItem(STORAGE_KEYS.portalTheme) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: PortalThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEYS.portalTheme, next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  return {
    theme,
    isLight: theme === 'light',
    toggleTheme,
  };
}
