/**
 * OCR Zustand Store
 * Manages prescription OCR state
 */

import { create } from 'zustand';
import { PrescriptionOCR, DetectedMedicine } from '../types';
import { ocrService } from '../services/ocrService';

interface OCRState {
  ocrRecords: PrescriptionOCR[];
  currentOCR: PrescriptionOCR | null;
  processing: boolean;
  error: string | null;
  
  // Actions
  processPrescription: (userId: string, imageUri: string) => Promise<void>;
  getOCRHistory: (userId: string) => Promise<void>;
  getOCRRecord: (ocrId: string) => Promise<void>;
  setCurrentOCR: (ocr: PrescriptionOCR | null) => void;
  setError: (error: string | null) => void;
}

export const useOCRStore = create<OCRState>((set, get) => ({
  ocrRecords: [],
  currentOCR: null,
  processing: false,
  error: null,

  processPrescription: async (userId: string, imageUri: string) => {
    set({ processing: true, error: null });
    
    try {
      const result = await ocrService.processPrescriptionImage(userId, imageUri);
      const ocrRecord = await ocrService.getOCRRecord(result.ocrId);
      
      set(state => ({
        currentOCR: ocrRecord,
        ocrRecords: [ocrRecord, ...state.ocrRecords],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to process prescription' });
    } finally {
      set({ processing: false });
    }
  },

  getOCRHistory: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const history = await ocrService.getOCRHistory(userId);
      set({ ocrRecords: history });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load OCR history' });
    } finally {
      set({ loading: false });
    }
  },

  getOCRRecord: async (ocrId: string) => {
    set({ loading: true, error: null });
    
    try {
      const record = await ocrService.getOCRRecord(ocrId);
      set({ currentOCR: record });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load OCR record' });
    } finally {
      set({ loading: false });
    }
  },

  setCurrentOCR: (ocr: PrescriptionOCR | null) => set({ currentOCR: ocr }),
  setError: (error: string | null) => set({ error }),
}));
