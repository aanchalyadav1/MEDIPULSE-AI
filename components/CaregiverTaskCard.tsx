/**
 * CaregiverTaskCard Component
 * Displays a caregiver task with status and actions
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import { CaregiverTask } from '../types';

interface CaregiverTaskCardProps {
  task: CaregiverTask;
  onPress?: () => void;
  onComplete?: () => void;
  onStart?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}

export const CaregiverTaskCard: React.FC<CaregiverTaskCardProps> = ({
  task,
  onPress,
  onComplete,
  onStart,
  onEdit,
  showActions = true,
}) => {
  const theme = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#4caf50';
      case 'in_progress':
        return '#2196f3';
      case 'missed':
        return '#f44336';
      default:
        return '#ff9800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'missed':
        return 'Missed';
      default:
        return 'Pending';
    }
  };

  const getTaskTypeIcon = (type: string) => {
    switch (type) {
      case 'medication_administration':
        return 'pill';
      case 'vital_check':
        return 'heart-pulse';
      case 'meal_assistance':
        return 'food';
      case 'mobility':
        return 'wheelchair';
      case 'hygiene':
        return 'water';
      default:
        return 'clipboard-list';
    }
  };

  const formatTime = (time: string) => {
    const date = new Date(time);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (time: string) => {
    const date = new Date(time);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <IconButton
              icon={getTaskTypeIcon(task.task_type)}
              size={24}
              iconColor={theme.colors.primary}
            />
          </View>
          <View style={styles.headerInfo}>
            <Text variant="titleMedium" style={styles.title}>
              {task.title}
            </Text>
            <View style={styles.metaRow}>
              <Text variant="bodySmall" style={styles.time}>
                {formatDate(task.scheduled_time)} at {formatTime(task.scheduled_time)}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(task.status) + '20' },
                ]}
              >
                <Text
                  variant="labelSmall"
                  style={[styles.statusText, { color: getStatusColor(task.status) }]}
                >
                  {getStatusLabel(task.status)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {task.description && (
          <Text variant="bodySmall" style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        )}

        {task.completed_time && (
          <Text variant="labelSmall" style={styles.completedTime}>
            Completed at {formatTime(task.completed_time)}
          </Text>
        )}

        {task.notes && (
          <Text variant="bodySmall" style={styles.notes}>
            Note: {task.notes}
          </Text>
        )}
      </Card.Content>

      {showActions && (
        <Card.Actions style={styles.actions}>
          {task.status === 'pending' && onStart && (
            <IconButton
              icon="play-circle"
              size={20}
              onPress={onStart}
              iconColor={theme.colors.primary}
            />
          )}
          {task.status === 'in_progress' && onComplete && (
            <IconButton
              icon="check-circle"
              size={20}
              onPress={onComplete}
              iconColor="#4caf50"
            />
          )}
          {onEdit && (
            <IconButton icon="pencil" size={20} onPress={onEdit} />
          )}
        </Card.Actions>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  content: {
    paddingVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    color: '#666',
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontWeight: '600',
  },
  description: {
    color: '#666',
    marginTop: 8,
  },
  completedTime: {
    color: '#4caf50',
    marginTop: 4,
  },
  notes: {
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
  },
  actions: {
    justifyContent: 'flex-end',
  },
});
