/**
 * Child Care Mode Toggle Component
 * Toggle for child care mode with parent control
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Switch, Text, useTheme, Card } from 'react-native-paper';

interface ChildCareModeToggleProps {
  enabled: boolean;
  parentControlEnabled: boolean;
  onToggle: (enabled: boolean) => void;
  onParentControlToggle: (enabled: boolean) => void;
}

export function ChildCareModeToggle({ enabled, parentControlEnabled, onToggle, onParentControlToggle }: ChildCareModeToggleProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.row}>
          <View style={styles.textContainer}>
            <Text variant="titleLarge" style={styles.title}>
              Child Care Mode
            </Text>
            <Text variant="bodyLarge" style={styles.description}>
              Vaccination tracking, syrup schedules, parent notifications
            </Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={onToggle}
            color={enabled ? '#2196f3' : undefined}
          />
        </View>

        {enabled && (
          <View style={[styles.row, styles.parentControlRow]}>
            <View style={styles.textContainer}>
              <Text variant="titleMedium" style={styles.parentControlTitle}>
                Parent Control
              </Text>
              <Text variant="bodyMedium" style={styles.parentControlDescription}>
                Require parent approval for changes
              </Text>
            </View>
            <Switch
              value={parentControlEnabled}
              onValueChange={onParentControlToggle}
              color={parentControlEnabled ? '#ff9800' : undefined}
            />
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  parentControlRow: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    color: '#666',
  },
  parentControlTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  parentControlDescription: {
    color: '#666',
  },
});
