/**
 * Primary Input Component
 * Reusable text input component with healthcare-themed styling
 */

import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { TextInput, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, BorderRadius, Typography } from '../constants/theme';

interface PrimaryInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  icon?: string;
  style?: ViewStyle;
  showPasswordToggle?: boolean;
  onTogglePassword?: () => void;
  showPassword?: boolean;
}

export default function PrimaryInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  icon,
  style,
  showPasswordToggle = false,
  onTogglePassword,
  showPassword = false,
}: PrimaryInputProps) {
  return (
    <TextInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      secureTextEntry={secureTextEntry && !showPassword}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      error={!!error}
      disabled={disabled}
      multiline={multiline}
      numberOfLines={numberOfLines}
      mode="outlined"
      style={[styles.input, style]}
      outlineStyle={styles.inputOutline}
      contentStyle={styles.inputContent}
      left={icon ? <TextInput.Icon icon={icon} /> : undefined}
      right={
        showPasswordToggle ? (
          <TextInput.Icon
            icon={showPassword ? 'eye-off' : 'eye'}
            onPress={onTogglePassword}
          />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: Colors.surface,
  },
  inputOutline: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  inputContent: {
    fontSize: Typography.body1,
    minHeight: 56,
  },
});
