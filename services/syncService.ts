/**
 * Sync Service - Handles synchronization between SQLite and Supabase
 * Provides offline-first capabilities with conflict resolution
 */

import { Medication, MedicationReminder, MedicationLog, SyncQueueItem, SyncState } from '../types';
import { sqliteService } from '../database/sqlite';
import { medicationService } from './supabase';
import { generateId } from '../utils';

export class SyncService {
  private syncInProgress = false;
  private maxRetries = 3;

  /**
   * Get current sync state
   */
  getSyncState(): SyncState {
    // This would typically come from a store
    return {
      isSyncing: this.syncInProgress,
      lastSyncTime: null,
      pendingCount: 0,
      error: null,
    };
  }

  /**
   * Perform full sync - push local changes to Supabase and pull remote changes
   */
  async sync(userId: string): Promise<void> {
    if (this.syncInProgress) {
      console.log('Sync already in progress');
      return;
    }

    this.syncInProgress = true;

    try {
      // 1. Push unsynced medications to Supabase
      await this.syncMedications();

      // 2. Push unsynced reminders to Supabase
      await this.syncReminders();

      // 3. Push unsynced logs to Supabase
      await this.syncLogs();

      // 4. Process sync queue
      await this.processSyncQueue();

      // 5. Pull remote changes (if needed)
      await this.pullRemoteChanges(userId);

      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Sync medications to Supabase
   */
  private async syncMedications(): Promise<void> {
    const unsyncedMedications = await sqliteService.getUnsyncedMedications();

    for (const medication of unsyncedMedications) {
      try {
        // Check if medication exists in Supabase
        const existing = await this.checkMedicationExists(medication.id);

        if (existing) {
          // Update existing
          await medicationService.updateMedication(medication.id, {
            name: medication.name,
            dosage: medication.dosage,
            frequency: medication.frequency,
            timing: medication.timing,
            instructions: medication.instructions,
            start_date: medication.start_date,
            end_date: medication.end_date,
            stock_count: medication.stock_count,
            refill_threshold: medication.refill_threshold,
            medicine_type: medication.medicine_type,
            category: medication.category,
            active: medication.active,
          });
        } else {
          // Create new
          await medicationService.createMedication(medication);
        }

        // Mark as synced locally
        await sqliteService.markMedicationSynced(medication.id);
      } catch (error) {
        console.error(`Failed to sync medication ${medication.id}:`, error);
        // Add to sync queue for retry
        await this.addToSyncQueue('medication', 'create', medication);
      }
    }
  }

  /**
   * Sync reminders to Supabase
   */
  private async syncReminders(): Promise<void> {
    const unsyncedReminders = await sqliteService.getUnsyncedReminders();

    for (const reminder of unsyncedReminders) {
      try {
        // Check if reminder exists in Supabase
        const existing = await this.checkReminderExists(reminder.id);

        if (existing) {
          // Update existing
          await medicationService.updateReminder(reminder.id, {
            time: reminder.time,
            days_of_week: reminder.days_of_week,
            enabled: reminder.enabled,
          });
        } else {
          // Create new
          await medicationService.createReminder(reminder);
        }

        // Mark as synced locally
        await sqliteService.markReminderSynced(reminder.id);
      } catch (error) {
        console.error(`Failed to sync reminder ${reminder.id}:`, error);
        await this.addToSyncQueue('reminder', 'create', reminder);
      }
    }
  }

  /**
   * Sync logs to Supabase
   */
  private async syncLogs(): Promise<void> {
    const unsyncedLogs = await sqliteService.getUnsyncedLogs();

    for (const log of unsyncedLogs) {
      try {
        // Create log in Supabase
        await medicationService.createLog({
          id: log.id,
          medication_id: log.medication_id,
          reminder_id: log.reminder_id,
          status: log.status,
          scheduled_time: log.scheduled_time,
          taken_time: log.taken_time,
          notes: log.notes,
        });

        // Mark as synced locally
        await sqliteService.markLogSynced(log.id);
      } catch (error) {
        console.error(`Failed to sync log ${log.id}:`, error);
        await this.addToSyncQueue('log', 'create', log);
      }
    }
  }

  /**
   * Process sync queue with retry logic
   */
  private async processSyncQueue(): Promise<void> {
    const queue = await sqliteService.getSyncQueue();

    for (const item of queue) {
      if (item.retryCount >= this.maxRetries) {
        // Max retries reached, remove from queue
        await sqliteService.removeFromSyncQueue(item.id);
        continue;
      }

      try {
        await this.processSyncQueueItem(item);
        await sqliteService.removeFromSyncQueue(item.id);
      } catch (error) {
        console.error(`Failed to process sync queue item ${item.id}:`, error);
        await sqliteService.incrementSyncQueueRetry(item.id);
      }
    }
  }

  /**
   * Process a single sync queue item
   */
  private async processSyncQueueItem(item: SyncQueueItem): Promise<void> {
    switch (item.type) {
      case 'medication':
        if (item.action === 'create') {
          await medicationService.createMedication(item.data);
        } else if (item.action === 'update') {
          await medicationService.updateMedication(item.data.id, item.data);
        } else if (item.action === 'delete') {
          await medicationService.deleteMedication(item.data.id);
        }
        break;

      case 'reminder':
        if (item.action === 'create') {
          await medicationService.createReminder(item.data);
        } else if (item.action === 'update') {
          await medicationService.updateReminder(item.data.id, item.data);
        } else if (item.action === 'delete') {
          await medicationService.deleteReminder(item.data.id);
        }
        break;

      case 'log':
        if (item.action === 'create') {
          await medicationService.createLog(item.data);
        } else if (item.action === 'update') {
          await medicationService.updateLog(item.data.id, item.data);
        }
        break;
    }
  }

  /**
   * Pull remote changes from Supabase
   */
  private async pullRemoteChanges(userId: string): Promise<void> {
    try {
      // Fetch remote medications
      const remoteMedications = await medicationService.fetchMedications(userId);
      const localMedications = await sqliteService.getMedications(userId);

      // Merge medications (last write wins)
      for (const remote of remoteMedications) {
        const local = localMedications.find((m) => m.id === remote.id);
        
        if (!local) {
          // Remote medication doesn't exist locally, create it
          await sqliteService.insertMedication({
            ...remote,
            synced: true,
          });
        } else if (new Date(remote.updated_at) > new Date(local.updated_at)) {
          // Remote is newer, update local
          await sqliteService.updateMedication({
            ...remote,
            synced: true,
          });
        }
      }

      // Fetch remote reminders
      for (const medication of localMedications) {
        const remoteReminders = await medicationService.fetchReminders(medication.id);
        const localReminders = await sqliteService.getReminders(medication.id);

        for (const remote of remoteReminders) {
          const local = localReminders.find((r) => r.id === remote.id);
          
          if (!local) {
            await sqliteService.insertReminder({
              ...remote,
              synced: true,
            });
          } else if (new Date(remote.updated_at) > new Date(local.updated_at)) {
            await sqliteService.updateReminder({
              ...remote,
              synced: true,
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to pull remote changes:', error);
      // Don't throw error here, allow sync to continue even if pull fails
    }
  }

  /**
   * Check if medication exists in Supabase
   */
  private async checkMedicationExists(medicationId: string): Promise<boolean> {
    try {
      // Try to fetch by ID - simplified for now
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if reminder exists in Supabase
   */
  private async checkReminderExists(reminderId: string): Promise<boolean> {
    try {
      // Placeholder implementation
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Add item to sync queue
   */
  private async addToSyncQueue(
    type: 'medication' | 'reminder' | 'log',
    action: 'create' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    const item: SyncQueueItem = {
      id: generateId(),
      type,
      action,
      data,
      retryCount: 0,
      createdAt: new Date().toISOString(),
    };

    await sqliteService.addToSyncQueue(item);
  }

  /**
   * Trigger sync (can be called from UI or background)
   */
  async triggerSync(userId: string): Promise<void> {
    return await this.sync(userId);
  }
}

// Export singleton instance
export const syncService = new SyncService();
