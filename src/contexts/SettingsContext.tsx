import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildTheme, Theme } from '../theme/theme';
import { Lang, translations } from '../i18n/translations';

const STORAGE_KEY = '@nexthire/settings';

export type FontScaleKey = 'small' | 'normal' | 'large' | 'xlarge';

export const FONT_SCALES: Record<FontScaleKey, number> = {
  small: 0.88,
  normal: 1,
  large: 1.18,
  xlarge: 1.38,
};

interface SettingsState {
  darkMode: boolean;
  highContrast: boolean;
  fontScaleKey: FontScaleKey;
  lang: Lang;
  followSystemTheme: boolean;
}

interface SettingsContextValue extends SettingsState {
  theme: Theme;
  fontScale: number;
  ready: boolean;
  t: (key: string) => string;
  setDarkMode: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
  setFontScaleKey: (v: FontScaleKey) => void;
  setLang: (v: Lang) => void;
  setFollowSystemTheme: (v: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const defaultState: SettingsState = {
  darkMode: false,
  highContrast: false,
  fontScaleKey: 'normal',
  lang: 'es',
  followSystemTheme: true,
};

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [state, setState] = useState<SettingsState>(defaultState);
  const [ready, setReady] = useState(false);

  // Cargar preferencias guardadas
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setState({ ...defaultState, ...JSON.parse(raw) });
      } catch {
        // ignorar: usa valores por defecto
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // Guardar cuando cambian
  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const effectiveDark = state.followSystemTheme ? systemScheme === 'dark' : state.darkMode;

  const theme = useMemo(
    () => buildTheme(effectiveDark, state.highContrast),
    [effectiveDark, state.highContrast]
  );

  const fontScale = FONT_SCALES[state.fontScaleKey];

  const t = useMemo(() => {
    const set = translations[state.lang] || translations.es;
    return (key: string) => set[key] ?? translations.es[key] ?? key;
  }, [state.lang]);

  const value: SettingsContextValue = {
    ...state,
    theme,
    fontScale,
    ready,
    t,
    setDarkMode: (v) => setState((s) => ({ ...s, darkMode: v, followSystemTheme: false })),
    setHighContrast: (v) => setState((s) => ({ ...s, highContrast: v })),
    setFontScaleKey: (v) => setState((s) => ({ ...s, fontScaleKey: v })),
    setLang: (v) => setState((s) => ({ ...s, lang: v })),
    setFollowSystemTheme: (v) => setState((s) => ({ ...s, followSystemTheme: v })),
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings debe usarse dentro de SettingsProvider');
  return ctx;
}
