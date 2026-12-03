// Design tokens — AdEarn (Paytm / PhonePe inspired disciplined fintech palette)
// Strictly 1 primary fintech blue + 1 money emerald + clean neutral surfaces

export const darkColors = {
  bg: '#09111F',
  bgElevated: '#0F1A2E',
  surface: '#121F38',
  surfaceAlt: '#182847',
  border: '#223558',
  glassBorder: 'rgba(255,255,255,0.09)',
  topGlow: '#10244D',

  primary: '#2997FF',
  primarySoft: 'rgba(41,151,255,0.16)',
  brandGradient: ['#1B4ED8', '#0E296B'],

  // Semantic aliases unified to the 2-color fintech system
  teal: '#2997FF',
  tealDim: 'rgba(41,151,255,0.16)',
  gold: '#22C55E',
  goldDim: 'rgba(34,197,94,0.16)',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  onAccent: '#FFFFFF',

  success: '#22C55E',
  danger: '#EF4444',
  overlay: 'rgba(9,17,31,0.86)',
};

export const lightColors = {
  bg: '#F4F6FA',
  bgElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF2F9',
  border: '#E2E8F0',
  glassBorder: 'rgba(15,23,42,0.08)',
  topGlow: '#E0EBFF',

  primary: '#1A56DB',
  primarySoft: 'rgba(26,86,219,0.10)',
  brandGradient: ['#1E40AF', '#152C70'],

  // Semantic aliases unified to the 2-color fintech system
  teal: '#1A56DB',
  tealDim: 'rgba(26,86,219,0.10)',
  gold: '#15803D',
  goldDim: 'rgba(21,128,61,0.12)',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  onAccent: '#FFFFFF',

  success: '#16A34A',
  danger: '#DC2626',
  overlay: 'rgba(15,23,42,0.52)',
};

export const colors = darkColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
};

export function buildType(palette = darkColors) {
  return {
    display: {
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: -0.3,
      color: palette.textPrimary,
    },
    h1: {
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.2,
      color: palette.textPrimary,
    },
    h2: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.textPrimary,
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
      color: palette.textSecondary,
    },
    caption: {
      fontSize: 12,
      fontWeight: '500',
      color: palette.textMuted,
      letterSpacing: 0.2,
    },
    numeric: {
      fontSize: 24,
      fontWeight: '800',
      color: palette.textPrimary,
    },
  };
}

export const type = buildType(darkColors);

export function getTheme(mode = 'dark') {
  const isDark = mode !== 'light';
  const palette = isDark ? darkColors : lightColors;
  return {
    isDark,
    mode: isDark ? 'dark' : 'light',
    colors: palette,
    type: buildType(palette),
    spacing,
    radius,
  };
}

export default { colors, darkColors, lightColors, spacing, radius, type, getTheme };
