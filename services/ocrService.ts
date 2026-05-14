/**
 * OCR Service
 * Handles prescription OCR using Tesseract.js
 */

import * as ImageManipulator from 'expo-image-manipulator';
import Tesseract from 'tesseract.js';
import { ocrRepository } from './ocrRepository';
import { DetectedMedicine } from '../types';

export class OCRService {
  /**
   * Process a prescription image
   */
  async processPrescriptionImage(userId: string, imageUri: string): Promise<any> {
    try {
      // Create OCR record
      const ocrRecord = await ocrRepository.createPrescriptionOCR(userId, imageUri);

      // Update status to processing
      await ocrRepository.updatePrescriptionOCR(ocrRecord.id, '', [], 'processing');

      // Preprocess image for better OCR
      const processedImage = await this.preprocessImage(imageUri);

      // Perform OCR
      const extractedText = await this.performOCR(processedImage.uri);

      // Parse medicines from extracted text
      const detectedMedicines = this.parseMedicinesFromText(extractedText);

      // Update OCR record with results
      await ocrRepository.updatePrescriptionOCR(
        ocrRecord.id,
        extractedText,
        detectedMedicines,
        'completed'
      );

      return {
        ocrId: ocrRecord.id,
        extractedText,
        detectedMedicines,
      };
    } catch (error) {
      console.error('OCR processing failed:', error);
      throw error;
    }
  }

  /**
   * Preprocess image for better OCR accuracy
   */
  private async preprocessImage(imageUri: string): Promise<ImageManipulator.ImageResult> {
    try {
      const result = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          { resize: { width: 2000 } }, // Resize to reasonable size
          { crop: { originX: 0, originY: 0, width: 2000, height: 2000 } }, // Crop if needed
        ],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: false,
        }
      );

      return result;
    } catch (error) {
      console.error('Image preprocessing failed:', error);
      throw error;
    }
  }

  /**
   * Perform OCR using Tesseract.js
   */
  private async performOCR(imageUri: string): Promise<string> {
    try {
      const result = await Tesseract.recognize(
        imageUri,
        'eng',
        {
          logger: (m: any) => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${(m.progress * 100).toFixed(0)}%`);
            }
          },
        }
      );

      return result.data.text;
    } catch (error) {
      console.error('Tesseract OCR failed:', error);
      throw error;
    }
  }

  /**
   * Parse medicines from extracted text
   */
  private parseMedicinesFromText(text: string): DetectedMedicine[] {
    const medicines: DetectedMedicine[] = [];
    const lines = text.split('\n').filter(line => line.trim().length > 0);

    // Common medicine name patterns
    const medicinePatterns = [
      /([A-Z][a-z]+)\s+(\d+\s*(?:mg|ml|g|mcg))/i,
      /([A-Z][a-z]+\s+[A-Z][a-z]+)\s+(\d+\s*(?:mg|ml|g|mcg))/i,
    ];

    // Dosage patterns
    const dosagePatterns = [
      /(\d+)\s*(?:mg|ml|g|mcg)/i,
      /(\d+[-/]\d+)\s*(?:mg|ml|g|mcg)/i,
    ];

    // Frequency patterns
    const frequencyPatterns = [
      /(?:once|twice|thrice)\s+(?:daily|a day)/i,
      /\d+\s*times\s+(?:daily|a day)/i,
      /every\s+\d+\s*hours/i,
      /(?:morning|evening|night)/i,
    ];

    let currentMedicine: Partial<DetectedMedicine> | null = null;

    for (const line of lines) {
      // Check if line contains a medicine name
      for (const pattern of medicinePatterns) {
        const match = line.match(pattern);
        if (match) {
          if (currentMedicine) {
            medicines.push(currentMedicine as DetectedMedicine);
          }
          currentMedicine = {
            name: match[1],
            dosage: match[2] || '',
            frequency: '',
            timing: '',
            confidence: 0.8,
          };
          break;
        }
      }

      // Check for dosage
      if (currentMedicine) {
        for (const pattern of dosagePatterns) {
          const match = line.match(pattern);
          if (match && !currentMedicine.dosage) {
            currentMedicine.dosage = match[0];
            break;
          }
        }

        // Check for frequency
        for (const pattern of frequencyPatterns) {
          const match = line.match(pattern);
          if (match && !currentMedicine.frequency) {
            currentMedicine.frequency = match[0];
            break;
          }
        }
      }
    }

    // Add last medicine if exists
    if (currentMedicine) {
      medicines.push(currentMedicine as DetectedMedicine);
    }

    return medicines;
  }

  /**
   * Get OCR history for a user
   */
  async getOCRHistory(userId: string): Promise<any[]> {
    return await ocrRepository.getPrescriptionOCRForUser(userId);
  }

  /**
   * Get specific OCR record
   */
  async getOCRRecord(ocrId: string): Promise<any> {
    return await ocrRepository.getPrescriptionOCRById(ocrId);
  }
}

export const ocrService = new OCRService();
