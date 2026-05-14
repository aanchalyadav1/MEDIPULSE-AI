/**
 * Organization Analytics Card Component
 * Displays organization-wide analytics
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { OrganizationAnalytics as OrgAnalytics } from '../types';

interface OrganizationAnalyticsCardProps {
  analytics: OrgAnalytics;
}

export function OrganizationAnalyticsCard({ analytics }: OrganizationAnalyticsCardProps) {
  const theme = useTheme();

  const getAdherenceColor = (percentage: number) => {
    if (percentage >= 80) return '#4caf50';
    if (percentage >= 60) return '#ff9800';
    return '#f44336';
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.title}>
          Organization Overview
        </Text>

        <View style={styles.percentageContainer}>
          <Text
            variant="displaySmall"
            style={[styles.percentage, { color: getAdherenceColor(analytics.overall_adherence_percentage) }]}
          >
            {Math.round(analytics.overall_adherence_percentage)}%
          </Text>
          <Text variant="bodyMedium" style={styles.percentageLabel}>
            Overall Adherence
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text variant="titleLarge" style={styles.statValue}>
              {analytics.total_patients}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Patients
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text variant="titleLarge" style={[styles.statValue, { color: '#4caf50' }]}>
              {analytics.active_patients}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Active
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text variant="titleLarge" style={styles.statValue}>
              {analytics.caregiver_assignments}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Caregivers
            </Text>
          </View>
        </View>

        <View style={styles.riskSection}>
          <Text variant="titleSmall" style={styles.riskTitle}>
            Risk Distribution
          </Text>
          <View style={styles.riskRow}>
            <View style={styles.riskItem}>
              <View style={[styles.riskDot, { backgroundColor: '#f44336' }]} />
              <Text variant="bodySmall" style={styles.riskLabel}>
                High: {analytics.high_risk_patients}
              </Text>
            </View>
            <View style={styles.riskItem}>
              <View style={[styles.riskDot, { backgroundColor: '#ff9800' }]} />
              <Text variant="bodySmall" style={styles.riskLabel}>
                Medium: {analytics.medium_risk_patients}
              </Text>
            </View>
            <View style={styles.riskItem}>
              <View style={[styles.riskDot, { backgroundColor: '#4caf50' }]} />
              <Text variant="bodySmall" style={styles.riskLabel}>
                Low: {analytics.low_risk_patients}
              </Text>
            </View>
          </View>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 16,
  },
  percentageContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  percentage: {
    fontWeight: '700',
  },
  percentageLabel: {
    color: '#666',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '600',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
  },
  riskSection: {
    paddingTop: 16,
  },
  riskTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  riskRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  riskItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  riskLabel: {
    color: '#666',
  },
});
