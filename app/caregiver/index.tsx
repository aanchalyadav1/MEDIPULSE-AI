/**
 * Caregiver Dashboard Screen
 * Displays caregiver assignments, tasks, and workflow management
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList, Platform } from 'react-native';
import { Text, FAB, useTheme, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useCaregiverStore } from '../../store';
import { CaregiverTaskCard } from '../../components';
import { ScreenHeader } from '../../components';

export default function CaregiverDashboardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { caregivers, assignments, tasks, fetchCaregivers, fetchAssignments, fetchTasks } = useCaregiverStore();
  
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);

  useEffect(() => {
    loadCaregiverData();
  }, []);

  const loadCaregiverData = async () => {
    try {
      await fetchCaregivers();
      // TODO: Get actual caregiver ID from auth or selection
      // const caregiverId = 'caregiver-id-placeholder';
      // setSelectedCaregiverId(caregiverId);
      // await fetchAssignments(caregiverId);
      // await fetchTasks(caregiverId);
    } catch (error) {
      console.error('Failed to load caregiver data:', error);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const renderTask = ({ item }: { item: any }) => (
    <CaregiverTaskCard
      task={item}
      onPress={() => router.push(`/caregiver/task/${item.id}`)}
      onStart={() => {/* TODO: Implement start task */}}
      onComplete={() => {/* TODO: Implement complete task */}}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Caregiver Dashboard" subtitle="Manage assignments and tasks" />

      <ScrollView style={styles.scrollView}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              {assignments.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Assignments
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              {pendingTasks.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Pending
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineMedium" style={styles.statNumber}>
              {completedTasks.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statLabel}>
              Completed
            </Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Active Assignments */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Active Assignments
          </Text>
          {assignments.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No active assignments
            </Text>
          ) : (
            assignments.map((assignment) => (
              <View key={assignment.id} style={styles.assignmentCard}>
                <Text variant="titleMedium" style={styles.assignmentTitle}>
                  Dependent: {assignment.dependent_id}
                </Text>
                <Text variant="bodySmall" style={styles.assignmentDetail}>
                  Shift: {assignment.shift_type}
                </Text>
                <Text variant="bodySmall" style={styles.assignmentDetail}>
                  Permission: {assignment.permission_level}
                </Text>
              </View>
            ))
          )}
        </View>

        <Divider style={styles.divider} />

        {/* Pending Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Pending Tasks
            </Text>
            <Text variant="labelMedium" style={styles.taskCount}>
              {pendingTasks.length}
            </Text>
          </View>
          {pendingTasks.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No pending tasks
            </Text>
          ) : (
            <FlatList
              data={pendingTasks}
              renderItem={renderTask}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        <Divider style={styles.divider} />

        {/* In Progress Tasks */}
        {inProgressTasks.length > 0 && (
          <>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text variant="titleLarge" style={styles.sectionTitle}>
                  In Progress
                </Text>
                <Text variant="labelMedium" style={styles.taskCount}>
                  {inProgressTasks.length}
                </Text>
              </View>
              <FlatList
                data={inProgressTasks}
                renderItem={renderTask}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            </View>
            <Divider style={styles.divider} />
          </>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Quick Actions
          </Text>
          <View style={styles.quickActions}>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/caregiver/assignment/add')}
            >
              + New Assignment
            </Text>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/caregiver/task/add')}
            >
              + Add Task
            </Text>
            <Text
              variant="bodyMedium"
              style={styles.quickAction}
              onPress={() => router.push('/caregiver/manage')}
            >
              Manage Caregivers
            </Text>
          </View>
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => router.push('/caregiver/task/add')}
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
  taskCount: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 16,
  },
  assignmentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    ...Platform.select({
      web: {
        boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.1)',
      },
      default: {
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
    }),
  },
  assignmentTitle: {
    fontWeight: '600',
  },
  assignmentDetail: {
    color: '#666',
    marginTop: 4,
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
