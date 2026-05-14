/**
 * DependentCard Component
 * Displays a dependent profile card with key information and actions
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text, Avatar, IconButton, useTheme } from 'react-native-paper';
import { DependentProfile } from '../types';

interface DependentCardProps {
  dependent: DependentProfile;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

export const DependentCard: React.FC<DependentCardProps> = ({
  dependent,
  onPress,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  const theme = useTheme();

  const getProfileTypeColor = (type: string) => {
    switch (type) {
      case 'elderly':
        return theme.colors.primary;
      case 'child':
        return theme.colors.tertiary;
      case 'caregiver_managed':
        return theme.colors.secondary;
      default:
        return theme.colors.primary;
    }
  };

  const getProfileTypeLabel = (type: string) => {
    switch (type) {
      case 'elderly':
        return 'Elderly';
      case 'child':
        return 'Child';
      case 'caregiver_managed':
        return 'Caregiver Managed';
      default:
        return 'Dependent';
    }
  };

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <Avatar.Text
            size={56}
            label={dependent.dependent_name.substring(0, 2).toUpperCase()}
            style={{ backgroundColor: getProfileTypeColor(dependent.profile_type) }}
          />
          <View style={styles.headerInfo}>
            <Text variant="titleMedium" style={styles.name}>
              {dependent.dependent_name}
            </Text>
            <Text variant="bodySmall" style={styles.relationship}>
              {dependent.relationship}
            </Text>
            <View style={styles.badgeContainer}>
              <Text
                variant="labelSmall"
                style={[
                  styles.badge,
                  { backgroundColor: getProfileTypeColor(dependent.profile_type) + '20' },
                ]}
              >
                {getProfileTypeLabel(dependent.profile_type)}
              </Text>
            </View>
          </View>
        </View>

        {dependent.medical_notes && (
          <Text variant="bodySmall" style={styles.notes} numberOfLines={2}>
            {dependent.medical_notes}
          </Text>
        )}

        {dependent.special_needs && dependent.special_needs.length > 0 && (
          <View style={styles.specialNeeds}>
            {dependent.special_needs.slice(0, 2).map((need, index) => (
              <Text key={index} variant="labelSmall" style={styles.specialNeed}>
                {need}
              </Text>
            ))}
            {dependent.special_needs.length > 2 && (
              <Text variant="labelSmall" style={styles.specialNeed}>
                +{dependent.special_needs.length - 2} more
              </Text>
            )}
          </View>
        )}
      </Card.Content>

      {showActions && (onEdit || onDelete) && (
        <Card.Actions style={styles.actions}>
          {onEdit && (
            <IconButton icon="pencil" size={20} onPress={onEdit} />
          )}
          {onDelete && (
            <IconButton icon="delete" size={20} onPress={onDelete} iconColor={theme.colors.error} />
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
    alignItems: 'center',
    marginBottom: 12,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontWeight: '600',
  },
  relationship: {
    color: '#666',
    marginTop: 2,
  },
  badgeContainer: {
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  notes: {
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  specialNeeds: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  specialNeed: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
    marginBottom: 4,
    fontSize: 12,
  },
  actions: {
    justifyContent: 'flex-end',
  },
});
