/**
 * Error Message Component
 * Reusable error message display component
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../constants/theme';

interface ErrorMessageProps {
  message: string;
  visible?: boolean;
}

export default function ErrorMessage({ message, visible = true }: ErrorMessageProps) {
  if (!visible || !message) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.body2,
    color: Colors.error,
    textAlign: 'left',
  },
});
