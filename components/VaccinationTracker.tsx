/**
 * Vaccination Tracker Component
 * Displays vaccination records for child care mode
 */

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, useTheme, IconButton, Chip } from 'react-native-paper';
import { VaccinationRecord } from '../types';

interface VaccinationTrackerProps {
  vaccinations: VaccinationRecord[];
  onAddVaccination?: () => void;
  onMarkAdministered?: (recordId: string) => void;
}

export function VaccinationTracker({ vaccinations, onAddVaccination, onMarkAdministered }: VaccinationTrackerProps) {
  const theme = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'administered':
        return '#4caf50';
      case 'scheduled':
        return '#2196f3';
      case 'missed':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  const upcomingVaccinations = vaccinations.filter(v => v.status === 'scheduled');
  const administeredVaccinations = vaccinations.filter(v => v.status === 'administered');

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            Vaccination Tracker
          </Text>
          <IconButton icon="plus" size={20} onPress={onAddVaccination} />
        </View>

        {upcomingVaccinations.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Upcoming
            </Text>
            {upcomingVaccinations.map((vaccination) => (
              <View key={vaccination.id} style={styles.record}>
                <View style={styles.recordInfo}>
                  <Text variant="bodyMedium" style={styles.vaccineName}>
                    {vaccination.vaccine_name}
                  </Text>
                  <Text variant="bodySmall" style={styles.vaccineDate}>
                    {new Date(vaccination.scheduled_date).toLocaleDateString()}
                  </Text>
                </View>
                <Chip
                  mode="flat"
                  compact
                  style={[styles.statusChip, { backgroundColor: getStatusColor(vaccination.status) + '20' }]}
                  textStyle={{ color: getStatusColor(vaccination.status) }}
                >
                  {vaccination.status}
                </Chip>
              </View>
            ))}
          </View>
        )}

        {administeredVaccinations.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Administered
            </Text>
            <ScrollView style={styles.administeredList}>
              {administeredVaccinations.map((vaccination) => (
                <View key={vaccination.id} style={styles.record}>
                  <View style={styles.recordInfo}>
                    <Text variant="bodyMedium" style={styles.vaccineName}>
                      {vaccination.vaccine_name}
                    </Text>
                    <Text variant="bodySmall" style={styles.vaccineDate}>
                      {vaccination.administered_date
                        ? new Date(vaccination.administered_date).toLocaleDateString()
                        : 'N/A'}
                    </Text>
                  </View>
                  <Chip
                    mode="flat"
                    compact
                    style={[styles.statusChip, { backgroundColor: getStatusColor(vaccination.status) + '20' }]}
                    textStyle={{ color: getStatusColor(vaccination.status) }}
                  >
                    {vaccination.status}
                  </Chip>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {vaccinations.length === 0 && (
          <View style={styles.emptyState}>
            <Text variant="bodyMedium" style={styles.emptyText}>
              No vaccinations recorded
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  record: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recordInfo: {
    flex: 1,
  },
  vaccineName: {
    fontWeight: '500',
  },
  vaccineDate: {
    color: '#666',
    marginTop: 2,
  },
  statusChip: {
    height: 24,
  },
  administeredList: {
    maxHeight: 200,
  },
  emptyState: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
  },
});
