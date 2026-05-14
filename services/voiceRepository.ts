/**
 * Voice Settings Repository Service
 * Manages voice settings and voice reminders
 */

import { VoiceSettings, VoiceReminder } from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class VoiceRepository {
  /**
   * Create voice settings for a user
   */
  async createVoiceSettings(userId: string): Promise<VoiceSettings> {
    const settings: VoiceSettings = {
      id: generateId(),
      user_id: userId,
      language: 'english',
      voice_gender: 'female',
      speech_rate: 1.0,
      pitch: 1.0,
      enabled: true,
      voice_confirmations: true,
      text_to_speech_reminders: true,
      voice_navigation: false,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertVoiceSettings(settings);
    return settings;
  }

  /**
   * Get voice settings for a user
   */
  async getVoiceSettingsForUser(userId: string): Promise<VoiceSettings> {
    const existing = await sqliteService.getVoiceSettingsForUser(userId);
    if (existing) {
      return existing;
    }

    // Create default settings if none exist
    return await this.createVoiceSettings(userId);
  }

  /**
   * Update voice settings
   */
  async updateVoiceSettings(settings: VoiceSettings): Promise<void> {
    settings.updated_at = new Date().toISOString();
    await sqliteService.updateVoiceSettings(settings);
  }

  /**
   * Create a voice reminder
   */
  async createVoiceReminder(
    medicationReminderId: string,
    text: string,
    language: string
  ): Promise<VoiceReminder> {
    const reminder: VoiceReminder = {
      id: generateId(),
      medication_reminder_id: medicationReminderId,
      text,
      language: language as any,
      acknowledged: false,
    };

    // TODO: Insert into voice_reminders table
    console.log('Creating voice reminder:', reminder);
    return reminder;
  }

  /**
   * Mark voice reminder as played
   */
  async markVoiceReminderAsPlayed(reminderId: string): Promise<void> {
    // TODO: Implement update logic
    console.log(`Marking voice reminder ${reminderId} as played`);
  }

  /**
   * Mark voice reminder as acknowledged
   */
  async markVoiceReminderAsAcknowledged(reminderId: string): Promise<void> {
    // TODO: Implement update logic
    console.log(`Marking voice reminder ${reminderId} as acknowledged`);
  }

  /**
   * Get voice reminders for a medication reminder
   */
  async getVoiceRemindersForMedicationReminder(medicationReminderId: string): Promise<VoiceReminder[]> {
    // TODO: Implement retrieval logic
    console.log(`Getting voice reminders for medication reminder ${medicationReminderId}`);
    return [];
  }
}

export const voiceRepository = new VoiceRepository();
