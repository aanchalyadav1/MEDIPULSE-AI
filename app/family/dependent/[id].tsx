/**
 * Dependent Profile Details Screen
 * Displays dependent profile details and medication adherence
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme, Button, Divider } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useFamilyStore } from '../../../store';
import { familyService } from '../../../services/familyService';
import { DependentCard } from '../../../components';
import { ScreenHeader } from '../../../components';

export default function DependentDetailsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { dependents } = useFamilyStore();
  
  const [dependent, setDependent] = useState<any>(null);

  useEffect(() => {
    loadDependentData();
  }, [id, dependents]);

  const loadDependentData = async () => {
    if (!id) return;

    try {
      // First check if dependent is in store
      const found = dependents.find(d => d.id === id);
      if (found) {
        setDependent(found);
      } else {
        // If not in store, fetch from service
        const profile = await familyService.getDependentProfileById(id);
        setDependent(profile);
      }
    } catch (error) {
      console.error('Failed to load dependent data:', error);
    }
  };

  if (!dependent) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ScreenHeader title="Loading..." />
        <Text style={styles.loadingText}>Loading dependent profile...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={dependent.dependent_name} subtitle={dependent.relationship} />

      <ScrollView style={styles.scrollView}>
        <DependentCard dependent={dependent} showActions={false} />

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Profile Information
          </Text>
          
          <View style={styles.infoRow}>
            <Text variant="bodyMedium" style={styles.infoLabel}>
              Profile Type:
            </Text>
            <Text variant="bodyMedium" style={styles.infoValue}>
              {dependent.profile_type}
            </Text>
          </View>

          {dependent.date_of_birth && (
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.infoLabel}>
                Date of Birth:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {dependent.date_of_birth}
              </Text>
            </View>
          )}

          {dependent.phone && (
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.infoLabel}>
                Phone:
              </Text>
              <Text variant="bodyMedium" style={styles.infoValue}>
                {dependent.phone}
              </Text>
            </View>
          )}

          {dependent.medical_notes && (
            <View style={styles.infoSection}>
              <Text variant="titleMedium" style={styles.subsectionTitle}>
                Medical Notes
              </Text>
              <Text variant="bodyMedium" style={styles.notes}>
                {dependent.medical_notes}
              </Text>
            </View>
          )}

          {dependent.special_needs && dependent.special_needs.length > 0 && (
            <View style={styles.infoSection}>
              <Text variant="titleMedium" style={styles.subsectionTitle}>
                Special Needs
              </Text>
              <View style={styles.specialNeeds}>
                {dependent.special_needs.map((need: string, index: number) => (
                  <Text key={index} variant="bodyMedium" style={styles.specialNeed}>
                    • {need}
                  </Text>
                ))}
              </View>
            </View>
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Medication Adherence
          </Text>
          <Text variant="bodyMedium" style={styles.placeholderText}>
            Medication tracking coming soon
          </Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Permissions
          </Text>
          <Text variant="bodyMedium" style={styles.placeholderText}>
            Permission management coming soon
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            mode="outlined"
            onPress={() => router.push(`/family/dependent/${id}/edit`)}
            style={styles.actionButton}
          >
            Edit Profile
          </Button>
          <Button
            mode="contained"
            onPress={() => router.push(`/family/dependent/${id}/permissions`)}
            style={styles.actionButton}
          >
            Manage Permissions
          </Button>
        </View>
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
  },
  loadingText: {
    textAlign: 'center',
    padding: 20,
  },
  divider: {
    marginVertical: 16,
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  subsectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    color: '#666',
  },
  infoValue: {
    fontWeight: '500',
  },
  infoSection: {
    marginTop: 16,
  },
  notes: {
    color: '#666',
    fontStyle: 'italic',
  },
  specialNeeds: {
    marginTop: 8,
  },
  specialNeed: {
    marginBottom: 4,
  },
  placeholderText: {
    color: '#999',
    fontStyle: 'italic',
  },
  actions: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  actionButton: {
    marginBottom: 12,
  },
});
