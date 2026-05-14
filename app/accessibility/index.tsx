/**
 * Accessibility Settings Screen
 * Manages accessibility, elderly mode, child care mode, and language settings
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme, Snackbar, Divider } from 'react-native-paper';
import { useAuthStore, useAccessibilityStore } from '../../store';
import { ElderlyModeToggle, ChildCareModeToggle, VaccinationTracker } from '../../components';

export default function AccessibilitySettingsScreen() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const {
    accessibilitySettings,
    languageSettings,
    isElderlyMode,
    isChildCareMode,
    loading,
    error,
    loadAccessibilitySettings,
    loadLanguageSettings,
    updateAccessibilitySettings,
    updateLanguageSettings,
    enableElderlyMode,
    disableElderlyMode,
    enableChildCareMode,
    disableChildCareMode,
    setLanguage,
    setError,
  } = useAccessibilityStore();

  const [vaccinations, setVaccinations] = useState<any[]>([]);

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;
    try {
      await Promise.all([
        loadAccessibilitySettings(user.id),
        loadLanguageSettings(user.id),
      ]);
    } catch (err) {
      console.error('Failed to load accessibility settings:', err);
    }
  };

  const handleElderlyModeToggle = async (enabled: boolean) => {
    if (!user) return;
    try {
      if (enabled) {
        await enableElderlyMode(user.id);
      } else {
        await disableElderlyMode(user.id);
      }
    } catch (err) {
      console.error('Failed to toggle elderly mode:', err);
    }
  };

  const handleChildCareModeToggle = async (enabled: boolean) => {
    if (!user) return;
    try {
      if (enabled) {
        await enableChildCareMode(user.id);
      } else {
        await disableChildCareMode(user.id);
      }
    } catch (err) {
      console.error('Failed to toggle child care mode:', err);
    }
  };

  const handleParentControlToggle = async (enabled: boolean) => {
    if (!accessibilitySettings) return;
    try {
      // Parent control is handled via child care mode settings, not accessibility settings
      // This is a placeholder for future implementation
      console.log('Parent control toggled:', enabled);
    } catch (err) {
      console.error('Failed to toggle parent control:', err);
    }
  };

  const handleLanguageChange = async (language: string) => {
    if (!user) return;
    try {
      await setLanguage(user.id, language as any);
    } catch (err) {
      console.error('Failed to change language:', err);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Accessibility Settings
        </Text>

        <ElderlyModeToggle
          enabled={isElderlyMode}
          onToggle={handleElderlyModeToggle}
        />

        <ChildCareModeToggle
          enabled={isChildCareMode}
          parentControlEnabled={false}
          onToggle={handleChildCareModeToggle}
          onParentControlToggle={handleParentControlToggle}
        />

        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Language Settings
        </Text>

        <View style={styles.languageSection}>
          <Text variant="bodyMedium" style={styles.label}>
            Primary Language
          </Text>
          <Text variant="bodyLarge" style={styles.languageValue}>
            {languageSettings?.primary_language || 'English'}
          </Text>
        </View>

        {isChildCareMode && (
          <>
            <Divider style={styles.divider} />
            <VaccinationTracker
              vaccinations={vaccinations}
              onAddVaccination={() => {}}
              onMarkAdministered={() => {}}
            />
          </>
        )}

        {error && (
          <Snackbar
            visible={!!error}
            onDismiss={() => setError(null)}
            duration={3000}
          >
            {error}
          </Snackbar>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 16,
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  languageSection: {
    paddingVertical: 12,
  },
  label: {
    color: '#666',
    marginBottom: 4,
  },
  languageValue: {
    fontWeight: '500',
  },
});
