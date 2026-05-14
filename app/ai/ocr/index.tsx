/**
 * OCR Prescription Screen
 * Screen for uploading and processing prescription images
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, useTheme, FAB, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { OCRUploadCard } from '../../../components';
import { useOCRStore } from '../../../store';
import { ScreenHeader } from '../../../components';

export default function OCRPrescriptionScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { ocrRecords, processing, getOCRHistory, currentOCR } = useOCRStore();
  const [userId] = useState('user-id-placeholder');

  useEffect(() => {
    loadOCRHistory();
  }, []);

  const loadOCRHistory = async () => {
    try {
      await getOCRHistory(userId);
    } catch (error) {
      console.error('Failed to load OCR history:', error);
    }
  };

  const handleOCRComplete = (result: any) => {
    console.log('OCR completed:', result);
    // Navigate to medication creation screen with detected medicines
    if (currentOCR && currentOCR.detected_medicines.length > 0) {
      router.push({
        pathname: '/medications/add',
        params: {
          detectedMedicines: JSON.stringify(currentOCR.detected_medicines),
        },
      });
    }
  };

  const renderOCRRecord = ({ item }: { item: any }) => (
    <View style={[styles.recordCard, { backgroundColor: theme.colors.surface }]}>
      <Text variant="titleMedium" style={styles.recordTitle}>
        Prescription Scan
      </Text>
      <Text variant="bodySmall" style={styles.recordDate}>
        {new Date(item.created_at).toLocaleDateString()}
      </Text>
      <Text variant="bodySmall" style={styles.recordStatus}>
        Status: {item.status}
      </Text>
      {item.detected_medicines.length > 0 && (
        <Text variant="bodySmall" style={styles.recordCount}>
          {item.detected_medicines.length} medicines detected
        </Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title="Prescription Scanner" subtitle="Scan prescriptions to add medications" />

      <ScrollView style={styles.scrollView}>
        <OCRUploadCard userId={userId} onOCRComplete={handleOCRComplete} />

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Recent Scans
          </Text>
          {ocrRecords.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No prescription scans yet
            </Text>
          ) : (
            <FlatList
              data={ocrRecords}
              renderItem={renderOCRRecord}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            How It Works
          </Text>
          <Text variant="bodyMedium" style={styles.instruction}>
            1. Take a photo or upload a prescription image
          </Text>
          <Text variant="bodyMedium" style={styles.instruction}>
            2. AI will scan and detect medicines
          </Text>
          <Text variant="bodyMedium" style={styles.instruction}>
            3. Review detected medicines and add to your list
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
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    paddingVertical: 16,
  },
  recordCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  recordTitle: {
    fontWeight: '600',
  },
  recordDate: {
    color: '#666',
    marginTop: 4,
  },
  recordStatus: {
    color: '#666',
    marginTop: 2,
  },
  recordCount: {
    color: theme => theme.colors.primary,
    marginTop: 4,
    fontWeight: '500',
  },
  instruction: {
    paddingVertical: 4,
    color: '#666',
  },
});
