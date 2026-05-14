/**
 * Success Message Component
 * Reusable success message display component
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../constants/theme';

interface SuccessMessageProps {
  message: string;
  visible?: boolean;
}

export default function SuccessMessage({ message, visible = true }: SuccessMessageProps) {
  if (!visible || !message) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.successText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  successText: {
    fontSize: Typography.body2,
    color: Colors.success,
    textAlign: 'left',
  },
});
