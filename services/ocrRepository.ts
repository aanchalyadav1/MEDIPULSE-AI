/**
 * OCR Repository Service
 * Manages prescription OCR and medicine image data
 */

import { PrescriptionOCR, MedicineImage, DetectedMedicine } from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class OCRRepository {
  /**
   * Create a new prescription OCR record
   */
  async createPrescriptionOCR(userId: string, imageUri: string): Promise<PrescriptionOCR> {
    const ocr: PrescriptionOCR = {
      id: generateId(),
      user_id: userId,
      image_uri: imageUri,
      extracted_text: '',
      detected_medicines: [],
      status: 'pending',
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertPrescriptionOCR(ocr);
    return ocr;
  }

  /**
   * Get prescription OCR records for a user
   */
  async getPrescriptionOCRForUser(userId: string): Promise<PrescriptionOCR[]> {
    return await sqliteService.getPrescriptionOCRForUser(userId);
  }

  /**
   * Get a specific prescription OCR record by ID
   */
  async getPrescriptionOCRById(id: string): Promise<PrescriptionOCR | null> {
    const records = await sqliteService.getPrescriptionOCRForUser('');
    return records.find(r => r.id === id) || null;
  }

  /**
   * Update prescription OCR with extracted data
   */
  async updatePrescriptionOCR(
    id: string,
    extractedText: string,
    detectedMedicines: DetectedMedicine[],
    status: 'processing' | 'completed' | 'failed'
  ): Promise<void> {
    await sqliteService.updatePrescriptionOCRStatus(id, status, extractedText, detectedMedicines);
  }

  /**
   * Create a medicine image record
   */
  async createMedicineImage(
    medicationId: string,
    imageType: 'strip' | 'bottle' | 'pill',
    imageUri: string,
    uploadedBy: string
  ): Promise<MedicineImage> {
    const image: MedicineImage = {
      id: generateId(),
      medication_id: medicationId,
      image_type: imageType,
      image_uri: imageUri,
      uploaded_by: uploadedBy,
      created_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.insertMedicineImage(image);
    return image;
  }

  /**
   * Get medicine images for a medication
   */
  async getMedicineImagesForMedication(medicationId: string): Promise<MedicineImage[]> {
    return await sqliteService.getMedicineImagesForMedication(medicationId);
  }

  /**
   * Verify a medicine image by caregiver
   */
  async verifyMedicineImage(imageId: string, caregiverId: string): Promise<void> {
    // TODO: Implement verification logic
    console.log(`Verifying image ${imageId} by caregiver ${caregiverId}`);
  }

  /**
   * Delete a medicine image
   */
  async deleteMedicineImage(imageId: string): Promise<void> {
    // TODO: Implement deletion logic
    console.log(`Deleting image ${imageId}`);
  }
}

export const ocrRepository = new OCRRepository();
