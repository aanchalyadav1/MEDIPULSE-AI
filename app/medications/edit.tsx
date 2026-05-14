/**
 * Edit Medicine Screen
 * Form to edit an existing medication
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PaperProvider, Checkbox } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore, useMedicationStore } from '../../store';
import { ScreenHeader, PrimaryInput, PrimaryButton, ErrorMessage, LoadingScreen } from '../../components';
import { MedicationFormData, MedicationFrequency, MedicationTiming, MedicineType } from '../../types';

export default function EditMedicineScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuthStore();
  const { updateMedication, loading, setSelectedMedication, selectedMedication } = useMedicationStore();

  const medicationId = params.id as string;

  const [formData, setFormData] = useState<MedicationFormData>({
    name: '',
    dosage: '',
    frequency: 'once_daily',
    timing: 'anytime',
    start_date: new Date().toISOString().split('T')[0],
    stock_count: 30,
    refill_threshold: 5,
    medicine_type: 'tablet',
    category: '',
  });

  const [reminders, setReminders] = useState<{ time: string; days_of_week: number[] }[]>([]);
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMedication();
  }, [medicationId]);

  const loadMedication = async () => {
    setIsLoading(true);
    try {
      if (!medicationId) {
        router.back();
        return;
      }

      // Load medication from store or repository
      // For now, we'll use the selectedMedication from store
      if (selectedMedication && selectedMedication.id === medicationId) {
        setFormData({
          name: selectedMedication.name,
          dosage: selectedMedication.dosage,
          frequency: selectedMedication.frequency,
          timing: selectedMedication.timing,
          start_date: selectedMedication.start_date,
          end_date: selectedMedication.end_date,
          instructions: selectedMedication.instructions,
          stock_count: selectedMedication.stock_count,
          refill_threshold: selectedMedication.refill_threshold,
          medicine_type: selectedMedication.medicine_type,
          category: selectedMedication.category,
        });

        // Load reminders would go here
        setReminders([{ time: '08:00', days_of_week: [0, 1, 2, 3, 4, 5, 6] }]);
      }
    } catch (error) {
      setError('Failed to load medication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddReminder = () => {
    setReminders([...reminders, { time: '12:00', days_of_week: selectedDays }]);
  };

  const handleRemoveReminder = (index: number) => {
    const newReminders = reminders.filter((_, i) => i !== index);
    setReminders(newReminders);
  };

  const handleUpdateReminderTime = (index: number, time: string) => {
    const newReminders = [...reminders];
    newReminders[index].time = time;
    setReminders(newReminders);
  };

  const handleToggleDay = (day: number) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async () => {
    setError('');

    if (!formData.name.trim()) {
      setError('Please enter medicine name');
      return;
    }
    if (!formData.dosage.trim()) {
      setError('Please enter dosage');
      return;
    }

    try {
      await updateMedication(medicationId, formData, reminders);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update medication');
    }
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (isLoading) {
    return <LoadingScreen message="Loading medication..." />;
  }

  return (
    <PaperProvider theme={LightTheme}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader
            title="Edit Medicine"
            subtitle="Update medication details and reminders"
            showBackButton={true}
            onBackPress={() => router.back()}
          />

          <View style={styles.form}>
            <PrimaryInput
              label="Medicine Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="e.g., Aspirin"
              icon="pill"
            />

            <PrimaryInput
              label="Dosage"
              value={formData.dosage}
              onChangeText={(text) => setFormData({ ...formData, dosage: text })}
              placeholder="e.g., 500mg"
              icon="scale-balance"
            />

            <PrimaryInput
              label="Frequency"
              value={formData.frequency}
              onChangeText={(text) => setFormData({ ...formData, frequency: text as MedicationFrequency })}
              placeholder="Select frequency"
              icon="calendar-clock"
            />

            <PrimaryInput
              label="Timing"
              value={formData.timing}
              onChangeText={(text) => setFormData({ ...formData, timing: text as MedicationTiming })}
              placeholder="Select timing"
              icon="clock-outline"
            />

            <PrimaryInput
              label="Start Date"
              value={formData.start_date}
              onChangeText={(text) => setFormData({ ...formData, start_date: text })}
              placeholder="YYYY-MM-DD"
              icon="calendar"
            />

            <PrimaryInput
              label="Stock Count"
              value={formData.stock_count.toString()}
              onChangeText={(text) => setFormData({ ...formData, stock_count: parseInt(text) || 0 })}
              placeholder="Number of pills"
              keyboardType="numeric"
              icon="package-variant"
            />

            <PrimaryInput
              label="Refill Threshold"
              value={formData.refill_threshold.toString()}
              onChangeText={(text) => setFormData({ ...formData, refill_threshold: parseInt(text) || 5 })}
              placeholder="Alert when stock below"
              keyboardType="numeric"
              icon="alert"
            />

            <PrimaryInput
              label="Medicine Type"
              value={formData.medicine_type}
              onChangeText={(text) => setFormData({ ...formData, medicine_type: text as MedicineType })}
              placeholder="Select type"
              icon="pill"
            />

            <PrimaryInput
              label="Instructions (optional)"
              value={formData.instructions || ''}
              onChangeText={(text) => setFormData({ ...formData, instructions: text })}
              placeholder="e.g., Take with food"
              multiline
              numberOfLines={3}
              icon="information"
            />

            <View style={styles.reminderSection}>
              <Text style={styles.reminderTitle}>Reminders</Text>
              {reminders.map((reminder, index) => (
                <View key={index} style={styles.reminderItem}>
                  <PrimaryInput
                    label={`Reminder ${index + 1}`}
                    value={reminder.time}
                    onChangeText={(text) => handleUpdateReminderTime(index, text)}
                    placeholder="HH:MM"
                    keyboardType="default"
                  />
                  <PrimaryButton
                    title="Remove"
                    onPress={() => handleRemoveReminder(index)}
                    mode="outlined"
                    style={styles.removeButton}
                  />
                </View>
              ))}
              <PrimaryButton
                title="Add Reminder"
                onPress={handleAddReminder}
                mode="outlined"
                icon="plus"
              />
            </View>

            <View style={styles.daysSection}>
              <Text style={styles.daysTitle}>Repeat on</Text>
              <View style={styles.daysContainer}>
                {days.map((day, index) => (
                  <View key={index} style={styles.dayItem}>
                    <Checkbox.Android
                      status={selectedDays.includes(index) ? 'checked' : 'unchecked'}
                      onPress={() => handleToggleDay(index)}
                      color={Colors.primary}
                    />
                    <Text style={styles.dayText}>{day}</Text>
                  </View>
                ))}
              </View>
            </View>

            <ErrorMessage message={error} />

            <PrimaryButton
              title="Update Medicine"
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  form: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  reminderSection: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
  },
  reminderTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  reminderItem: {
    marginBottom: Spacing.md,
  },
  removeButton: {
    marginTop: Spacing.sm,
  },
  daysSection: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 12,
  },
  daysTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  dayItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
  },
  dayText: {
    fontSize: Typography.body2,
    color: Colors.text,
    marginLeft: Spacing.xs,
  },
});
