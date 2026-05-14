/**
 * SOS Emergency Screen
 * Emergency SOS activation and management
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, useTheme, Button, TextInput, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSOSStore } from '../../store';
import { SOSButton } from '../../components';
import { ScreenHeader } from '../../components';

export default function SOSScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { activeSOSEvents, createSOSEvent, triggerSOS } = useSOSStore();
  
  const [emergencyType, setEmergencyType] = useState<'medical' | 'fall' | 'other'>('medical');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [notes, setNotes] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);

  const handleSOSTrigger = async () => {
    setIsTriggering(true);
    try {
      // TODO: Get actual user ID from auth
      const userId = 'user-id-placeholder';
      
      await triggerSOS(userId, {
        emergency_type: emergencyType,
        severity,
        notes,
      });

      Alert.alert(
        'SOS Triggered',
        'Emergency alert has been sent to your emergency contacts.',
        [
          { text: 'OK', onPress: () => router.back() }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to trigger SOS. Please try again.');
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Emergency SOS" subtitle="Trigger emergency alerts" />

      <ScrollView style={styles.scrollView}>
        {/* Active SOS Alerts */}
        {activeSOSEvents.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Active Alerts
            </Text>
            {activeSOSEvents.map((event) => (
              <View key={event.id} style={styles.alertCard}>
                <Text variant="titleMedium" style={styles.alertType}>
                  {event.emergency_type.toUpperCase()}
                </Text>
                <Text variant="bodyMedium" style={styles.alertSeverity}>
                  Severity: {event.severity}
                </Text>
                <Text variant="bodySmall" style={styles.alertStatus}>
                  Status: {event.status}
                </Text>
                <Button
                  mode="contained"
                  onPress={() => router.push(`/sos/${event.id}`)}
                  style={styles.viewButton}
                >
                  View Details
                </Button>
              </View>
            ))}
          </View>
        )}

        {/* SOS Trigger Section */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Trigger Emergency SOS
          </Text>
          <Text variant="bodyMedium" style={styles.warningText}>
            Long press the SOS button to trigger an emergency alert
          </Text>

          <View style={styles.sosButtonContainer}>
            <SOSButton
              size={120}
              onLongPress={handleSOSTrigger}
              disabled={isTriggering || activeSOSEvents.length > 0}
            />
          </View>

          {isTriggering && (
            <Text variant="bodyMedium" style={styles.triggeringText}>
              Triggering SOS...
            </Text>
          )}

          {activeSOSEvents.length > 0 && (
            <Text variant="bodyMedium" style={styles.activeAlertText}>
              You have an active emergency alert
            </Text>
          )}
        </View>

        {/* Emergency Type Selection */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.subsectionTitle}>
            Emergency Type
          </Text>
          <SegmentedButtons
            value={emergencyType}
            onValueChange={(value: any) => setEmergencyType(value)}
            buttons={[
              { value: 'medical', label: 'Medical' },
              { value: 'fall', label: 'Fall' },
              { value: 'other', label: 'Other' },
            ]}
            style={styles.segmentedButtons}
          />
        </View>

        {/* Severity Selection */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.subsectionTitle}>
            Severity Level
          </Text>
          <SegmentedButtons
            value={severity}
            onValueChange={(value: any) => setSeverity(value)}
            buttons={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'critical', label: 'Critical' },
            ]}
            style={styles.segmentedButtons}
          />
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.subsectionTitle}>
            Additional Notes (Optional)
          </Text>
          <TextInput
            mode="outlined"
            placeholder="Describe the emergency situation..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={styles.notesInput}
          />
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleMedium" style={styles.subsectionTitle}>
              Emergency Contacts
            </Text>
            <Button
              mode="text"
              onPress={() => router.push('/emergency/contacts')}
            >
              Manage
            </Button>
          </View>
          <Text variant="bodyMedium" style={styles.contactsHint}>
            Configure emergency contacts to receive SOS alerts
          </Text>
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
  section: {
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  subsectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  alertCard: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  alertType: {
    fontWeight: 'bold',
    color: '#c62828',
  },
  alertSeverity: {
    marginTop: 4,
  },
  alertStatus: {
    marginTop: 4,
    color: '#666',
  },
  viewButton: {
    marginTop: 8,
  },
  warningText: {
    color: '#f44336',
    textAlign: 'center',
    marginBottom: 16,
  },
  sosButtonContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  triggeringText: {
    textAlign: 'center',
    marginTop: 16,
    color: '#f44336',
    fontWeight: '600',
  },
  activeAlertText: {
    textAlign: 'center',
    marginTop: 16,
    color: '#ff9800',
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  notesInput: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contactsHint: {
    color: '#666',
  },
});
