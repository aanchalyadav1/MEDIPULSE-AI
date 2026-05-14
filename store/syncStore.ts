/**
 * Sync Store - Zustand global state for synchronization
 * Manages sync state and operations
 */

import { create } from 'zustand';
import { SyncState } from '../types';
import { syncService } from '../services/syncService';

interface SyncStoreState extends SyncState {
  // Actions
  triggerSync: (userId: string) => Promise<void>;
  resetError: () => void;
}

export const useSyncStore = create<SyncStoreState>((set, get) => ({
  isSyncing: false,
  lastSyncTime: null,
  pendingCount: 0,
  error: null,

  triggerSync: async (userId: string) => {
    set({ isSyncing: true, error: null });
    try {
      await syncService.triggerSync(userId);
      set({ 
        isSyncing: false, 
        lastSyncTime: new Date().toISOString(),
        pendingCount: 0,
        error: null 
      });
    } catch (error) {
      set({ 
        isSyncing: false,
        error: error instanceof Error ? error.message : 'Sync failed'
      });
      throw error;
    }
  },

  resetError: () => {
    set({ error: null });
  },
}));
