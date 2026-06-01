// Sistema de temas de NextHire.
// Soporta: modo claro/oscuro y modo de ALTO CONTRASTE (accesibilidad: colores adecuados).

import { Platform, ViewStyle } from 'react-native';

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string; // fondo tenue del color primario
  primaryText: string;
  accent: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
  info: string;
  gradient: [string, string]; // degradado de cabeceras/hero
}

export interface Theme {
  dark: boolean;
  highContrast: boolean;
  colors: ThemeColors;
  spacing: (n: number) => number;
  radius: { sm: number; md: number; lg: number; xl: number; pill: number };
  shadow: (level?: 1 | 2 | 3) => ViewStyle;
  // Devuelve un color con opacidad (#RRGGBB + alfa). Útil para fondos tenues.
  alpha: (hex: string, a: number) => string;
}

const baseSpacing = (n: number) => n * 4;
const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 };

const lightColors: ThemeColors = {
  bg: '#F3F5FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF1F9',
  text: '#0F1729',
  textMuted: '#64708A',
  primary: '#2563EB',
  primarySoft: '#E7EEFD',
  primaryText: '#FFFFFF',
  accent: '#7C3AED',
  border: '#E1E7F2',
  danger: '#DC2626',
  success: '#15803D',
  warning: '#B45309',
  info: '#0369A1',
  gradient: ['#2563EB', '#6D28D9'],
};

const darkColors: ThemeColors = {
  bg: '#0B111C',
  surface: '#161E2C',
  surfaceAlt: '#202B3D',
  text: '#EEF2F9',
  textMuted: '#94A3B8',
  primary: '#5B8DF7',
  primarySoft: '#1B2740',
  primaryText: '#0A1018',
  accent: '#A78BFA',
  border: '#283449',
  danger: '#F87171',
  success: '#4ADE80',
  warning: '#FBBF24',
  info: '#38BDF8',
  gradient: ['#1D3A8A', '#4C1D95'],
};

// Alto contraste: máximo contraste de texto/fondo y bordes marcados.
const highContrastLight: ThemeColors = {
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#EDEDED',
  text: '#000000',
  textMuted: '#1A1A1A',
  primary: '#0030B0',
  primarySoft: '#DEE4FF',
  primaryText: '#FFFFFF',
  accent: '#5B00B0',
  border: '#000000',
  danger: '#B00000',
  success: '#005A1E',
  warning: '#8A4B00',
  info: '#00457A',
  gradient: ['#0030B0', '#0030B0'],
};

const highContrastDark: ThemeColors = {
  bg: '#000000',
  surface: '#0A0A0A',
  surfaceAlt: '#1A1A1A',
  text: '#FFFFFF',
  textMuted: '#E6E6E6',
  primary: '#6FB1FF',
  primarySoft: '#10243F',
  primaryText: '#000000',
  accent: '#C9A6FF',
  border: '#FFFFFF',
  danger: '#FF7A7A',
  success: '#6BFF9E',
  warning: '#FFD24D',
  info: '#7CD9FF',
  gradient: ['#10243F', '#231040'],
};

function alpha(hex: string, a: number): string {
  // Convierte alfa 0..1 a 2 dígitos hex y lo concatena (#RRGGBB -> #RRGGBBAA).
  const clamped = Math.max(0, Math.min(1, a));
  const hexA = Math.round(clamped * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${hexA}`;
}

function makeShadow(dark: boolean, highContrast: boolean) {
  return (level: 1 | 2 | 3 = 1): ViewStyle => {
    // En alto contraste no usamos sombras (la separación la dan los bordes).
    if (highContrast) return {};
    const conf = {
      1: { e: 2, o: dark ? 0.4 : 0.08, r: 4, y: 1 },
      2: { e: 5, o: dark ? 0.5 : 0.12, r: 10, y: 4 },
      3: { e: 10, o: dark ? 0.6 : 0.18, r: 18, y: 8 },
    }[level];
    return Platform.select<ViewStyle>({
      android: { elevation: conf.e },
      default: {
        shadowColor: '#0B1220',
        shadowOpacity: conf.o,
        shadowRadius: conf.r,
        shadowOffset: { width: 0, height: conf.y },
      },
    })!;
  };
}

export function buildTheme(dark: boolean, highContrast: boolean): Theme {
  let colors: ThemeColors;
  if (highContrast) {
    colors = dark ? highContrastDark : highContrastLight;
  } else {
    colors = dark ? darkColors : lightColors;
  }
  return {
    dark,
    highContrast,
    colors,
    spacing: baseSpacing,
    radius,
    shadow: makeShadow(dark, highContrast),
    alpha,
  };
}
