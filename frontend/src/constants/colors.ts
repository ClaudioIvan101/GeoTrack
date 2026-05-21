/** Y-Alerta design tokens — PROTOTIPO YALERTA */
export const colors = {
  primary: '#6B4226',
  brown: '#6B4226', // alias for primary
  primaryDark: '#4F3020',
  primaryLight: '#8B5A3C',
  background: '#F5F0E8',
  surface: '#FFFFFF',
  white: '#FFFFFF',
  surfaceMuted: '#EDE6DC',
  stone: '#EDE6DC', // alias for surfaceMuted
  alert: '#C0392B',
  scarlet: '#C0392B', // alias for alert
  alertSoft: '#FCE8E6',
  alertBorder: '#E8B4B0',
  success: '#4A7C59',
  emerald: '#4A7C59', // alias for success
  warning: '#9A6B2E',
  goldenrod: '#9A6B2E', // alias for warning
  warningSoft: '#FFF8E1',
  warningBorder: '#E8D9A8',
  info: '#2E6B9A',
  infoSoft: '#E8F2FA',
  infoBorder: '#B8D4EB',
  text: '#2C2419',
  textMuted: '#6B5D52',
  textOnPrimary: '#FFFFFF',
  border: '#E0D5C8',
  shadow: '#2C2419',
  tabBar: '#FFFFFF',
  tabInactive: '#9A8B7E',

  // Rural Palette (compatibilidad)
  softCharcoal: '#2A2D2E',
  softCharcoalLight: '#3A3E40',
  dustyCrimson: '#8B3A3A',
  dustyCrimsonMuted: '#6E2F2F',
  sageMist: '#8A9A8B',
  wheatGold: '#C4A574',
  alabaster: '#E8E4DF',
  ink: '#1A1C1D',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;
