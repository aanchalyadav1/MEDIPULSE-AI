/**
 * Add Caregiver Assignment Screen
 * Form to assign a caregiver to a dependent
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme, TextInput, Button, SegmentedButtons, Checkbox } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useCaregiverStore, useFamilyStore } from '../../../store';
import { ScreenHeader } from '../../../components';

export default function AddCaregiverAssignmentScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { caregivers, fetchCaregivers, assignCaregiver } = useCaregiverStore();
  const { dependents, fetchDependents } = useFamilyStore();
  
  const [formData, setFormData] = useState({
    caregiver_id: '',
    dependent_id: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    shift_type: 'day' as 'day' | 'night' | 'rotating' | 'on_call',
    permission_level: 'view' as 'view' | 'edit' | 'admin',
    tasks: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchCaregivers();
      const userId = 'user-id-placeholder';
      await fetchDependents(userId);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.caregiver_id || !formData.dependent_id) {
      alert('Please select a caregiver and dependent');
      return;
    }

    setLoading(true);
    try {
      const assignedByUserId = 'user-id-placeholder';
      
      await assignCaregiver(
        formData.caregiver_id,
        formData.dependent_id,
        assignedByUserId,
        formData
      );
      
      router.back();
    } catch (error) {
      alert('Failed to create assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Assign Caregiver" subtitle="Assign a caregiver to a dependent" />

      <ScrollView style={styles.scrollView}>
        <Text variant="titleMedium" style={styles.label}>
          Select Caregiver
        </Text>
        {caregivers.length === 0 ? (
          <Text variant="bodyMedium" style={styles.emptyText}>
            No caregivers available
          </Text>
        ) : (
          caregivers.map((caregiver) => (
            <View key={caregiver.id} style={styles.optionCard}>
              <Checkbox.Android
                status={formData.caregiver_id === caregiver.id ? 'checked' : 'unchecked'}
                onPress={() => setFormData({ ...formData, caregiver_id: caregiver.id })}
              />
              <View style={styles.optionInfo}>
                <Text variant="titleMedium">{caregiver.name}</Text>
                <Text variant="bodySmall" style={styles.optionSubtext}>
                  {caregiver.email}
                </Text>
                {caregiver.specialization && (
                  <Text variant="bodySmall" style={styles.optionSubtext}>
                    {caregiver.specialization}
                  </Text>
                )}
              </View>
            </View>
          ))
        )}

        <Text variant="titleMedium" style={styles.label}>
          Select Dependent
        </Text>
        {dependents.length === 0 ? (
          <Text variant="bodyMedium" style={styles.emptyText}>
            No dependents available
          </Text>
        ) : (
          dependents.map((dependent) => (
            <View key={dependent.id} style={styles.optionCard}>
              <Checkbox.Android
                status={formData.dependent_id === dependent.id ? 'checked' : 'unchecked'}
                onPress={() => setFormData({ ...formData, dependent_id: dependent.id })}
              />
              <View style={styles.optionInfo}>
                <Text variant="titleMedium">{dependent.dependent_name}</Text>
                <Text variant="bodySmall" style={styles.optionSubtext}>
                  {dependent.relationship}
                </Text>
              </View>
            </View>
          ))
        )}

        <TextInput
          label="Start Date"
          value={formData.start_date}
          onChangeText={(text) => setFormData({ ...formData, start_date: text })}
          mode="outlined"
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />

        <TextInput
          label="End Date (Optional)"
          value={formData.end_date}
          onChangeText={(text) => setFormData({ ...formData, end_date: text })}
          mode="outlined"
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />

        <Text variant="titleMedium" style={styles.label}>
          Shift Type
        </Text>
        <SegmentedButtons
          value={formData.shift_type}
          onValueChange={(value: any) => setFormData({ ...formData, shift_type: value })}
          buttons={[
            { value: 'day', label: 'Day' },
            { value: 'night', label: 'Night' },
            { value: 'rotating', label: 'Rotating' },
            { value: 'on_call', label: 'On Call' },
          ]}
          style={styles.segmentedButtons}
        />

        <Text variant="titleMedium" style={styles.label}>
          Permission Level
        </Text>
        <SegmentedButtons
          value={formData.permission_level}
          onValueChange={(value: any) => setFormData({ ...formData, permission_level: value })}
          buttons={[
            { value: 'view', label: 'View' },
            { value: 'edit', label: 'Edit' },
            { value: 'admin', label: 'Admin' },
          ]}
          style={styles.segmentedButtons}
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.submitButton}
        >
          Create Assignment
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  optionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  optionSubtext: {
    color: '#666',
    marginTop: 2,
  },
  input: {
    marginBottom: 16,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});
