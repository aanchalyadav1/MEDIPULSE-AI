/**
 * OCR Upload Card Component
 * Allows users to upload prescription images for OCR processing
 */

import React, { useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Card, Text, Button, useTheme, ActivityIndicator } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { useOCRStore } from '../store';

interface OCRUploadCardProps {
  userId: string;
  onOCRComplete?: (result: any) => void;
}

export function OCRUploadCard({ userId, onOCRComplete }: OCRUploadCardProps) {
  const theme = useTheme();
  const { processPrescription, processing, error } = useOCRStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets[0].uri) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets[0].uri) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
    }
  };

  const processImage = async () => {
    if (!selectedImage) return;

    await processPrescription(userId, selectedImage);
    if (onOCRComplete) {
      onOCRComplete({ imageUri: selectedImage });
    }
    setSelectedImage(null);
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.title}>
          Upload Prescription
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Scan your prescription to automatically add medications
        </Text>

        {selectedImage ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedImage }} style={styles.image} />
            <View style={styles.buttonRow}>
              <Button
                mode="outlined"
                onPress={() => setSelectedImage(null)}
                style={styles.button}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={processImage}
                disabled={processing}
                loading={processing}
                style={styles.button}
              >
                {processing ? 'Processing...' : 'Scan Prescription'}
              </Button>
            </View>
          </View>
        ) : (
          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              icon="camera"
              onPress={takePhoto}
              style={styles.button}
            >
              Take Photo
            </Button>
            <Button
              mode="outlined"
              icon="image"
              onPress={pickImage}
              style={styles.button}
            >
              Choose from Gallery
            </Button>
          </View>
        )}

        {error && (
          <Text variant="bodySmall" style={[styles.error, { color: theme.colors.error }]}>
            {error}
          </Text>
        )}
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
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 16,
    color: '#666',
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 8,
  },
  button: {
    flex: 1,
  },
  error: {
    marginTop: 8,
    textAlign: 'center',
  },
});
