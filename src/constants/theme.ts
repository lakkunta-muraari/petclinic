import { ViewStyle, TextStyle, ImageStyle } from 'react-native';

export const LightColors = {
  primary: '#6366F1', primaryLight: '#818CF8', primaryDark: '#4338CA',
  secondary: '#EC4899', tertiary: '#14B8A6',
  background: '#F8FAFC', surface: '#FFFFFF', surfaceSecondary: '#F1F5F9',
  textPrimary: '#0F172A', textSecondary: '#475569', textTertiary: '#94A3B8',
  success: '#10B981', successLight: '#D1FAE5', warning: '#F59E0B',
  error: '#EF4444', errorLight: '#FEE2E2', border: '#E2E8F0',
  star: '#F5A623', overlay: 'rgba(15, 23, 42, 0.4)', glass: 'rgba(255, 255, 255, 0.7)',
};

export const DarkColors = {
  primary: '#818CF8', primaryLight: '#A5B4FC', primaryDark: '#4F46E5',
  secondary: '#F472B6', tertiary: '#2DD4BF',
  background: '#0F172A', surface: '#1E293B', surfaceSecondary: '#334155',
  textPrimary: '#F8FAFC', textSecondary: '#CBD5E1', textTertiary: '#64748B',
  success: '#34D399', successLight: 'rgba(52, 211, 153, 0.1)', warning: '#FBBF24',
  error: '#F87171', errorLight: 'rgba(248, 113, 113, 0.1)', border: '#334155',
  star: '#FBBF24', overlay: 'rgba(0, 0, 0, 0.7)', glass: 'rgba(30, 41, 59, 0.8)',
};

import { useAppStore } from '../store';
export const Colors = LightColors; // Backward compatibility
export const useTheme = () => {
  const isDarkMode = useAppStore(s => s.isDarkMode);
  return isDarkMode ? DarkColors : LightColors;
};

export const Typography = {
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    md: 18,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 36,
    '4xl': 48,
  },
  fontFamily: {
    // Note: Assuming system defaults, styling heavily relies on weight
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  }
};
