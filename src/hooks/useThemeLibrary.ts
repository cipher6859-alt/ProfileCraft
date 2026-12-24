import { useCallback, useEffect, useMemo, useState } from 'react';
import { THEMES } from '../data/themes';
import type { ThemePreset } from '../types/profile';

const FAVORITES_KEY = 'profilecraft_favorite_themes_v1';
const CUSTOM_THEMES_KEY = 'profilecraft_custom_themes_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useThemeLibrary() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readJson<string[]>(FAVORITES_KEY, ['aurora'])
  );
  const [customThemes, setCustomThemes] = useState<ThemePreset[]>(() =>
    readJson<ThemePreset[]>(CUSTOM_THEMES_KEY, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage write errors.
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
    } catch {
      // Ignore storage write errors.
    }
  }, [customThemes]);

  const allThemes = useMemo(() => [...THEMES, ...customThemes], [customThemes]);

  const isFavorite = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const addCustomTheme = useCallback((theme: ThemePreset) => {
    setCustomThemes((prev) => {
      const idx = prev.findIndex((t) => t.id === theme.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = theme;
        return next;
      }
      return [...prev, theme];
    });
  }, []);

  const deleteCustomTheme = useCallback((id: string) => {
    setCustomThemes((prev) => prev.filter((t) => t.id !== id));
    setFavoriteIds((prev) => prev.filter((fav) => fav !== id));
  }, []);

  return {
    builtInThemes: THEMES,
    customThemes,
    allThemes,
    favoriteIds,
    isFavorite,
    toggleFavorite,
    addCustomTheme,
    deleteCustomTheme,
  };
}
