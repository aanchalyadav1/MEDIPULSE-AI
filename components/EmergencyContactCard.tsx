/**
 * EmergencyContactCard Component
 * Displays an emergency contact with quick-call actions
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Avatar, IconButton, useTheme } from 'react-native-paper';
import { EmergencyContact } from '../types';

interface EmergencyContactCardProps {
  contact: EmergencyContact;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCall?: () => void;
  onSetPrimary?: () => void;
  showActions?: boolean;
}

export const EmergencyContactCard: React.FC<EmergencyContactCardProps> = ({
  contact,
  onPress,
  onEdit,
  onDelete,
  onCall,
  onSetPrimary,
  showActions = true,
}) => {
  const theme = useTheme();

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <Avatar.Text
            size={48}
            label={contact.name.substring(0, 2).toUpperCase()}
            style={styles.avatar}
          />
          <View style={styles.headerInfo}>
            <View style={styles.nameRow}>
              <Text variant="titleMedium" style={styles.name}>
                {contact.name}
              </Text>
              {contact.is_primary && (
                <Text variant="labelSmall" style={styles.primaryBadge}>
                  Primary
                </Text>
              )}
            </View>
            <Text variant="bodySmall" style={styles.relationship}>
              {contact.relationship}
            </Text>
            <Text variant="bodyMedium" style={styles.phone}>
              {contact.phone}
            </Text>
          </View>
        </View>

        {contact.location_sharing_enabled && (
          <View style={styles.locationSharing}>
            <Text variant="labelSmall" style={styles.locationText}>
              📍 Location sharing enabled
            </Text>
          </View>
        )}
      </Card.Content>

      {showActions && (
        <Card.Actions style={styles.actions}>
          {onCall && (
            <IconButton
              icon="phone"
              size={20}
              onPress={onCall}
              iconColor={theme.colors.primary}
            />
          )}
          {onSetPrimary && !contact.is_primary && (
            <IconButton
              icon="star-outline"
              size={20}
              onPress={onSetPrimary}
              iconColor={theme.colors.secondary}
            />
          )}
          {onEdit && (
            <IconButton icon="pencil" size={20} onPress={onEdit} />
          )}
          {onDelete && (
            <IconButton
              icon="delete"
              size={20}
              onPress={onDelete}
              iconColor={theme.colors.error}
            />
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
  },
  avatar: {
    backgroundColor: '#ff6b6b',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontWeight: '600',
  },
  primaryBadge: {
    backgroundColor: '#ffd700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  relationship: {
    color: '#666',
    marginTop: 2,
  },
  phone: {
    marginTop: 4,
    fontWeight: '500',
  },
  locationSharing: {
    marginTop: 8,
    backgroundColor: '#e8f5e9',
    padding: 8,
    borderRadius: 8,
  },
  locationText: {
    color: '#2e7d32',
  },
  actions: {
    justifyContent: 'flex-end',
  },
});
