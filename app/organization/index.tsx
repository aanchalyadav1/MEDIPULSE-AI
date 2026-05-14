/**
 * Organization Management Screen
 * Displays organization dashboard with patient overview and analytics
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Text, useTheme, FAB, Snackbar } from 'react-native-paper';
import { useAuthStore, useOrganizationStore } from '../../store';
import { OrganizationAnalyticsCard, OrganizationPatientCard } from '../../components';

export default function OrganizationManagementScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user } = useAuthStore();
  const {
    patients,
    analytics,
    loading,
    error,
    loadPatients,
    loadAnalytics,
    setError,
  } = useOrganizationStore();
  const [refreshing, setRefreshing] = useState(false);

  // Mock organization ID - in real app, this would come from user profile
  const organizationId = user?.id || 'demo-org';

  useEffect(() => {
    loadOrganizationData();
  }, [user]);

  const loadOrganizationData = async () => {
    try {
      await Promise.all([
        loadPatients(organizationId),
        loadAnalytics(organizationId),
      ]);
    } catch (err) {
      console.error('Failed to load organization data:', err);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrganizationData();
    setRefreshing(false);
  };

  const handleAddPatient = () => {
    router.push('/organization/add-patient');
  };

  const handleAssignCaregiver = (patientId: string) => {
    router.push(`/organization/assign-caregiver?patientId=${patientId}`);
  };

  const handleViewPatientDetails = (patientId: string) => {
    router.push(`/organization/patient-details?id=${patientId}`);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Organization Dashboard
        </Text>

        {analytics.length > 0 && <OrganizationAnalyticsCard analytics={analytics[0]} />}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Patients
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.patientsScroll}>
          {patients.map((patient) => (
            <OrganizationPatientCard
              key={patient.id}
              patient={patient}
              onAssignCaregiver={() => handleAssignCaregiver(patient.id)}
              onViewDetails={() => handleViewPatientDetails(patient.id)}
            />
          ))}
          {patients.length === 0 && (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No patients in organization
            </Text>
          )}
        </ScrollView>

        <FAB
          icon="account-plus"
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          onPress={handleAddPatient}
          label="Add Patient"
        />

        {error && (
          <Snackbar
            visible={!!error}
            onDismiss={() => setError(null)}
            duration={3000}
          >
            {error}
          </Snackbar>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
  },
  patientsScroll: {
    marginHorizontal: -8,
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    paddingVertical: 24,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
