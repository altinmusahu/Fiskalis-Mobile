import { Platform, type ViewStyle } from 'react-native';

/** Brand palette — single source of truth for every color in the app. */
export const colors = {
  background: '#F6F1E9',
  surface: '#FFFFFF',
  surfaceMuted: '#F4EEE5',
  border: '#ECE6DB',

  navy: '#1B3264',
  navyText: '#1E2D55',
  textSecondary: '#5C6478',
  textMuted: '#8B8678',
  onNavy: '#FFFFFF',
  onNavyMuted: 'rgba(255,255,255,0.72)',
  onNavyTrack: 'rgba(255,255,255,0.16)',

  accent: '#F26A4B',
  accentSoft: '#FDE3DB',
  yellow: '#F8C548',
  green: '#2E7A55',
  online: '#2FA463',

  track: '#ECE7DE',
  disabled: '#E8E2D7',
  disabledText: '#6F6A60',

  inputBorder: '#DCD2C2',
  segmentTrack: '#EAE2D5',
  stepTrack: '#E4DCCD',
  softBlue: '#E4E8F2',
  error: '#C8402A',
  backdrop: 'rgba(15,27,56,0.45)',
} as const;

/** Font family names — must match the keys loaded in `src/app/_layout.tsx`. */
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  serifItalic: 'InstrumentSerif_400Regular_Italic',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

/** Soft, warm shadow used on white cards and floating buttons. */
export function shadow(level: 1 | 2 | 3 = 1, color = '#3B2F1E'): ViewStyle {
  const map = {
    1: { opacity: 0.05, radius: 10, y: 3, elevation: 2 },
    2: { opacity: 0.08, radius: 16, y: 6, elevation: 5 },
    3: { opacity: 0.28, radius: 14, y: 8, elevation: 10 },
  }[level];
  return Platform.select<ViewStyle>({
    android: { elevation: map.elevation, shadowColor: color },
    default: {
      shadowColor: color,
      shadowOpacity: map.opacity,
      shadowRadius: map.radius,
      shadowOffset: { width: 0, height: map.y },
    },
  })!;
}

/** Horizontal gutter for screen content. */
export const screenPadding = spacing.xl;
