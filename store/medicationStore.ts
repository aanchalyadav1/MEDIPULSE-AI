/**
 * Medication Store - Zustand global state for medications
 * Manages medication data, loading, and error states
 */

import { create } from 'zustand';
import { Medication, MedicationReminder, MedicationLog, MedicationFormData } from '../types';
import { medicationRepository } from '../services/medicationRepository';
import { syncService } from '../services/syncService';

interface MedicationState {
  medications: Medication[];
  loading: boolean;
  error: string | null;
  selectedMedication: Medication | null;
  
  // Actions
  fetchMedications: (userId: string) => Promise<void>;
  createMedication: (userId: string, data: MedicationFormData, reminders: { time: string; days_of_week: number[] }[]) => Promise<void>;
  updateMedication: (medicationId: string, data: Partial<MedicationFormData>, reminders?: { time: string; days_of_week: number[] }[]) => Promise<void>;
  deleteMedication: (medicationId: string) => Promise<void>;
  toggleMedicationActive: (medicationId: string) => Promise<void>;
  updateStock: (medicationId: string, stockCount: number) => Promise<void>;
  setSelectedMedication: (medication: Medication | null) => void;
  getReminders: (medicationId: string) => Promise<MedicationReminder[]>;
  sync: (userId: string) => Promise<void>;
}

export const useMedicationStore = create<MedicationState>((set, get) => ({
  medications: [],
  loading: false,
  error: null,
  selectedMedication: null,

  fetchMedications: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const medications = await medicationRepository.getMedications(userId);
      set({ medications, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch medications',
        loading: false 
      });
    }
  },

  createMedication: async (userId: string, data: MedicationFormData, reminders) => {
    set({ loading: true, error: null });
    try {
      const medication = await medicationRepository.createMedication(userId, data, reminders);
      
      // Schedule notifications for reminders
      for (const reminderData of reminders) {
        const reminderList = await medicationRepository.getReminders(medication.id);
        const reminder = reminderList.find(r => r.time === reminderData.time);
        if (reminder) {
          // Import reminderScheduler dynamically to avoid circular dependency
          const { reminderScheduler } = await import('../services/reminderScheduler');
          await reminderScheduler.scheduleReminder(reminder, medication);
        }
      }

      // Refresh medications list
      await get().fetchMedications(userId);
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create medication',
        loading: false 
      });
      throw error;
    }
  },

  updateMedication: async (medicationId: string, data, reminders) => {
    set({ loading: true, error: null });
    try {
      await medicationRepository.updateMedication(medicationId, data, reminders);
      
      // Reschedule notifications if reminders changed
      if (reminders) {
        const medication = await medicationRepository.getMedicationById(medicationId);
        if (medication) {
          const { reminderScheduler } = await import('../services/reminderScheduler');
          await reminderScheduler.rescheduleMedicationReminders(medication);
        }
      }

      // Refresh medications list
      const { medications } = get();
      const updatedMedications = medications.map(m => 
        m.id === medicationId ? { ...m, ...data } : m
      );
      set({ medications: updatedMedications, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update medication',
        loading: false 
      });
      throw error;
    }
  },

  deleteMedication: async (medicationId: string) => {
    set({ loading: true, error: null });
    try {
      await medicationRepository.deleteMedication(medicationId);
      const { reminderScheduler } = await import('../services/reminderScheduler');
      await reminderScheduler.cancelMedicationReminders(medicationId);
      
      const { medications } = get();
      const updatedMedications = medications.filter(m => m.id !== medicationId);
      set({ medications: updatedMedications, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete medication',
        loading: false 
      });
      throw error;
    }
  },

  toggleMedicationActive: async (medicationId: string) => {
    set({ loading: true, error: null });
    try {
      const medication = await medicationRepository.toggleMedicationActive(medicationId);
      
      const { medications } = get();
      const updatedMedications = medications.map(m => 
        m.id === medicationId ? medication : m
      );
      set({ medications: updatedMedications, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to toggle medication',
        loading: false 
      });
      throw error;
    }
  },

  updateStock: async (medicationId: string, stockCount: number) => {
    set({ loading: true, error: null });
    try {
      await medicationRepository.updateStock(medicationId, stockCount);
      
      const { medications } = get();
      const updatedMedications = medications.map(m => 
        m.id === medicationId ? { ...m, stock_count: stockCount } : m
      );
      set({ medications: updatedMedications, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update stock',
        loading: false 
      });
      throw error;
    }
  },

  setSelectedMedication: (medication) => {
    set({ selectedMedication: medication });
  },

  getReminders: async (medicationId: string) => {
    try {
      return await medicationRepository.getReminders(medicationId);
    } catch (error) {
      console.error('Failed to fetch reminders:', error);
      return [];
    }
  },

  sync: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      await syncService.triggerSync(userId);
      await get().fetchMedications(userId);
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Sync failed',
        loading: false 
      });
      throw error;
    }
  },
}));
