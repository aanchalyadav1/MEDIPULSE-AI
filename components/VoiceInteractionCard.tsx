/**
 * Voice Interaction Card Component
 * Displays voice settings and quick voice actions
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme, IconButton, Switch, SegmentedButtons } from 'react-native-paper';
import { VoiceSettings, Language, VoiceGender } from '../types';
import { useVoiceStore } from '../store';

interface VoiceInteractionCardProps {
  settings: VoiceSettings;
  onSettingsChange?: (settings: VoiceSettings) => void;
}

export function VoiceInteractionCard({ settings, onSettingsChange }: VoiceInteractionCardProps) {
  const theme = useTheme();
  const { speak, stop, isSpeaking } = useVoiceStore();

  const handleSpeak = () => {
    speak('Voice settings are enabled. This is a test message.');
  };

  const handleStop = () => {
    stop();
  };

  const updateSetting = (key: keyof VoiceSettings, value: any) => {
    const updatedSettings = { ...settings, [key]: value };
    if (onSettingsChange) {
      onSettingsChange(updatedSettings);
    }
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            Voice Settings
          </Text>
          <IconButton icon="volume-high" size={24} />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text variant="bodyMedium">Enable Voice</Text>
            <Text variant="bodySmall" style={styles.settingSubtext}>
              Enable voice reminders and confirmations
            </Text>
          </View>
          <Switch
            value={settings.enabled}
            onValueChange={(value) => updateSetting('enabled', value)}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text variant="bodyMedium">Voice Confirmations</Text>
            <Text variant="bodySmall" style={styles.settingSubtext}>
              Speak confirmations for actions
            </Text>
          </View>
          <Switch
            value={settings.voice_confirmations}
            onValueChange={(value) => updateSetting('voice_confirmations', value)}
            disabled={!settings.enabled}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text variant="bodyMedium">Text-to-Speech Reminders</Text>
            <Text variant="bodySmall" style={styles.settingSubtext}>
              Speak medication reminders
            </Text>
          </View>
          <Switch
            value={settings.text_to_speech_reminders}
            onValueChange={(value) => updateSetting('text_to_speech_reminders', value)}
            disabled={!settings.enabled}
          />
        </View>

        <Text variant="titleSmall" style={styles.sectionTitle}>
          Language
        </Text>
        <SegmentedButtons
          value={settings.language}
          onValueChange={(value) => updateSetting('language', value)}
          buttons={[
            { value: 'english', label: 'English' },
            { value: 'hindi', label: 'Hindi' },
          ]}
          style={styles.segmentedButtons}
          disabled={!settings.enabled}
        />

        <Text variant="titleSmall" style={styles.sectionTitle}>
          Voice Gender
        </Text>
        <SegmentedButtons
          value={settings.voice_gender}
          onValueChange={(value) => updateSetting('voice_gender', value)}
          buttons={[
            { value: 'female', label: 'Female' },
            { value: 'male', label: 'Male' },
          ]}
          style={styles.segmentedButtons}
          disabled={!settings.enabled}
        />

        <View style={styles.testRow}>
          <IconButton
            icon="play"
            mode="contained"
            onPress={handleSpeak}
            disabled={!settings.enabled || isSpeaking}
          >
            Test Voice
          </IconButton>
          {isSpeaking && (
            <IconButton
              icon="stop"
              mode="contained"
              onPress={handleStop}
              style={styles.stopButton}
            >
              Stop
            </IconButton>
          )}
        </View>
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
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
  },
  settingSubtext: {
    color: '#666',
    marginTop: 2,
  },
  sectionTitle: {
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  testRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  stopButton: {
    backgroundColor: '#d32f2f',
  },
});
