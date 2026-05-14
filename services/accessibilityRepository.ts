/**
 * Accessibility Repository Service
 * Manages accessibility, elderly mode, and child care mode settings
 */

import {
  AccessibilitySettings,
  ElderlyModeSettings,
  ChildCareModeSettings,
  LanguageSettings,
} from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class AccessibilityRepository {
  /**
   * Create accessibility settings
   */
  async createAccessibilitySettings(userId: string): Promise<AccessibilitySettings> {
    const settings: AccessibilitySettings = {
      id: generateId(),
      user_id: userId,
      mode: 'standard',
      large_buttons: false,
      high_contrast: false,
      simplified_navigation: false,
      voice_first: false,
      reduced_complexity: false,
      font_size_scale: 1.0,
      animation_speed: 1.0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.insertAccessibilitySettings(settings);
    return settings;
  }

  /**
   * Get accessibility settings for a user
   */
  async getAccessibilitySettingsForUser(userId: string): Promise<AccessibilitySettings> {
    const existing = await sqliteService.getAccessibilitySettingsForUser(userId);
    if (existing) {
      return existing;
    }

    // Create default settings if none exist
    return await this.createAccessibilitySettings(userId);
  }

  /**
   * Update accessibility settings
   */
  async updateAccessibilitySettings(settings: AccessibilitySettings): Promise<void> {
    settings.updated_at = new Date().toISOString();
    await sqliteService.updateAccessibilitySettings(settings);
  }

  /**
   * Create language settings
   */
  async createLanguageSettings(userId: string): Promise<LanguageSettings> {
    const settings: LanguageSettings = {
      id: generateId(),
      user_id: userId,
      primary_language: 'english',
      secondary_language: undefined,
      auto_translate: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.insertLanguageSettings(settings);
    return settings;
  }

  /**
   * Get language settings for a user
   */
  async getLanguageSettingsForUser(userId: string): Promise<LanguageSettings> {
    const existing = await sqliteService.getLanguageSettingsForUser(userId);
    if (existing) {
      return existing;
    }

    // Create default settings if none exist
    return await this.createLanguageSettings(userId);
  }

  /**
   * Update language settings
   */
  async updateLanguageSettings(settings: LanguageSettings): Promise<void> {
    settings.updated_at = new Date().toISOString();
    await sqliteService.updateLanguageSettings(settings);
  }

  /**
   * Enable elderly mode
   */
  async enableElderlyMode(userId: string): Promise<AccessibilitySettings> {
    const settings = await this.getAccessibilitySettingsForUser(userId);
    settings.mode = 'elderly';
    settings.large_buttons = true;
    settings.high_contrast = true;
    settings.simplified_navigation = true;
    settings.voice_first = true;
    settings.reduced_complexity = true;
    settings.font_size_scale = 1.3;
    settings.animation_speed = 0.8;
    
    await this.updateAccessibilitySettings(settings);
    return settings;
  }

  /**
   * Enable child care mode
   */
  async enableChildCareMode(userId: string): Promise<AccessibilitySettings> {
    const settings = await this.getAccessibilitySettingsForUser(userId);
    settings.mode = 'child_care';
    settings.large_buttons = true;
    settings.simplified_navigation = true;
    settings.reduced_complexity = true;
    settings.font_size_scale = 1.1;
    
    await this.updateAccessibilitySettings(settings);
    return settings;
  }

  /**
   * Reset to standard mode
   */
  async resetToStandardMode(userId: string): Promise<AccessibilitySettings> {
    const settings = await this.getAccessibilitySettingsForUser(userId);
    settings.mode = 'standard';
    settings.large_buttons = false;
    settings.high_contrast = false;
    settings.simplified_navigation = false;
    settings.voice_first = false;
    settings.reduced_complexity = false;
    settings.font_size_scale = 1.0;
    settings.animation_speed = 1.0;
    
    await this.updateAccessibilitySettings(settings);
    return settings;
  }
}

export const accessibilityRepository = new AccessibilityRepository();
