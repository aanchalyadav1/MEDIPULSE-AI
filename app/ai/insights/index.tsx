/**
 * AI Insights Dashboard Screen
 * Screen for displaying AI-generated insights and adherence patterns
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, useTheme, Appbar, FAB, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { AIInsightCard } from '../../../components';
import { useAIInsightsStore } from '../../../store';

export default function AIInsightsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { insights, loading, getInsights, analyzeAdherence } = useAIInsightsStore();
  const [refreshing, setRefreshing] = useState(false);
  const [userId] = useState('user-id-placeholder');

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    try {
      await getInsights(userId);
    } catch (error) {
      console.error('Failed to load insights:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadInsights();
    } catch (error) {
      console.error('Failed to refresh insights:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleAnalyzeAdherence = async () => {
    try {
      // Mock adherence data - in real app, this would come from adherence logs
      const mockAdherenceData = [
        { status: 'taken', delayed_minutes: 5, date: new Date().toISOString() },
        { status: 'taken', delayed_minutes: 0, date: new Date(Date.now() - 86400000).toISOString() },
        { status: 'missed', delayed_minutes: 0, date: new Date(Date.now() - 172800000).toISOString() },
      ];
      await analyzeAdherence(userId, mockAdherenceData);
    } catch (error) {
      console.error('Failed to analyze adherence:', error);
    }
  };

  const getInsightsBySeverity = (severity: string) => {
    return insights.filter(i => i.severity === severity);
  };

  const criticalInsights = getInsightsBySeverity('critical');
  const warningInsights = getInsightsBySeverity('warning');
  const infoInsights = getInsightsBySeverity('info');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="AI Insights" subtitle="Medication adherence patterns" />
      </Appbar.Header>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Critical Alerts
          </Text>
          {criticalInsights.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No critical alerts
            </Text>
          ) : (
            criticalInsights.map(insight => (
              <AIInsightCard key={insight.id} insight={insight} />
            ))
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Warnings
          </Text>
          {warningInsights.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No warnings
            </Text>
          ) : (
            warningInsights.map(insight => (
              <AIInsightCard key={insight.id} insight={insight} />
            ))
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Insights & Tips
          </Text>
          {infoInsights.length === 0 ? (
            <Text variant="bodyMedium" style={styles.emptyText}>
              No insights yet
            </Text>
          ) : (
            infoInsights.map(insight => (
              <AIInsightCard key={insight.id} insight={insight} />
            ))
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            About AI Insights
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            MediPulse AI analyzes your medication adherence patterns to provide:
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Risk warnings for missed medications
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Behavioral pattern analysis
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Improvement recognition and motivation
          </Text>
          <Text variant="bodyMedium" style={styles.infoText}>
            • Personalized adherence recommendations
          </Text>
        </View>
      </ScrollView>

      <FAB
        icon="refresh"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={handleAnalyzeAdherence}
        label="Analyze"
      />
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
  divider: {
    marginVertical: 8,
  },
  infoText: {
    paddingVertical: 4,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
