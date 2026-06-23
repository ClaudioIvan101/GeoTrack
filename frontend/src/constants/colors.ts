/** Tokens de diseño de Y-Alerta alineados a la estética del prototipo */
export const colors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F2F2F2',
  text: '#000000',
  textMuted: 'rgba(15, 15, 16, 0.6)',
  border: 'rgba(6, 35, 34, 0.1)',
  tabBar: '#F2F2F2',
  tabInactive: 'rgba(15, 15, 16, 0.4)',

  primary: '#7D491C',
  primaryDark: '#683C15',
  primaryLight: '#A85C2E',
  brown: '#7D491C',
  white: '#FFFFFF',

  alert: '#D32F2F',
  alertSoft: '#FFEAE8',
  alertBorder: 'rgba(211, 47, 47, 0.1)',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  warningBorder: 'rgba(245, 158, 11, 0.1)',
  info: '#2563EB',
  infoSoft: '#EFF6FF',
  infoBorder: 'rgba(37, 99, 235, 0.1)',
  success: '#166534',
  successSoft: '#F0FDF4',

  // Alias de compatibilidad para módulos heredados
  stone: '#F2F2F2',
  scarlet: '#D32F2F',
  emerald: '#166534',
  goldenrod: '#F59E0B',
  textOnPrimary: '#FFFFFF',
  shadow: 'rgba(6, 35, 34, 0.1)',
  softCharcoal: '#0F0F10',
  softCharcoalLight: '#1F2937',
  dustyCrimson: '#D32F2F',
  dustyCrimsonMuted: '#B71C1C',
  sageMist: '#9CA3AF',
  wheatGold: '#F59E0B',
  alabaster: '#F9FAFB',
  ink: '#000000',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
} as const;

export const typography = {
  titleXL: { fontSize: 28, fontWeight: '800' as const, lineHeight: 34 },
  titleL: { fontSize: 24, fontWeight: '800' as const, lineHeight: 30 },
  titleM: { fontSize: 20, fontWeight: '700' as const, lineHeight: 26 },
  bodyL: { fontSize: 16, fontWeight: '500' as const, lineHeight: 22 },
  bodyM: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  bodyS: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  label: { fontSize: 14, fontWeight: '700' as const, lineHeight: 18 },
} as const;

export const shadow = {
  card: {
    shadowColor: 'rgba(6, 35, 34, 0.1)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  modal: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 5,
  },
} as const;
