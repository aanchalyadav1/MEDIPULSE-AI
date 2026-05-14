/**
 * Add Dependent Profile Screen
 * Form to add a new dependent family member
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useFamilyStore } from '../../../store';
import { ScreenHeader } from '../../../components';

export default function AddDependentScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { createDependent } = useFamilyStore();
  
  const [formData, setFormData] = useState({
    dependent_name: '',
    profile_type: 'dependent' as 'dependent' | 'elderly' | 'child' | 'caregiver_managed',
    relationship: '',
    date_of_birth: '',
    phone: '',
    medical_notes: '',
    special_needs: [] as string[],
  });
  const [specialNeedInput, setSpecialNeedInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddSpecialNeed = () => {
    if (specialNeedInput.trim()) {
      setFormData({
        ...formData,
        special_needs: [...formData.special_needs, specialNeedInput.trim()],
      });
      setSpecialNeedInput('');
    }
  };

  const handleRemoveSpecialNeed = (index: number) => {
    setFormData({
      ...formData,
      special_needs: formData.special_needs.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async () => {
    if (!formData.dependent_name || !formData.relationship) {
      alert('Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      // TODO: Get actual user ID from auth
      const userId = 'user-id-placeholder';
      
      await createDependent(userId, formData);
      router.back();
    } catch (error) {
      alert('Failed to create dependent profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Add Dependent" subtitle="Add a family member to track" />

      <ScrollView style={styles.scrollView}>
        <TextInput
          label="Name *"
          value={formData.dependent_name}
          onChangeText={(text) => setFormData({ ...formData, dependent_name: text })}
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="Relationship *"
          value={formData.relationship}
          onChangeText={(text) => setFormData({ ...formData, relationship: text })}
          mode="outlined"
          placeholder="e.g., Parent, Child, Spouse"
          style={styles.input}
        />

        <Text variant="titleMedium" style={styles.label}>
          Profile Type
        </Text>
        <SegmentedButtons
          value={formData.profile_type}
          onValueChange={(value: any) => setFormData({ ...formData, profile_type: value })}
          buttons={[
            { value: 'dependent', label: 'Dependent' },
            { value: 'elderly', label: 'Elderly' },
            { value: 'child', label: 'Child' },
            { value: 'caregiver_managed', label: 'Caregiver' },
          ]}
          style={styles.segmentedButtons}
        />

        <TextInput
          label="Date of Birth"
          value={formData.date_of_birth}
          onChangeText={(text) => setFormData({ ...formData, date_of_birth: text })}
          mode="outlined"
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />

        <TextInput
          label="Phone Number"
          value={formData.phone}
          onChangeText={(text) => setFormData({ ...formData, phone: text })}
          mode="outlined"
          keyboardType="phone-pad"
          style={styles.input}
        />

        <TextInput
          label="Medical Notes"
          value={formData.medical_notes}
          onChangeText={(text) => setFormData({ ...formData, medical_notes: text })}
          mode="outlined"
          multiline
          numberOfLines={3}
          placeholder="Any medical conditions, allergies, etc."
          style={styles.input}
        />

        <Text variant="titleMedium" style={styles.label}>
          Special Needs
        </Text>
        <View style={styles.specialNeedsInput}>
          <TextInput
            value={specialNeedInput}
            onChangeText={setSpecialNeedInput}
            mode="outlined"
            placeholder="Add special need"
            style={styles.specialNeedInputField}
            right={
              <TextInput.Icon
                icon="plus"
                onPress={handleAddSpecialNeed}
              />
            }
          />
        </View>

        {formData.special_needs.length > 0 && (
          <View style={styles.specialNeedsList}>
            {formData.special_needs.map((need, index) => (
              <View key={index} style={styles.specialNeedChip}>
                <Text variant="bodyMedium">{need}</Text>
                <Button
                  mode="text"
                  icon="close"
                  onPress={() => handleRemoveSpecialNeed(index)}
                  compact
                >
                  Remove
                </Button>
              </View>
            ))}
          </View>
        )}

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          style={styles.submitButton}
        >
          Add Dependent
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
  input: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  specialNeedsInput: {
    marginBottom: 12,
  },
  specialNeedInputField: {
    marginBottom: 0,
  },
  specialNeedsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  specialNeedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 24,
  },
});
