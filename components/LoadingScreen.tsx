/**
 * Loading Screen Component
 * Reusable loading indicator for async operations
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PaperProvider, ActivityIndicator, Text, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../constants/theme';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <PaperProvider theme={LightTheme}>
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.message}>{message}</Text>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  message: {
    fontSize: Typography.body1,
    color: Colors.textSecondary,
  },
});
