/**
 * Elderly Mode Toggle Component
 * Large, accessible toggle for elderly mode
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Switch, Text, useTheme, Card } from 'react-native-paper';

interface ElderlyModeToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export function ElderlyModeToggle({ enabled, onToggle }: ElderlyModeToggleProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="titleLarge" style={styles.title}>
            Elderly Mode
          </Text>
          <Text variant="bodyLarge" style={styles.description}>
            Large buttons, high contrast, voice-first navigation
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          color={enabled ? '#4caf50' : undefined}
          style={styles.switch}
        />
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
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
  switch: {
    transform: [{ scaleX: 1.3 }, { scaleY: 1.3 }],
  },
});
