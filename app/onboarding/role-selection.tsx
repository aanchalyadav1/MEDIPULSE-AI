/**
 * Role Selection Screen - Onboarding step 1
 * Allows users to select their role in the healthcare ecosystem
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider, Card, MD3LightTheme } from 'react-native-paper';
import { LightTheme, Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { ScreenHeader, PrimaryButton } from '../../components';

type UserRole = 'patient' | 'family_member' | 'caregiver' | 'doctor' | 'organization_admin';

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: string;
}

const ROLES: RoleOption[] = [
  {
    id: 'patient',
    title: 'Patient',
    description: 'Manage your personal health and medications',
    icon: '👤',
  },
  {
    id: 'family_member',
    title: 'Family Member',
    description: 'Help manage health for your loved ones',
    icon: '👨‍👩‍👧‍👦',
  },
  {
    id: 'caregiver',
    title: 'Caregiver',
    description: 'Provide care and support for patients',
    icon: '🤝',
  },
  {
    id: 'doctor',
    title: 'Doctor',
    description: 'Monitor and manage patient care',
    icon: '👨‍⚕️',
  },
  {
    id: 'organization_admin',
    title: 'Organization Admin',
    description: 'Manage healthcare organization',
    icon: '🏥',
  },
];

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleContinue = () => {
    if (!selectedRole) return;
    
    // Store selected role (you can use Zustand or navigation params)
    router.push({
      pathname: '/onboarding/profile-setup',
      params: { role: selectedRole },
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <PaperProvider theme={LightTheme}>
      <View style={styles.container}>
        <ScreenHeader
          title="Select Your Role"
          subtitle="Choose how you'll use MediPulse AI"
          showBackButton={true}
          onBackPress={handleBack}
        />

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.instructionText}>
            Select the role that best describes your relationship with healthcare
          </Text>

          <View style={styles.rolesGrid}>
            {ROLES.map((role) => (
              <TouchableOpacity
                key={role.id}
                onPress={() => setSelectedRole(role.id)}
                activeOpacity={0.7}
              >
                <Card
                  style={[
                    styles.roleCard,
                    selectedRole === role.id && styles.selectedRoleCard,
                  ]}
                >
                  <Card.Content style={styles.roleCardContent}>
                    <Text style={styles.roleIcon}>{role.icon}</Text>
                    <Text style={styles.roleTitle}>{role.title}</Text>
                    <Text style={styles.roleDescription}>{role.description}</Text>
                    {selectedRole === role.id && (
                      <View style={styles.checkmarkContainer}>
                        <Text style={styles.checkmark}>✓</Text>
                      </View>
                    )}
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Continue"
            onPress={handleContinue}
            disabled={!selectedRole}
          />
        </View>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  instructionText: {
    fontSize: Typography.body1,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  rolesGrid: {
    gap: Spacing.md,
  },
  roleCard: {
    borderRadius: BorderRadius.lg,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedRoleCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  roleCardContent: {
    padding: Spacing.lg,
    position: 'relative',
  },
  roleIcon: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  roleTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  roleDescription: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
  },
});
