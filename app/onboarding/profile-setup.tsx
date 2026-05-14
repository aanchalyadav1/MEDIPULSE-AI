/**
 * Profile Setup Screen - Onboarding step 2
 * Allows users to set up their patient profile with health information
 */

import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore } from '../../store';
import { profileService } from '../../services/supabase';
import { ScreenHeader, PrimaryInput, PrimaryButton, ErrorMessage } from '../../components';
import { BLOOD_TYPES } from '../../constants/app';

type UserRole = 'patient' | 'family_member' | 'caregiver' | 'doctor' | 'organization_admin';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuthStore();
  
  const role = (params.role as UserRole) || 'patient';
  
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergies, setAllergies] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSaveProfile = async () => {
    setError('');
    
    // Validation
    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!age.trim()) {
      setError('Please enter your age');
      return;
    }
    if (!gender.trim()) {
      setError('Please select your gender');
      return;
    }

    setLoading(true);
    try {
      if (!user?.id) {
        throw new Error('User not found');
      }

      // Create profile in Supabase
      const profileData = {
        user_id: user.id,
        full_name: fullName,
        role: role,
        age: parseInt(age),
        gender: gender,
        blood_group: bloodGroup || null,
        allergies: allergies ? allergies.split(',').map(a => a.trim()) : [],
        emergency_contact: emergencyContact || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await profileService.createProfile(profileData);
      
      // Navigate to dashboard after profile setup
      router.replace('/dashboard/index');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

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
            title="Complete Your Profile"
            subtitle="Tell us about yourself"
            showBackButton={true}
            onBackPress={handleBack}
          />

          <View style={styles.form}>
            <PrimaryInput
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              autoCapitalize="words"
              icon="account"
            />

            <PrimaryInput
              label="Age"
              value={age}
              onChangeText={setAge}
              placeholder="Enter your age"
              keyboardType="numeric"
              icon="calendar"
            />

            <PrimaryInput
              label="Gender"
              value={gender}
              onChangeText={setGender}
              placeholder="Enter your gender"
              autoCapitalize="words"
              icon="gender-male-female"
            />

            <PrimaryInput
              label="Blood Group"
              value={bloodGroup}
              onChangeText={setBloodGroup}
              placeholder="Select blood group (optional)"
              icon="water-drop"
            />

            <PrimaryInput
              label="Allergies"
              value={allergies}
              onChangeText={setAllergies}
              placeholder="Enter allergies separated by commas (optional)"
              multiline
              numberOfLines={3}
              icon="alert-circle"
            />

            <PrimaryInput
              label="Emergency Contact"
              value={emergencyContact}
              onChangeText={setEmergencyContact}
              placeholder="Emergency contact number (optional)"
              keyboardType="phone-pad"
              icon="phone"
            />

            <ErrorMessage message={error} />

            <PrimaryButton
              title="Save Profile"
              onPress={handleSaveProfile}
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
});
