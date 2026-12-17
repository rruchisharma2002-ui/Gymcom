export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceBorder: string;
  card: string;
  cardHighlight: string;
  primary: string; // Neon Green
  primaryDark: string;
  primaryMuted: string; // Faint green for badges
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  border: string;
  success: string;
  danger: string;
  warning: string;
  info: string;
  overlay: string;
  cardGradient: [string, string];
  neonGradient: [string, string];
  tabBar: string;
  tabBarActive: string;
  tabBarInactive: string;
}

export const DarkTheme: ThemeColors = {
  background: '#0D0F14',
  surface: '#151820',
  surfaceSecondary: '#1C202B',
  surfaceBorder: '#272D3D',
  card: '#161922',
  cardHighlight: '#222838',
  primary: '#D0FD3E', // Signature Fitness Neon Green
  primaryDark: '#A6D820',
  primaryMuted: 'rgba(208, 253, 62, 0.15)',
  text: '#FFFFFF',
  textSecondary: '#A0A7B8',
  textMuted: '#687285',
  accent: '#D0FD3E',
  border: '#232938',
  success: '#30D158',
  danger: '#FF453A',
  warning: '#FF9F0A',
  info: '#0A84FF',
  overlay: 'rgba(0, 0, 0, 0.75)',
  cardGradient: ['#1C202B', '#141720'],
  neonGradient: ['#D0FD3E', '#A6D820'],
  tabBar: '#12141C',
  tabBarActive: '#D0FD3E',
  tabBarInactive: '#6B7588',
};

export const LightTheme: ThemeColors = {
  background: '#F5F7FB',
  surface: '#FFFFFF',
  surfaceSecondary: '#EEF2F6',
  surfaceBorder: '#D8DFEB',
  card: '#FFFFFF',
  cardHighlight: '#F0F4F8',
  primary: '#76B800',
  primaryDark: '#5E9300',
  primaryMuted: 'rgba(118, 184, 0, 0.15)',
  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  accent: '#76B800',
  border: '#E5E7EB',
  success: '#22C55E',
  danger: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  overlay: 'rgba(0, 0, 0, 0.5)',
  cardGradient: ['#FFFFFF', '#F9FAFB'],
  neonGradient: ['#84CC16', '#65A30D'],
  tabBar: '#FFFFFF',
  tabBarActive: '#65A30D',
  tabBarInactive: '#9CA3AF',
};
