/**
 * Precaution Warning Card Component
 * Displays medication precautions with severity indicators
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton } from 'react-native-paper';
import { Precaution, PrecautionSeverity } from '../types';

interface PrecautionWarningCardProps {
  precaution: Precaution;
  onDismiss?: () => void;
  onAction?: () => void;
}

export function PrecautionWarningCard({ precaution, onDismiss, onAction }: PrecautionWarningCardProps) {
  const theme = useTheme();

  const getSeverityColor = (severity: PrecautionSeverity) => {
    switch (severity) {
      case 'critical':
        return '#d32f2f';
      case 'high':
        return '#f57c00';
      case 'medium':
        return '#fbc02d';
      case 'low':
        return '#388e3c';
      default:
        return '#757575';
    }
  };

  const getSeverityIcon = (severity: PrecautionSeverity) => {
    switch (severity) {
      case 'critical':
        return 'alert-circle';
      case 'high':
        return 'alert';
      case 'medium':
        return 'information';
      case 'low':
        return 'check-circle';
      default:
        return 'help-circle';
    }
  };

  const severityColor = getSeverityColor(precaution.severity);
  const severityIcon = getSeverityIcon(precaution.severity);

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
              icon={severityIcon}
              size={24}
              iconColor={severityColor}
              style={styles.icon}
            />
            <Text variant="titleMedium" style={[styles.title, { color: severityColor }]}>
              {precaution.message}
            </Text>
          </View>
          {onDismiss && (
            <IconButton icon="close" size={20} onPress={onDismiss} />
          )}
        </View>

        <Text variant="bodyMedium" style={styles.description}>
          {precaution.description}
        </Text>

        {precaution.actionable && onAction && (
          <View style={styles.actions}>
            <Text variant="bodySmall" style={styles.actionLabel}>
              Recommended Action:
            </Text>
            <Text variant="bodyMedium" style={[styles.actionText, { color: theme.colors.primary }]}>
              {precaution.action_suggestion}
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
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    margin: 0,
  },
  title: {
    fontWeight: '600',
    marginLeft: 8,
  },
  description: {
    marginTop: 8,
    color: '#666',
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
