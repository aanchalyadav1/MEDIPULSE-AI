/**
 * Adherence Summary Card Component
 * Displays overall adherence summary with trend indicator
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton } from 'react-native-paper';
import { AdherenceSummary } from '../types';

interface AdherenceSummaryCardProps {
  summary: AdherenceSummary;
}

export function AdherenceSummaryCard({ summary }: AdherenceSummaryCardProps) {
  const theme = useTheme();

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'trending-up';
      case 'down':
        return 'trending-down';
      default:
        return 'trending-flat';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return '#4caf50';
      case 'down':
        return '#f44336';
      default:
        return '#ff9800';
    }
  };

  const getAdherenceColor = (percentage: number) => {
    if (percentage >= 80) return '#4caf50';
    if (percentage >= 60) return '#ff9800';
    return '#f44336';
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            Adherence Summary
          </Text>
          <IconButton
            icon={getTrendIcon(summary.trend)}
            size={20}
            iconColor={getTrendColor(summary.trend)}
          />
        </View>

        <View style={styles.percentageContainer}>
          <Text
            variant="displaySmall"
            style={[styles.percentage, { color: getAdherenceColor(summary.overall_percentage) }]}
          >
            {Math.round(summary.overall_percentage)}%
          </Text>
          <Text variant="bodyMedium" style={styles.percentageLabel}>
            Overall Adherence
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text variant="titleMedium" style={styles.statValue}>
              {Math.round(summary.this_week)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              This Week
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text variant="titleMedium" style={styles.statValue}>
              {Math.round(summary.last_week)}%
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Last Week
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text variant="titleMedium" style={styles.statValue}>
              {summary.streak_days}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Day Streak
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: '600',
  },
  percentageContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  percentage: {
    fontWeight: '700',
  },
  percentageLabel: {
    color: '#666',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '600',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
  },
});
