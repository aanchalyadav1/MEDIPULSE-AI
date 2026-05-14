/**
 * Primary Button Component
 * Reusable button component with healthcare-themed styling
 */

import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { Button, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, BorderRadius, Typography } from '../constants/theme';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
  mode?: 'contained' | 'outlined' | 'text';
}

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  mode = 'contained',
}: PrimaryButtonProps) {
  return (
    <Button
      mode={mode}
      onPress={onPress}
      loading={loading}
      disabled={disabled || loading}
      icon={icon}
      style={[styles.button, mode === 'contained' && styles.containedButton, style]}
      contentStyle={styles.buttonContent}
      labelStyle={styles.buttonLabel}
    >
      {title}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
  },
  containedButton: {
    backgroundColor: Colors.primary,
  },
  buttonContent: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  buttonLabel: {
    fontSize: Typography.body1,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
