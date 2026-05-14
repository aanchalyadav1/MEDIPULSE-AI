/**
 * Medication Repository Layer
 * Abstraction layer for medication data operations
 * Handles business logic and coordinates between SQLite and sync services
 */

import { Medication, MedicationReminder, MedicationLog, MedicationFormData } from '../types';
import { sqliteService } from '../database/sqlite';
import { generateId } from '../utils';

export class MedicationRepository {
  /**
   * Create a new medication with reminders
   */
  async createMedication(
    userId: string,
    data: MedicationFormData,
    reminders: { time: string; days_of_week: number[] }[]
  ): Promise<Medication> {
    const medicationId = generateId();
    const now = new Date().toISOString();

    const medication: Medication = {
      id: medicationId,
      user_id: userId,
      name: data.name,
      dosage: data.dosage,
      frequency: data.frequency,
      timing: data.timing,
      start_date: data.start_date,
      end_date: data.end_date,
      instructions: data.instructions,
      stock_count: data.stock_count,
      refill_threshold: data.refill_threshold,
      medicine_type: data.medicine_type,
      category: data.category,
      active: true,
      synced: false,
      created_at: now,
      updated_at: now,
    };

    // Insert medication
    await sqliteService.insertMedication(medication);

    // Create reminders
    for (const reminderData of reminders) {
      const reminder: MedicationReminder = {
        id: generateId(),
        medication_id: medicationId,
        time: reminderData.time,
        days_of_week: reminderData.days_of_week,
        enabled: true,
        synced: false,
        created_at: now,
        updated_at: now,
      };
      await sqliteService.insertReminder(reminder);
    }

    return medication;
  }

  /**
   * Update an existing medication
   */
  async updateMedication(
    medicationId: string,
    data: Partial<MedicationFormData>,
    reminders?: { time: string; days_of_week: number[] }[]
  ): Promise<Medication> {
    const existing = await sqliteService.getMedicationById(medicationId);
    if (!existing) throw new Error('Medication not found');

    const updated: Medication = {
      ...existing,
      ...data,
      updated_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.updateMedication(updated);

    // Update reminders if provided
    if (reminders) {
      // Delete existing reminders
      const existingReminders = await sqliteService.getReminders(medicationId);
      for (const reminder of existingReminders) {
        await sqliteService.deleteReminder(reminder.id);
      }

      // Create new reminders
      const now = new Date().toISOString();
      for (const reminderData of reminders) {
        const reminder: MedicationReminder = {
          id: generateId(),
          medication_id: medicationId,
          time: reminderData.time,
          days_of_week: reminderData.days_of_week,
          enabled: true,
          synced: false,
          created_at: now,
          updated_at: now,
        };
        await sqliteService.insertReminder(reminder);
      }
    }

    return updated;
  }

  /**
   * Delete a medication
   */
  async deleteMedication(medicationId: string): Promise<void> {
    await sqliteService.deleteMedication(medicationId);
  }

  /**
   * Get all medications for a user
   */
  async getMedications(userId: string): Promise<Medication[]> {
    return await sqliteService.getMedications(userId);
  }

  /**
   * Get active medications for a user
   */
  async getActiveMedications(userId: string): Promise<Medication[]> {
    return await sqliteService.getActiveMedications(userId);
  }

  /**
   * Get a single medication by ID
   */
  async getMedicationById(medicationId: string): Promise<Medication | null> {
    return await sqliteService.getMedicationById(medicationId);
  }

  /**
   * Get reminders for a medication
   */
  async getReminders(medicationId: string): Promise<MedicationReminder[]> {
    return await sqliteService.getReminders(medicationId);
  }

  /**
   * Get enabled reminders for a user
   */
  async getEnabledReminders(userId: string): Promise<MedicationReminder[]> {
    return await sqliteService.getEnabledReminders(userId);
  }

  /**
   * Toggle medication active status
   */
  async toggleMedicationActive(medicationId: string): Promise<Medication> {
    const medication = await sqliteService.getMedicationById(medicationId);
    if (!medication) throw new Error('Medication not found');

    const updated: Medication = {
      ...medication,
      active: !medication.active,
      updated_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.updateMedication(updated);
    return updated;
  }

  /**
   * Update stock count
   */
  async updateStock(medicationId: string, stockCount: number): Promise<void> {
    await sqliteService.updateStock(medicationId, stockCount);
  }

  /**
   * Decrement stock (when medication is taken)
   */
  async decrementStock(medicationId: string): Promise<void> {
    await sqliteService.decrementStock(medicationId);
  }

  /**
   * Log medication adherence
   */
  async logAdherence(
    medicationId: string,
    status: 'taken' | 'missed' | 'delayed' | 'skipped' | 'snoozed',
    scheduledTime: string,
    reminderId?: string,
    notes?: string
  ): Promise<MedicationLog> {
    const log: MedicationLog = {
      id: generateId(),
      medication_id: medicationId,
      reminder_id: reminderId,
      status,
      scheduled_time: scheduledTime,
      taken_time: status === 'taken' ? new Date().toISOString() : undefined,
      notes,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertLog(log);

    // Decrement stock if taken
    if (status === 'taken') {
      await this.decrementStock(medicationId);
    }

    return log;
  }

  /**
   * Get logs for a medication
   */
  async getLogs(medicationId: string, limit?: number): Promise<MedicationLog[]> {
    return await sqliteService.getLogs(medicationId, limit);
  }

  /**
   * Get logs for a user for a specific date
   */
  async getLogsForDate(userId: string, date: string): Promise<MedicationLog[]> {
    return await sqliteService.getLogsForDate(userId, date);
  }

  /**
   * Calculate adherence statistics for a user
   */
  async getAdherenceStats(userId: string, dateRange?: { start: string; end: string }): Promise<{
    total: number;
    taken: number;
    missed: number;
    delayed: number;
    percentage: number;
  }> {
    // Get all logs for the date range or today
    const today = new Date().toISOString().split('T')[0];
    const logs = await sqliteService.getLogsForDate(userId, dateRange ? dateRange.start : today);

    const total = logs.length;
    const taken = logs.filter((l) => l.status === 'taken').length;
    const missed = logs.filter((l) => l.status === 'missed').length;
    const delayed = logs.filter((l) => l.status === 'delayed').length;
    const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;

    return { total, taken, missed, delayed, percentage };
  }

  /**
   * Get medications with low stock
   */
  async getLowStockMedications(userId: string): Promise<Medication[]> {
    const medications = await this.getActiveMedications(userId);
    return medications.filter((m) => m.stock_count <= m.refill_threshold);
  }

  /**
   * Get medications due today
   */
  async getMedicationsDueToday(userId: string): Promise<Medication[]> {
    const medications = await this.getActiveMedications(userId);
    const today = new Date().toISOString().split('T')[0];
    const dayOfWeek = new Date().getDay();

    const medicationsDueToday: Medication[] = [];

    for (const medication of medications) {
      const reminders = await this.getReminders(medication.id);
      const hasReminderToday = reminders.some(
        (r) => r.enabled && r.days_of_week.includes(dayOfWeek)
      );

      if (hasReminderToday) {
        medicationsDueToday.push(medication);
      }
    }

    return medicationsDueToday;
  }
}

// Export singleton instance
export const medicationRepository = new MedicationRepository();
