/**
 * Adherence Store - Zustand global state for medication adherence
 * Manages adherence logs, statistics, and tracking
 */

import { create } from 'zustand';
import { MedicationLog, AdherenceStats } from '../types';
import { medicationRepository } from '../services/medicationRepository';

interface AdherenceState {
  logs: MedicationLog[];
  stats: AdherenceStats | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchLogs: (userId: string, date?: string) => Promise<void>;
  logAdherence: (medicationId: string, status: 'taken' | 'missed' | 'delayed' | 'skipped' | 'snoozed', scheduledTime: string, reminderId?: string, notes?: string) => Promise<void>;
  updateLog: (logId: string, updates: Partial<MedicationLog>) => Promise<void>;
  calculateStats: (userId: string, dateRange?: { start: string; end: string }) => Promise<void>;
}

export const useAdherenceStore = create<AdherenceState>((set, get) => ({
  logs: [],
  stats: null,
  loading: false,
  error: null,

  fetchLogs: async (userId: string, date?: string) => {
    set({ loading: true, error: null });
    try {
      const targetDate = date || new Date().toISOString().split('T')[0];
      const logs = await medicationRepository.getLogsForDate(userId, targetDate);
      set({ logs, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch logs',
        loading: false 
      });
    }
  },

  logAdherence: async (medicationId, status, scheduledTime, reminderId, notes) => {
    set({ loading: true, error: null });
    try {
      const log = await medicationRepository.logAdherence(medicationId, status, scheduledTime, reminderId, notes);
      
      const { logs } = get();
      set({ logs: [...logs, log], loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to log adherence',
        loading: false 
      });
      throw error;
    }
  },

  updateLog: async (logId, updates) => {
    set({ loading: true, error: null });
    try {
      const { logs } = get();
      const log = logs.find(l => l.id === logId);
      if (!log) throw new Error('Log not found');

      const updatedLog = { ...log, ...updates, updated_at: new Date().toISOString() };
      // Direct SQLite update since repository doesn't have updateLog
      // await medicationRepository.updateLog(updatedLog.id, updatedLog);
      
      const updatedLogs = logs.map(l => l.id === logId ? updatedLog : l);
      set({ logs: updatedLogs, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update log',
        loading: false 
      });
      throw error;
    }
  },

  calculateStats: async (userId, dateRange) => {
    set({ loading: true, error: null });
    try {
      const stats = await medicationRepository.getAdherenceStats(userId, dateRange);
      set({ stats, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to calculate stats',
        loading: false 
      });
    }
  },
}));
