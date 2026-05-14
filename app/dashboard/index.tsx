/**
 * Dashboard Screen
 * Main dashboard with medication overview and quick actions
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider, Card, Avatar, ProgressBar, IconButton } from 'react-native-paper';
import { LightTheme, Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { useAuthStore, useMedicationStore, useAdherenceStore } from '../../store';
import { ScreenHeader, PrimaryButton, LoadingScreen } from '../../components';
import { MedicationCard } from '../../components/MedicationCard';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { medications, fetchMedications } = useMedicationStore();
  const { stats, calculateStats } = useAdherenceStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      await fetchMedications(user.id);
      await calculateStats(user.id);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMedicationsPress = () => {
    router.push('/medications/index');
  };

  const handleAddMedication = () => {
    router.push('/medications/add');
  };

  if (isLoading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  const dueTodayCount = medications.filter(m => m.active).length;
  const lowStockCount = medications.filter(m => m.stock_count <= m.refill_threshold).length;

  return (
    <PaperProvider theme={LightTheme}>
      <ScrollView style={styles.container}>
        <ScreenHeader
          title={`Hello, ${user?.full_name?.split(' ')[0] || 'User'}`}
          subtitle="Here's your health overview"
        />

        <View style={styles.content}>
          {/* Adherence Stats */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.cardTitle}>Today's Adherence</Text>
              <View style={styles.adherenceContainer}>
                <View style={styles.adherenceInfo}>
                  <Text style={styles.adherencePercentage}>
                    {stats?.percentage || 0}%
                  </Text>
                  <Text style={styles.adherenceLabel}>
                    {stats?.taken || 0} of {stats?.total || 0} taken
                  </Text>
                </View>
                <ProgressBar
                  progress={(stats?.percentage || 0) / 100}
                  color={Colors.accent}
                  style={styles.progressBar}
                />
              </View>
            </Card.Content>
          </Card>

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <Card style={[styles.statCard, styles.statCardBlue]}>
              <Card.Content style={styles.statContent}>
                <Text style={styles.statNumber}>{dueTodayCount}</Text>
                <Text style={styles.statLabel}>Due Today</Text>
              </Card.Content>
            </Card>
            <Card style={[styles.statCard, styles.statCardGreen]}>
              <Card.Content style={styles.statContent}>
                <Text style={styles.statNumber}>{medications.length}</Text>
                <Text style={styles.statLabel}>Total Meds</Text>
              </Card.Content>
            </Card>
          </View>

          {lowStockCount > 0 && (
            <Card style={[styles.card, styles.warningCard]}>
              <Card.Content style={styles.warningContent}>
                <IconButton icon="alert" iconColor={Colors.error} size={24} />
                <View style={styles.warningText}>
                  <Text style={styles.warningTitle}>Low Stock Alert</Text>
                  <Text style={styles.warningSubtext}>
                    {lowStockCount} medication{lowStockCount > 1 ? 's' : ''} need refill
                  </Text>
                </View>
              </Card.Content>
            </Card>
          )}

          {/* Medications Due Today */}
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Medications Due Today</Text>
                <TouchableOpacity onPress={handleMedicationsPress}>
                  <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
              </View>
              {medications.filter(m => m.active).slice(0, 3).map((medication) => (
                <MedicationCard
                  key={medication.id}
                  medication={medication}
                  onPress={() => router.push(`/medications/details?id=${medication.id}`)}
                />
              ))}
              {medications.filter(m => m.active).length === 0 && (
                <Text style={styles.emptyText}>No medications due today</Text>
              )}
            </Card.Content>
          </Card>

          {/* Quick Actions */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.cardTitle}>Quick Actions</Text>
              <View style={styles.actionsGrid}>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={handleAddMedication}
                >
                  <View style={[styles.actionIcon, { backgroundColor: Colors.primary + '20' }]}>
                    <IconButton icon="pill" iconColor={Colors.primary} size={24} />
                  </View>
                  <Text style={styles.actionLabel}>Add Medicine</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={handleMedicationsPress}
                >
                  <View style={[styles.actionIcon, { backgroundColor: Colors.secondary + '20' }]}>
                    <IconButton icon="calendar-clock" iconColor={Colors.secondary} size={24} />
                  </View>
                  <Text style={styles.actionLabel}>View Schedule</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionItem}
                  onPress={() => router.push('/medications/index')}
                >
                  <View style={[styles.actionIcon, { backgroundColor: Colors.accent + '20' }]}>
                    <IconButton icon="chart-line" iconColor={Colors.accent} size={24} />
                  </View>
                  <Text style={styles.actionLabel}>Adherence</Text>
                </TouchableOpacity>
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </PaperProvider>
  );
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
  cardTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  viewAll: {
    fontSize: Typography.body2,
    color: Colors.primary,
    fontWeight: '600',
  },
  adherenceContainer: {
    alignItems: 'center',
  },
  adherenceInfo: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  adherencePercentage: {
    fontSize: 48,
    fontWeight: '700',
    color: Colors.text,
  },
  adherenceLabel: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.lg,
  },
  statCardBlue: {
    backgroundColor: Colors.primary + '10',
  },
  statCardGreen: {
    backgroundColor: Colors.accent + '10',
  },
  statContent: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
  },
  statLabel: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  warningCard: {
    backgroundColor: Colors.error + '10',
    borderColor: Colors.error,
    borderWidth: 1,
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningText: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  warningTitle: {
    fontSize: Typography.body1,
    fontWeight: '600',
    color: Colors.error,
  },
  warningSubtext: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  emptyText: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionItem: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  actionLabel: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
});
