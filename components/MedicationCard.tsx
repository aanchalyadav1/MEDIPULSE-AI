/**
 * Medication Card Component
 * Displays medication information with adherence status and actions
 */

import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Card, IconButton, ProgressBar } from 'react-native-paper';
import { Colors, Spacing, BorderRadius, Typography } from '../constants/theme';
import { Medication } from '../types';

interface MedicationCardProps {
  medication: Medication;
  adherencePercentage?: number;
  onPress?: () => void;
  onToggleActive?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const MedicationCard: React.FC<MedicationCardProps> = ({
  medication,
  adherencePercentage = 0,
  onPress,
  onToggleActive,
  onEdit,
  onDelete,
}) => {
  const isLowStock = medication.stock_count <= medication.refill_threshold;
  const stockColor = isLowStock ? Colors.error : Colors.accent;

  return (
    <Card
      style={[styles.card, !medication.active && styles.inactiveCard]}
      onPress={onPress}
    >
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.name}>{medication.name}</Text>
            <Text style={styles.dosage}>{medication.dosage}</Text>
          </View>
          <View style={styles.actions}>
            {onToggleActive && (
              <IconButton
                icon={medication.active ? 'toggle-switch' : 'toggle-switch-off'}
                size={24}
                iconColor={medication.active ? Colors.primary : Colors.textSecondary}
                onPress={onToggleActive}
              />
            )}
            {onEdit && (
              <IconButton
                icon="pencil"
                size={20}
                iconColor={Colors.primary}
                onPress={onEdit}
              />
            )}
            {onDelete && (
              <IconButton
                icon="delete"
                size={20}
                iconColor={Colors.error}
                onPress={onDelete}
              />
            )}
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Frequency:</Text>
          <Text style={styles.value}>{formatFrequency(medication.frequency)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Timing:</Text>
          <Text style={styles.value}>{formatTiming(medication.timing)}</Text>
        </View>

        {medication.instructions && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Instructions:</Text>
            <Text style={styles.value}>{medication.instructions}</Text>
          </View>
        )}

        <View style={styles.stockContainer}>
          <View style={styles.stockInfo}>
            <Text style={styles.stockLabel}>Stock:</Text>
            <Text style={[styles.stockCount, { color: stockColor }]}>
              {medication.stock_count}
            </Text>
            {isLowStock && (
              <Text style={styles.lowStockWarning}>Low Stock</Text>
            )}
          </View>
        </View>

        {adherencePercentage > 0 && (
          <View style={styles.adherenceContainer}>
            <Text style={styles.adherenceLabel}>Adherence</Text>
            <ProgressBar
              progress={adherencePercentage / 100}
              color={adherencePercentage >= 80 ? Colors.accent : adherencePercentage >= 50 ? Colors.secondary : Colors.error}
              style={styles.progressBar}
            />
            <Text style={styles.adherencePercentage}>{adherencePercentage}%</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
};

function formatFrequency(frequency: string): string {
  const map: Record<string, string> = {
    once_daily: 'Once daily',
    twice_daily: 'Twice daily',
    three_times_daily: '3 times daily',
    four_times_daily: '4 times daily',
    every_4_hours: 'Every 4 hours',
    every_6_hours: 'Every 6 hours',
    every_8_hours: 'Every 8 hours',
    every_12_hours: 'Every 12 hours',
    weekly: 'Weekly',
    monthly: 'Monthly',
    as_needed: 'As needed',
  };
  return map[frequency] || frequency;
}

function formatTiming(timing: string): string {
  const map: Record<string, string> = {
    before_meal: 'Before meal',
    after_meal: 'After meal',
    with_meal: 'With meal',
    empty_stomach: 'Empty stomach',
    bedtime: 'Bedtime',
    morning: 'Morning',
    anytime: 'Anytime',
  };
  return map[timing] || timing;
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    elevation: 2,
  },
  inactiveCard: {
    opacity: 0.6,
  },
  content: {
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  titleContainer: {
    flex: 1,
  },
  name: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  dosage: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  label: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    width: 80,
  },
  value: {
    fontSize: Typography.body2,
    color: Colors.text,
    flex: 1,
  },
  stockContainer: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.textSecondary,
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
  stockCount: {
    fontSize: Typography.body1,
    fontWeight: '600',
    marginRight: Spacing.sm,
  },
  lowStockWarning: {
    fontSize: Typography.caption,
    color: Colors.error,
    fontWeight: '600',
  },
  adherenceContainer: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.textSecondary,
  },
  adherenceLabel: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: Spacing.xs,
  },
  adherencePercentage: {
    fontSize: Typography.body2,
    color: Colors.text,
    textAlign: 'right',
    fontWeight: '600',
  },
});
