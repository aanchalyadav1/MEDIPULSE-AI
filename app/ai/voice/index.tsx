/**
 * Voice Settings Screen
 * Screen for configuring voice settings
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme, Appbar, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { VoiceInteractionCard } from '../../../components';
import { useVoiceStore } from '../../../store';
import { VoiceSettings } from '../../../types';

export default function VoiceSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { settings, initialize, updateSettings, loading, error } = useVoiceStore();
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [userId] = useState('user-id-placeholder');

  useEffect(() => {
    loadVoiceSettings();
  }, []);

  const loadVoiceSettings = async () => {
    try {
      await initialize(userId);
    } catch (error) {
      console.error('Failed to load voice settings:', error);
    }
  };

  const handleSettingsChange = async (newSettings: VoiceSettings) => {
    try {
      await updateSettings(newSettings);
      setSnackbarVisible(true);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Voice Settings" subtitle="Configure voice assistant" />
      </Appbar.Header>

      <ScrollView style={styles.scrollView}>
        {settings ? (
          <VoiceInteractionCard
            settings={settings}
            onSettingsChange={handleSettingsChange}
          />
        ) : (
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading voice settings...
          </Text>
        )}

        <View style={styles.infoSection}>
          <Text variant="titleMedium" style={styles.infoTitle}>
            Voice Features
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Text-to-speech medication reminders
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Voice confirmations for actions
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Multilingual support (English, Hindi)
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Adjustable speech rate and pitch
          </Text>
        </View>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={2000}
      >
        Settings saved successfully
      </Snackbar>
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
    paddingVertical: 32,
    color: '#666',
  },
  infoSection: {
    padding: 16,
    marginTop: 8,
  },
  infoTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  infoText: {
    paddingVertical: 4,
    color: '#666',
  },
});
