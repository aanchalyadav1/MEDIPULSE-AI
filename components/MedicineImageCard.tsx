/**
 * Medicine Image Card Component
 * Displays medicine images (strip, bottle, pill) with verification status
 */

import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Card, Text, IconButton, useTheme, Chip } from 'react-native-paper';
import { MedicineImage } from '../types';

interface MedicineImageCardProps {
  image: MedicineImage;
  onVerify?: (imageId: string) => void;
  onDelete?: (imageId: string) => void;
}

export function MedicineImageCard({ image, onVerify, onDelete }: MedicineImageCardProps) {
  const theme = useTheme();

  const getImageTypeLabel = (type: string) => {
    switch (type) {
      case 'strip':
        return 'Medicine Strip';
      case 'bottle':
        return 'Medicine Bottle';
      case 'pill':
        return 'Pill';
      default:
        return type;
    }
  };

  const isVerified = !!image.verified_by_caregiver;

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            {getImageTypeLabel(image.image_type)}
          </Text>
          {isVerified && (
            <Chip icon="check-circle" mode="flat" compact style={styles.verifiedChip}>
              Verified
            </Chip>
          )}
        </View>

        <Image source={{ uri: image.image_uri }} style={styles.image} />

        <View style={styles.actions}>
          {!isVerified && onVerify && (
            <IconButton
              icon="check"
              size={20}
              mode="contained"
              onPress={() => onVerify(image.id)}
            >
              Verify
            </IconButton>
          )}
          {onDelete && (
            <IconButton
              icon="delete"
              size={20}
              iconColor={theme.colors.error}
              onPress={() => onDelete(image.id)}
            >
              Delete
            </IconButton>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 8,
    flex: 1,
    minWidth: 150,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontWeight: '600',
  },
  verifiedChip: {
    backgroundColor: '#e8f5e9',
  },
  image: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f5f5f5',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});
