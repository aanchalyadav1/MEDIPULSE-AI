/**
 * Reminder Scheduler Service
 * Handles scheduling and managing medication reminders
 * Integrates with notification service and medication repository
 */

import { notificationService } from './notificationService';
import { medicationRepository } from './medicationRepository';
import { Medication, MedicationReminder } from '../types';

export class ReminderScheduler {
  private scheduledReminders = new Map<string, string>();

  /**
   * Initialize reminder scheduler
   */
  async initialize(): Promise<void> {
    await notificationService.initialize();
  }

  /**
   * Schedule all reminders for a medication
   */
  async scheduleMedicationReminders(medication: Medication): Promise<void> {
    try {
      const reminders = await medicationRepository.getReminders(medication.id);
      
      for (const reminder of reminders) {
        await this.scheduleReminder(reminder, medication);
      }
    } catch (error) {
      console.error('Failed to schedule medication reminders:', error);
    }
  }

  /**
   * Schedule a single reminder
   */
  async scheduleReminder(reminder: MedicationReminder, medication: Medication): Promise<string> {
    try {
      const notificationId = await notificationService.scheduleReminder(reminder, medication);
      this.scheduledReminders.set(reminder.id, notificationId);
      return notificationId;
    } catch (error) {
      console.error('Failed to schedule reminder:', error);
      throw error;
    }
  }

  /**
   * Cancel a reminder
   */
  async cancelReminder(reminderId: string): Promise<void> {
    try {
      await notificationService.cancelReminder(reminderId);
      this.scheduledReminders.delete(reminderId);
    } catch (error) {
      console.error('Failed to cancel reminder:', error);
    }
  }

  /**
   * Cancel all reminders for a medication
   */
  async cancelMedicationReminders(medicationId: string): Promise<void> {
    try {
      await notificationService.cancelMedicationReminders(medicationId);
      
      // Remove from local tracking
      for (const [reminderId] of this.scheduledReminders.entries()) {
        if (reminderId.startsWith(medicationId)) {
          this.scheduledReminders.delete(reminderId);
        }
      }
    } catch (error) {
      console.error('Failed to cancel medication reminders:', error);
    }
  }

  /**
   * Reschedule all reminders for a medication
   */
  async rescheduleMedicationReminders(medication: Medication): Promise<void> {
    try {
      // Cancel existing reminders
      await this.cancelMedicationReminders(medication.id);
      
      // Schedule new reminders
      await this.scheduleMedicationReminders(medication);
    } catch (error) {
      console.error('Failed to reschedule medication reminders:', error);
    }
  }

  /**
   * Schedule snooze reminder
   */
  async scheduleSnooze(medicationName: string, minutes: number = 15): Promise<string> {
    try {
      return await notificationService.scheduleSnooze(medicationName, minutes);
    } catch (error) {
      console.error('Failed to schedule snooze:', error);
      throw error;
    }
  }

  /**
   * Cancel all reminders
   */
  async cancelAll(): Promise<void> {
    try {
      await notificationService.cancelAll();
      this.scheduledReminders.clear();
    } catch (error) {
      console.error('Failed to cancel all reminders:', error);
    }
  }

  /**
   * Get scheduled reminder count
   */
  getScheduledCount(): number {
    return this.scheduledReminders.size;
  }
}

export const reminderScheduler = new ReminderScheduler();
