/**
 * Theme constants for MediPulse AI
 * Healthcare-themed color palette with accessibility-friendly colors
 */

import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Healthcare color palette - Dark blue primary
export const Colors = {
  // Primary colors
  primary: '#1E3A8A', // Dark blue
  primaryDark: '#1E40AF',
  primaryLight: '#3B82F6',
  
  // Secondary colors
  secondary: '#06B6D4', // Cyan
  secondaryDark: '#0891B2',
  secondaryLight: '#22D3EE',
  
  // Accent colors
  accent: '#10B981', // Emerald green
  accentDark: '#059669',
  accentLight: '#34D399',
  
  // Neutral colors
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',
  
  // Text colors
  text: '#0F172A',
  textSecondary: '#64748B',
  textLight: '#94A3B8',
  
  // Status colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Healthcare specific
  medicalBlue: '#0EA5E9',
  heartRed: '#EF4444',
  pillWhite: '#FFFFFF',
};

// Spacing constants
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
};

// Typography
export const Typography = {
  h1: 32,
  h2: 28,
  h3: 24,
  h4: 20,
  h5: 16,
  h6: 14,
  body1: 16,
  body2: 14,
  caption: 12,
  overline: 10,
};

// Animation durations
export const Animation = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// React Native Paper Light Theme
export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    primaryDark: Colors.primaryDark,
    secondary: Colors.secondary,
    tertiary: Colors.accent,
    background: Colors.background,
    surface: Colors.surface,
    surfaceVariant: Colors.surfaceVariant,
    error: Colors.error,
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onTertiary: '#FFFFFF',
    onBackground: Colors.text,
    onSurface: Colors.text,
    onSurfaceVariant: Colors.textSecondary,
    onError: '#FFFFFF',
  },
  roundness: BorderRadius.md,
};

// React Native Paper Dark Theme
export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.primaryLight,
    primaryDark: Colors.primary,
    secondary: Colors.secondaryLight,
    tertiary: Colors.accentLight,
    background: '#0F172A',
    surface: '#1E293B',
    surfaceVariant: '#334155',
    error: Colors.error,
    onPrimary: '#FFFFFF',
    onSecondary: '#0F172A',
    onTertiary: '#0F172A',
    onBackground: '#F8FAFC',
    onSurface: '#F8FAFC',
    onSurfaceVariant: '#CBD5E1',
    onError: '#FFFFFF',
  },
  roundness: BorderRadius.md,
};
