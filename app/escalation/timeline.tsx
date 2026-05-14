/**
 * Escalation Timeline Screen
 * Displays escalation events and their timeline
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, FlatList } from 'react-native';
import { Text, useTheme, Card, Chip, Button } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEscalationStore } from '../../store';
import { ScreenHeader } from '../../components';

export default function EscalationTimelineScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { dependentId } = useLocalSearchParams<{ dependentId?: string }>();
  
  const { events, fetchEvents } = useEscalationStore();
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  useEffect(() => {
    if (dependentId) {
      fetchEvents(dependentId);
    }
  }, [dependentId, fetchEvents]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'reminder':
        return '#ff9800';
      case 'family_alert':
        return '#2196f3';
      case 'caregiver_alert':
        return '#9c27b0';
      case 'organization_alert':
        return '#f44336';
      case 'emergency':
        return '#d32f2f';
      default:
        return '#666';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'reminder':
        return 'Reminder';
      case 'family_alert':
        return 'Family Alert';
      case 'caregiver_alert':
        return 'Caregiver Alert';
      case 'organization_alert':
        return 'Organization Alert';
      case 'emergency':
        return 'Emergency';
      default:
        return level;
    }
  };

  const filteredEvents = selectedLevel === 'all' 
    ? events 
    : events.filter(e => e.escalation_level === selectedLevel);

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (date: string) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderEvent = ({ item }: { item: any }) => (
    <Card style={styles.eventCard}>
      <Card.Content>
        <View style={styles.eventHeader}>
          <Chip
            textStyle={{ fontWeight: '600' }}
            style={{ backgroundColor: getLevelColor(item.escalation_level) + '20' }}
          >
            {getLevelLabel(item.escalation_level)}
          </Chip>
          <Text variant="labelSmall" style={styles.eventDate}>
            {formatDate(item.created_at)}
          </Text>
        </View>
        
        <Text variant="titleMedium" style={styles.eventTitle}>
          {item.reason}
        </Text>
        
        <Text variant="bodySmall" style={styles.eventTime}>
          {formatTime(item.created_at)}
        </Text>

        {item.acknowledged_at && (
          <Text variant="bodySmall" style={styles.acknowledgedText}>
            Acknowledged by {item.acknowledged_by} at {formatTime(item.acknowledged_at)}
          </Text>
        )}

        {item.resolved && (
          <Text variant="bodySmall" style={styles.resolvedText}>
            Resolved at {item.resolved_at ? formatTime(item.resolved_at) : 'N/A'}
          </Text>
        )}

        {item.notified_users && item.notified_users.length > 0 && (
          <View style={styles.notifiedSection}>
            <Text variant="labelSmall" style={styles.notifiedLabel}>
              Notified: {item.notified_users.length} users
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader 
        title="Escalation Timeline" 
        subtitle={dependentId ? "Dependent escalation history" : "All escalation events"} 
      />

      <ScrollView style={styles.scrollView}>
        {/* Filter Chips */}
        <View style={styles.filterContainer}>
          <Chip
            selected={selectedLevel === 'all'}
            onPress={() => setSelectedLevel('all')}
            style={styles.filterChip}
          >
            All
          </Chip>
          <Chip
            selected={selectedLevel === 'reminder'}
            onPress={() => setSelectedLevel('reminder')}
            style={styles.filterChip}
          >
            Reminders
          </Chip>
          <Chip
            selected={selectedLevel === 'family_alert'}
            onPress={() => setSelectedLevel('family_alert')}
            style={styles.filterChip}
          >
            Family Alerts
          </Chip>
          <Chip
            selected={selectedLevel === 'caregiver_alert'}
            onPress={() => setSelectedLevel('caregiver_alert')}
            style={styles.filterChip}
          >
            Caregiver Alerts
          </Chip>
          <Chip
            selected={selectedLevel === 'emergency'}
            onPress={() => setSelectedLevel('emergency')}
            style={styles.filterChip}
          >
            Emergencies
          </Chip>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text variant="headlineSmall" style={styles.statNumber}>
              {events.length}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Total Events
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineSmall" style={styles.statNumber}>
              {events.filter(e => !e.resolved).length}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Active
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text variant="headlineSmall" style={styles.statNumber}>
              {events.filter(e => e.resolved).length}
            </Text>
            <Text variant="bodySmall" style={styles.statLabel}>
              Resolved
            </Text>
          </View>
        </View>

        {/* Events List */}
        {filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              No escalation events found
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredEvents}
            renderItem={renderEvent}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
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
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    marginBottom: 8,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    minWidth: 80,
  },
  statNumber: {
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#666',
    marginTop: 4,
  },
  eventCard: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventDate: {
    color: '#666',
  },
  eventTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  eventTime: {
    color: '#666',
    marginBottom: 8,
  },
  acknowledgedText: {
    color: '#2196f3',
    marginTop: 4,
  },
  resolvedText: {
    color: '#4caf50',
    marginTop: 4,
  },
  notifiedSection: {
    marginTop: 8,
  },
  notifiedLabel: {
    color: '#666',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
  },
});
