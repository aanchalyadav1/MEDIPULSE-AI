/**
 * Weekly Trend Chart Component
 * Displays weekly adherence trends using simple bar visualization
 */

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { TrendDataPoint } from '../types';

interface WeeklyTrendChartProps {
  trends: TrendDataPoint[];
}

export function WeeklyTrendChart({ trends }: WeeklyTrendChartProps) {
  const theme = useTheme();

  const getBarColor = (value: number) => {
    if (value >= 80) return '#4caf50';
    if (value >= 60) return '#ff9800';
    return '#f44336';
  };

  const maxValue = Math.max(...trends.map(t => t.value), 100);

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.title}>
          Weekly Trends
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartContainer}>
          <View style={styles.chart}>
            {trends.map((trend, index) => (
              <View key={index} style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: (trend.value / maxValue) * 150,
                      backgroundColor: getBarColor(trend.value),
                    },
                  ]}
                />
                <Text variant="labelSmall" style={styles.barLabel}>
                  {Math.round(trend.value)}%
                </Text>
                <Text variant="labelSmall" style={styles.barDate}>
                  {trend.label}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 16,
  },
  chartContainer: {
    marginVertical: 8,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    gap: 12,
  },
  barContainer: {
    alignItems: 'center',
    minWidth: 40,
  },
  bar: {
    width: 30,
    borderRadius: 4,
    marginBottom: 8,
  },
  barLabel: {
    fontWeight: '600',
    marginBottom: 2,
  },
  barDate: {
    color: '#666',
    fontSize: 10,
  },
});
