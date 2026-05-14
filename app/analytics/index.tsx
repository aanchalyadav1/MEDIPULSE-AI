/**
 * Analytics Dashboard Screen
 * Displays adherence analytics, trends, and health risk indicators
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Text, useTheme, Snackbar } from 'react-native-paper';
import { useAuthStore, useAnalyticsStore } from '../../store';
import { AdherenceSummaryCard, WeeklyTrendChart, RiskIndicatorWidget } from '../../components';

export default function AnalyticsDashboardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user } = useAuthStore();
  const {
    adherenceSummary,
    weeklyTrends,
    healthRisk,
    loading,
    error,
    loadAdherenceSummary,
    loadWeeklyTrends,
    loadHealthRisk,
    setError,
  } = useAnalyticsStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [user]);

  const loadAnalyticsData = async () => {
    if (!user) return;
    try {
      await Promise.all([
        loadAdherenceSummary(user.id),
        loadWeeklyTrends(user.id),
        loadHealthRisk(user.id),
      ]);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Analytics Dashboard
        </Text>

        {adherenceSummary && <AdherenceSummaryCard summary={adherenceSummary} />}

        {weeklyTrends.length > 0 && <WeeklyTrendChart trends={weeklyTrends} />}

        {healthRisk && <RiskIndicatorWidget risk={healthRisk} />}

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
});
