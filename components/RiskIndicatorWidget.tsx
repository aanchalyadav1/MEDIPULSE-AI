/**
 * Risk Indicator Widget Component
 * Displays health risk level with recommendations
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton, Chip } from 'react-native-paper';
import { HealthRiskIndicator } from '../types';

interface RiskIndicatorWidgetProps {
  risk: HealthRiskIndicator;
}

export function RiskIndicatorWidget({ risk }: RiskIndicatorWidgetProps) {
  const theme = useTheme();

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return '#d32f2f';
      case 'medium':
        return '#f57c00';
      case 'low':
        return '#388e3c';
      default:
        return '#757575';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return 'alert-circle';
      case 'medium':
        return 'alert';
      case 'low':
        return 'check-circle';
      default:
        return 'help-circle';
    }
  };

  const riskColor = getRiskColor(risk.risk_level);
  const riskIcon = getRiskIcon(risk.risk_level);

  return (
    <Card
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderLeftWidth: 4, borderLeftColor: riskColor },
      ]}
    >
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <IconButton icon={riskIcon} size={24} iconColor={riskColor} style={styles.icon} />
            <Text variant="titleMedium" style={[styles.title, { color: riskColor }]}>
              {risk.risk_level.toUpperCase()} RISK
            </Text>
          </View>
          <Text variant="bodySmall" style={styles.score}>
            Score: {Math.round(risk.overall_score)}/100
          </Text>
        </View>

        {risk.risk_factors.length > 0 && (
          <View style={styles.factorsSection}>
            <Text variant="bodyMedium" style={styles.factorsTitle}>
              Risk Factors:
            </Text>
            <View style={styles.chipsContainer}>
              {risk.risk_factors.map((factor, index) => (
                <Chip key={index} mode="flat" compact style={styles.chip}>
                  {factor}
                </Chip>
              ))}
            </View>
          </View>
        )}

        <View style={styles.metricsSection}>
          <View style={styles.metricRow}>
            <Text variant="bodySmall" style={styles.metricLabel}>
              Missed Trend:
            </Text>
            <Text variant="bodyMedium" style={styles.metricValue}>
              {Math.round(risk.missed_medicine_trend)}%
            </Text>
          </View>
          <View style={styles.metricRow}>
            <Text variant="bodySmall" style={styles.metricLabel}>
              Routine Consistency:
            </Text>
            <Text variant="bodyMedium" style={styles.metricValue}>
              {Math.round(risk.routine_consistency)}%
            </Text>
          </View>
          <View style={styles.metricRow}>
            <Text variant="bodySmall" style={styles.metricLabel}>
              Delayed Confirmations:
            </Text>
            <Text variant="bodyMedium" style={styles.metricValue}>
              {Math.round(risk.delayed_confirmation_rate)}%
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
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    margin: 0,
  },
  title: {
    fontWeight: '600',
    marginLeft: 8,
  },
  score: {
    color: '#666',
  },
  factorsSection: {
    marginBottom: 12,
  },
  factorsTitle: {
    fontWeight: '500',
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 4,
  },
  metricsSection: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  metricLabel: {
    color: '#666',
  },
  metricValue: {
    fontWeight: '500',
  },
});
