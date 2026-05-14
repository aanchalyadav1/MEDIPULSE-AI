/**
 * Organization Patient Card Component
 * Displays patient information for organization dashboard
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton, Chip, Button } from 'react-native-paper';
import { OrganizationPatient } from '../types';
import { organizationManagementService } from '../services/organizationManagementService';

interface OrganizationPatientCardProps {
  patient: OrganizationPatient;
  onAssignCaregiver?: () => void;
  onViewDetails?: () => void;
}

export function OrganizationPatientCard({ patient, onAssignCaregiver, onViewDetails }: OrganizationPatientCardProps) {
  const theme = useTheme();
  const statusColor = organizationManagementService.getPatientStatusColor(patient.status);

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text variant="titleMedium" style={styles.name}>
              {patient.patient_name}
            </Text>
            <Chip
              mode="flat"
              compact
              style={[styles.statusChip, { backgroundColor: statusColor + '20' }]}
              textStyle={{ color: statusColor }}
            >
              {patient.status}
            </Chip>
          </View>
          <IconButton icon="chevron-right" size={20} onPress={onViewDetails} />
        </View>

        <View style={styles.infoRow}>
          <Text variant="bodySmall" style={styles.label}>
            Admitted:
          </Text>
          <Text variant="bodyMedium" style={styles.value}>
            {new Date(patient.admission_date).toLocaleDateString()}
          </Text>
        </View>

        {patient.assigned_caregiver_name && (
          <View style={styles.infoRow}>
            <Text variant="bodySmall" style={styles.label}>
              Caregiver:
            </Text>
            <Text variant="bodyMedium" style={styles.value}>
              {patient.assigned_caregiver_name}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          {!patient.assigned_caregiver_id && onAssignCaregiver && (
            <Button
              icon="account-plus"
              mode="contained"
              onPress={onAssignCaregiver}
              style={styles.assignButton}
            >
              Assign Caregiver
            </Button>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 8,
    flex: 1,
    minWidth: 280,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  name: {
    fontWeight: '600',
    marginRight: 8,
  },
  statusChip: {
    height: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    color: '#666',
  },
  value: {
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  assignButton: {
    marginLeft: 8,
  },
});
