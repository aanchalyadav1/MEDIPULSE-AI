/**
 * Elderly Mode Service
 * Manages elderly-specific features and settings
 */

import { accessibilityRepository } from './accessibilityRepository';
import { voiceService } from './voiceService';

export class ElderlyModeService {
  /**
   * Enable elderly mode for a user
   */
  async enableElderlyMode(userId: string): Promise<void> {
    await accessibilityRepository.enableElderlyMode(userId);
    await voiceService.initialize(userId);
  }

  /**
   * Disable elderly mode
   */
  async disableElderlyMode(userId: string): Promise<void> {
    await accessibilityRepository.resetToStandardMode(userId);
  }

  /**
   * Check if elderly mode is enabled
   */
  async isElderlyModeEnabled(userId: string): Promise<boolean> {
    const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
    return settings.mode === 'elderly';
  }

  /**
   * Configure elderly mode settings
   */
  async configureElderlyMode(
    userId: string,
    settings: {
      extraLargeButtons?: boolean;
      voiceAssistantEnabled?: boolean;
      simplifiedUI?: boolean;
      emergencySOSProminent?: boolean;
      caregiverQuickCall?: boolean;
      medicationReminderVoice?: boolean;
    }
  ): Promise<void> {
    const currentSettings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
    
    if (settings.extraLargeButtons !== undefined) {
      currentSettings.font_size_scale = settings.extraLargeButtons ? 1.5 : 1.3;
    }
    
    if (settings.voiceAssistantEnabled !== undefined) {
      currentSettings.voice_first = settings.voiceAssistantEnabled;
    }
    
    if (settings.simplifiedUI !== undefined) {
      currentSettings.reduced_complexity = settings.simplifiedUI;
    }
    
    await accessibilityRepository.updateAccessibilitySettings(currentSettings);
  }

  /**
   * Get elderly mode recommendations
   */
  getElderlyModeRecommendations(): string[] {
    return [
      'Use voice commands for medication reminders',
      'Keep emergency SOS button easily accessible',
      'Set up caregiver quick-call for emergencies',
      'Use large, high-contrast text for readability',
      'Simplify navigation to essential features only',
    ];
  }
}

export const elderlyModeService = new ElderlyModeService();
