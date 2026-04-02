// ─── API Configuration ────────────────────────────────────────────────────────
// Uses the machine's LAN IP so a physical phone can reach the backend over WiFi.
// If it changes, update the IP below or set EXPO_PUBLIC_API_URL env var.

export const API_BASE_URL =
  process.env['EXPO_PUBLIC_API_URL'] ?? 'http://192.168.1.12:3000';

export const API_TIMEOUT_MS = 15_000;

// ─── Design Tokens ────────────────────────────────────────────────────────────

export const COLORS = {
  primary: '#111827',
  primaryLight: '#374151',
  accent: '#6366F1',
  accentLight: '#EEF2FF',
  success: '#10B981',
  successLight: '#ECFDF5',
  error: '#EF4444',
  errorLight: '#FEF2F2',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;
