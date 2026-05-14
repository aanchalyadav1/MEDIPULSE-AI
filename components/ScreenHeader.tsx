/**
 * Screen Header Component
 * Reusable header component with back button and title
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightAction?: React.ReactNode;
}

export default function ScreenHeader({
  title,
  subtitle,
  showBackButton = true,
  onBackPress,
  rightAction,
}: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerTop}>
        {showBackButton && (
          <Button
            icon="arrow-left"
            mode="text"
            onPress={onBackPress}
            style={styles.backButton}
            labelStyle={styles.backButtonLabel}
          >
            Back
          </Button>
        )}
        {rightAction && <View style={styles.rightAction}>{rightAction}</View>}
      </View>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  backButton: {
    marginLeft: -Spacing.sm,
  },
  backButtonLabel: {
    fontSize: Typography.body2,
    color: Colors.primary,
  },
  rightAction: {
    marginLeft: 'auto',
  },
  titleContainer: {
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography.h2,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  subtitle: {
    fontSize: Typography.body1,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});
