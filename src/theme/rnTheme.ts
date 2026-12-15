import { StyleSheet } from 'react-native';

export const COLORS = {
  outerCanvas: '#EBF0FC',
  brand: '#1A3EB3',
  onBrand: '#FFFFFF',
  brandContainer: '#EEF2FF',
  brandContainerSoft: 'rgba(238, 242, 255, 0.65)',
  onBrandContainer: '#102673',
  onBrandContainerSoft: 'rgba(16, 38, 115, 0.65)',
  brandBorder: '#C7D4FA',

  success: '#15803D',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  successContainerSoft: 'rgba(220, 252, 231, 0.72)',
  onSuccessContainer: '#14532D',

  warning: '#B45309',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',

  danger: '#B91C1C',
  onDanger: '#FFFFFF',
  dangerContainer: '#FEE2E2',
  dangerContainerSoft: 'rgba(254, 226, 226, 0.35)',
  onDangerContainer: '#7F1D1D',

  info: '#0369A1',
  infoContainer: '#E0F2FE',
  onInfoContainer: '#0C4A6E',

  surface: '#F8FAFF',
  surfaceCard: '#FFFFFF',
  surfaceCardGlass: 'rgba(255, 255, 255, 0.96)',
  surfaceLow: '#F1F4FD',
  onSurface: '#1A1B22',
  onSurfaceVariant: '#4A5068',
  outlineVariant: '#D6DDF2',
  backdrop: 'rgba(26, 27, 34, 0.42)',
} as const;

export const FONTS = {
  display: '"Red Hat Text", sans-serif',
  headline: '"Red Hat Text", sans-serif',
  title: '"Red Hat Text", sans-serif',
  body: '"Instrument Sans", sans-serif',
  label: '"Instrument Sans", sans-serif',
  mono: '"Source Code Pro", monospace',
} as const;

export const RADII = {
  sm: 6,
  default: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: '#102673',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#102673',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
} as const;

export const TYPO = StyleSheet.create({
  displayLg: {
    fontFamily: FONTS.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.25,
    fontWeight: '700',
  },
  headlineLg: {
    fontFamily: FONTS.headline,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.2,
    fontWeight: '700',
  },
  headlineMd: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.15,
    fontWeight: '700',
  },
  titleLg: {
    fontFamily: FONTS.title,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  titleMd: {
    fontFamily: FONTS.title,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  bodyMd: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodySm: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  labelLg: {
    fontFamily: FONTS.label,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  labelMd: {
    fontFamily: FONTS.label,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  labelSm: {
    fontFamily: FONTS.label,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  monoMd: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});

export const COMMON = StyleSheet.create({
  cardLg: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.lg,
    padding: 16,
    gap: 12,
    ...SHADOWS.sm,
  },
  cardMd: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
    gap: 10,
    ...SHADOWS.sm,
  },
  heroCard: {
    backgroundColor: COLORS.brand,
    borderRadius: RADII.lg,
    padding: 16,
    gap: 12,
    ...SHADOWS.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    width: '100%',
    minHeight: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  primaryBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtn: {
    width: '100%',
    minHeight: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
});
