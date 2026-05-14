/**
 * Medicine Details Screen
 * Displays detailed information about a medication with adherence actions
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PaperProvider, Card, Divider, IconButton, Chip } from 'react-native-paper';
import { LightTheme, Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { useAuthStore, useMedicationStore, useAdherenceStore } from '../../store';
import { ScreenHeader, PrimaryButton, LoadingScreen, ErrorMessage } from '../../components';
import { MedicationLog, AdherenceStatus } from '../../types';

export default function MedicineDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuthStore();
  const { selectedMedication, setSelectedMedication, deleteMedication, updateStock, getReminders } = useMedicationStore();
  const { logs, fetchLogs, logAdherence } = useAdherenceStore();

  const medicationId = params.id as string;
  const [reminders, setReminders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMedication();
  }, [medicationId]);

  useEffect(() => {
    if (user) {
      fetchLogs(user.id);
    }
  }, [user, fetchLogs]);

  const loadMedication = async () => {
    setIsLoading(true);
    try {
      if (!medicationId) {
        router.back();
        return;
      }

      // Load medication from store
      if (selectedMedication && selectedMedication.id === medicationId) {
        const reminderList = await getReminders(medicationId);
        setReminders(reminderList);
      }
    } catch (error) {
      setError('Failed to load medication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogAdherence = async (status: AdherenceStatus) => {
    try {
      if (!selectedMedication) return;

      const now = new Date();
      const scheduledTime = now.toISOString();

      await logAdherence(selectedMedication.id, status, scheduledTime);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log adherence');
    }
  };

  const handleEdit = () => {
    router.push(`/medications/edit?id=${medicationId}`);
  };

  const handleDelete = async () => {
    try {
      await deleteMedication(medicationId);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete medication');
    }
  };

  const handleUpdateStock = async (delta: number) => {
    try {
      if (!selectedMedication) return;
      const newStock = Math.max(0, selectedMedication.stock_count + delta);
      await updateStock(medicationId, newStock);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update stock');
    }
  };

  const isLowStock = selectedMedication && selectedMedication.stock_count <= selectedMedication.refill_threshold;

  if (isLoading) {
    return <LoadingScreen message="Loading medication details..." />;
  }

  if (!selectedMedication) {
    return (
      <PaperProvider theme={LightTheme}>
        <View style={styles.container}>
          <ScreenHeader
            title="Medication Not Found"
            showBackButton={true}
            onBackPress={() => router.back()}
          />
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={LightTheme}>
      <ScrollView style={styles.container}>
        <ScreenHeader
          title={selectedMedication.name}
          subtitle={selectedMedication.dosage}
          showBackButton={true}
          onBackPress={() => router.back()}
        />

        <View style={styles.content}>
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Frequency</Text>
                <Text style={styles.value}>{formatFrequency(selectedMedication.frequency)}</Text>
              </View>
              <Divider style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.label}>Timing</Text>
                <Text style={styles.value}>{formatTiming(selectedMedication.timing)}</Text>
              </View>
              <Divider style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.label}>Type</Text>
                <Text style={styles.value}>{formatType(selectedMedication.medicine_type)}</Text>
              </View>
              {selectedMedication.instructions && (
                <>
                  <Divider style={styles.divider} />
                  <View style={styles.infoRow}>
                    <Text style={styles.label}>Instructions</Text>
                    <Text style={styles.value}>{selectedMedication.instructions}</Text>
                  </View>
                </>
              )}
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Stock Information</Text>
              <View style={styles.stockContainer}>
                <View style={styles.stockInfo}>
                  <Text style={styles.stockLabel}>Current Stock</Text>
                  <Text style={[styles.stockValue, isLowStock && styles.lowStock]}>
                    {selectedMedication.stock_count}
                  </Text>
                </View>
                <View style={styles.stockActions}>
                  <IconButton
                    icon="minus"
                    size={20}
                    onPress={() => handleUpdateStock(-1)}
                  />
                  <IconButton
                    icon="plus"
                    size={20}
                    onPress={() => handleUpdateStock(1)}
                  />
                </View>
              </View>
              {isLowStock && (
                <Chip icon="alert" style={styles.lowStockChip} textStyle={styles.chipText}>
                  Low Stock - Refill Needed
                </Chip>
              )}
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Reminders</Text>
              {reminders.length === 0 ? (
                <Text style={styles.emptyText}>No reminders set</Text>
              ) : (
                reminders.map((reminder) => (
                  <View key={reminder.id} style={styles.reminderItem}>
                    <Text style={styles.reminderTime}>{reminder.time}</Text>
                    <Text style={styles.reminderDays}>
                      {formatDays(reminder.days_of_week)}
                    </Text>
                  </View>
                ))
              )}
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Log Adherence</Text>
              <View style={styles.adherenceActions}>
                <PrimaryButton
                  title="Taken"
                  onPress={() => handleLogAdherence('taken')}
                  mode="contained"
                  style={styles.adherenceButton}
                />
                <PrimaryButton
                  title="Missed"
                  onPress={() => handleLogAdherence('missed')}
                  mode="outlined"
                  style={styles.adherenceButton}
                />
                <PrimaryButton
                  title="Delayed"
                  onPress={() => handleLogAdherence('delayed')}
                  mode="outlined"
                  style={styles.adherenceButton}
                />
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Recent Logs</Text>
              {logs.length === 0 ? (
                <Text style={styles.emptyText}>No logs yet</Text>
              ) : (
                logs
                  .filter(log => log.medication_id === medicationId)
                  .slice(0, 5)
                  .map((log) => (
                    <View key={log.id} style={styles.logItem}>
                      <Chip
                        mode="flat"
                        style={[getStatusStyle(log.status)]}
                      >
                        {log.status}
                      </Chip>
                      <Text style={styles.logTime}>
                        {new Date(log.scheduled_time).toLocaleString()}
                      </Text>
                    </View>
                  ))
              )}
            </Card.Content>
          </Card>

          <View style={styles.actions}>
            <PrimaryButton
              title="Edit Medicine"
              onPress={handleEdit}
              icon="pencil"
            />
            <PrimaryButton
              title="Delete Medicine"
              onPress={handleDelete}
              mode="outlined"
              icon="delete"
              style={styles.deleteButton}
            />
          </View>

          <ErrorMessage message={error} />
        </View>
      </ScrollView>
    </PaperProvider>
  );
}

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

function formatType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function formatDays(days: number[]): string {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days.map(d => dayNames[d]).join(', ');
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'taken':
      return { backgroundColor: Colors.accent + '20' };
    case 'missed':
      return { backgroundColor: Colors.error + '20' };
    case 'delayed':
      return { backgroundColor: Colors.secondary + '20' };
    default:
      return {};
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  card: {
    borderRadius: BorderRadius.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  label: {
    fontSize: Typography.body1,
    color: Colors.textSecondary,
  },
  value: {
    fontSize: Typography.body1,
    color: Colors.text,
    fontWeight: '500',
  },
  divider: {
    marginVertical: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  stockContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    marginRight: Spacing.sm,
  },
  stockValue: {
    fontSize: Typography.h4,
    fontWeight: '700',
    color: Colors.text,
  },
  lowStock: {
    color: Colors.error,
  },
  stockActions: {
    flexDirection: 'row',
  },
  lowStockChip: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.error + '20',
  },
  chipText: {
    color: Colors.error,
  },
  reminderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.textSecondary,
  },
  reminderTime: {
    fontSize: Typography.body1,
    color: Colors.text,
    fontWeight: '500',
  },
  reminderDays: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
  adherenceActions: {
    gap: Spacing.sm,
  },
  adherenceButton: {
    marginTop: Spacing.xs,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.textSecondary,
  },
  logTime: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  deleteButton: {
    borderColor: Colors.error,
  },
});
