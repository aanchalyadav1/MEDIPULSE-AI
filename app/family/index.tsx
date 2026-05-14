/**
 * Family Dashboard Screen
 * Displays family members, dependents, and shared medication tracking
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList, Platform } from 'react-native';
import { Text, FAB, useTheme, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useFamilyStore } from '../../store';
import { DependentCard } from '../../components';
import { ScreenHeader } from '../../components';

export default function FamilyDashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { dependents, loading, error, fetchDependents } = useFamilyStore();

  useEffect(() => {
    // TODO: Get actual user ID from auth
    const userId = 'user-id-placeholder';
    fetchDependents(userId);
  }, [fetchDependents]);

  const renderDependent = ({ item }: { item: any }) => (
    <DependentCard
      dependent={item}
      onPress={() => router.push(`/family/dependent/${item.id}`)}
      onEdit={() => router.push(`/family/dependent/${item.id}/edit`)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Family Dashboard" subtitle="Manage your family members" />

      <ScrollView style={styles.scrollView}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              {dependents.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Dependents
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              0
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Active Alerts
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              0
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Pending Tasks
            </Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Dependents Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Dependents
            </Text>
          </View>

          {loading ? (
            <Text style={styles.loadingText}>Loading...</Text>
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : dependents.length === 0 ? (
            <View style={styles.emptyState}>
              <Text variant="bodyLarge" style={styles.emptyText}>
                No dependents added yet
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtext}>
                Add a family member to start tracking their medications
              </Text>
            </View>
          ) : (
            <FlatList
              data={dependents}
              renderItem={renderDependent}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Quick Actions
          </Text>
          <View style={styles.quickActions}>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/family/dependent/add')}
            >
              + Add Dependent
            </Text>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/emergency/contacts')}
            >
              📞 Emergency Contacts
            </Text>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/sos')}
            >
              🆘 Emergency SOS
            </Text>
          </View>
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => router.push('/family/dependent/add')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
  },
  statCard: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    minWidth: 80,
    ...Platform.select({
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
      default: {
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  statNumber: {
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
  },
  divider: {
    marginVertical: 16,
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    padding: 20,
    color: '#666',
  },
  errorText: {
    textAlign: 'center',
    padding: 20,
    color: '#f44336',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#666',
  },
  quickActions: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
      },
      default: {
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  quickAction: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
