/**
 * AI Insight Card Component
 * Displays AI-generated insights about medication adherence
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton, Chip } from 'react-native-paper';
import { AIInsight, InsightSeverity } from '../types';

interface AIInsightCardProps {
  insight: AIInsight;
  onDismiss?: () => void;
  onAction?: () => void;
}

export function AIInsightCard({ insight, onDismiss, onAction }: AIInsightCardProps) {
  const theme = useTheme();

  const getSeverityColor = (severity: InsightSeverity) => {
    switch (severity) {
      case 'critical':
        return '#d32f2f';
      case 'warning':
        return '#f57c00';
      case 'info':
        return '#1976d2';
      default:
        return '#757575';
    }
  };

  const getSeverityIcon = (severity: InsightSeverity) => {
    switch (severity) {
      case 'critical':
        return 'alert-circle';
      case 'warning':
        return 'alert';
      case 'info':
        return 'information';
      default:
        return 'help-circle';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'adherence_pattern':
        return 'chart-line';
      case 'behavioral_indicator':
        return 'psychology';
      case 'risk_warning':
        return 'warning';
      case 'improvement_recognition':
        return 'trending-up';
      case 'motivational':
        return 'emoji-events';
      default:
        return 'lightbulb';
    }
  };

  const severityColor = getSeverityColor(insight.severity);
  const severityIcon = getSeverityIcon(insight.severity);
  const typeIcon = getTypeIcon(insight.type);

  return (
    <Card
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderLeftWidth: 4, borderLeftColor: severityColor },
      ]}
    >
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <IconButton
              icon={typeIcon}
              size={24}
              iconColor={severityColor}
              style={styles.icon}
            />
            <View style={styles.titleContainer}>
              <Text variant="titleMedium" style={styles.title}>
                {insight.title}
              </Text>
              <View style={styles.chipRow}>
                <Chip icon={severityIcon} mode="flat" compact style={styles.severityChip}>
                  {insight.severity.toUpperCase()}
                </Chip>
              </View>
            </View>
          </View>
          {onDismiss && (
            <IconButton icon="close" size={20} onPress={onDismiss} />
          )}
        </View>

        <Text variant="bodyMedium" style={styles.message}>
          {insight.message}
        </Text>

        {insight.actionable && insight.action_suggestion && onAction && (
          <View style={styles.actions}>
            <Text variant="bodySmall" style={styles.actionLabel}>
              Suggested Action:
            </Text>
            <Text variant="bodyMedium" style={[styles.actionText, { color: theme.colors.primary }]}>
              {insight.action_suggestion}
            </Text>
            <IconButton
              icon="arrow-right"
              size={20}
              iconColor={theme.colors.primary}
              onPress={onAction}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  icon: {
    margin: 0,
  },
  titleContainer: {
    flex: 1,
    marginLeft: 8,
  },
  title: {
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  severityChip: {
    height: 24,
  },
  message: {
    marginTop: 12,
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionLabel: {
    color: '#666',
    marginRight: 8,
  },
  actionText: {
    fontWeight: '500',
    flex: 1,
  },
});
