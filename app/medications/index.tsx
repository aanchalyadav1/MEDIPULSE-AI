/**
 * Medication List Screen
 * Displays all medications with search and filter options
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Text, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider, FAB, Searchbar } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore, useMedicationStore } from '../../store';
import { ScreenHeader, MedicationCard, LoadingScreen } from '../../components';

export default function MedicationListScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { medications, loading, fetchMedications, deleteMedication, toggleMedicationActive } = useMedicationStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMedications, setFilteredMedications] = useState(medications);

  useEffect(() => {
    if (user) {
      fetchMedications(user.id);
    }
  }, [user, fetchMedications]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = medications.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMedications(filtered);
    } else {
      setFilteredMedications(medications);
    }
  }, [searchQuery, medications]);

  const handleAddMedication = () => {
    router.push('/medications/add');
  };

  const handleMedicationPress = (medicationId: string) => {
    router.push(`/medications/details?id=${medicationId}`);
  };

  const handleEditMedication = (medicationId: string) => {
    router.push(`/medications/edit?id=${medicationId}`);
  };

  const handleDeleteMedication = async (medicationId: string) => {
    try {
      await deleteMedication(medicationId);
    } catch (error) {
      console.error('Failed to delete medication:', error);
    }
  };

  const handleToggleActive = async (medicationId: string) => {
    try {
      await toggleMedicationActive(medicationId);
    } catch (error) {
      console.error('Failed to toggle medication:', error);
    }
  };

  if (loading && medications.length === 0) {
    return <LoadingScreen message="Loading medications..." />;
  }

  return (
    <PaperProvider theme={LightTheme}>
      <View style={styles.container}>
        <ScreenHeader
          title="My Medications"
          subtitle="Manage your medications and reminders"
        />

        <Searchbar
          placeholder="Search medications..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {filteredMedications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchQuery ? 'No medications found' : 'No medications yet'}
              </Text>
              <Text style={styles.emptySubtext}>
                {searchQuery ? 'Try a different search term' : 'Tap + to add your first medication'}
              </Text>
            </View>
          ) : (
            filteredMedications.map((medication) => (
              <MedicationCard
                key={medication.id}
                medication={medication}
                onPress={() => handleMedicationPress(medication.id)}
                onToggleActive={() => handleToggleActive(medication.id)}
                onEdit={() => handleEditMedication(medication.id)}
                onDelete={() => handleDeleteMedication(medication.id)}
              />
            ))
          )}
        </ScrollView>

        <FAB
          icon="plus"
          style={styles.fab}
          onPress={handleAddMedication}
        />
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchBar: {
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    elevation: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
});
