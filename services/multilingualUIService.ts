/**
 * Multilingual UI Service
 * Manages language settings and translations
 */

import { SupportedLanguage, Translation, LanguageSettings } from '../types';
import { accessibilityRepository } from './accessibilityRepository';

// Translation dictionary
const TRANSLATIONS: Record<string, Record<SupportedLanguage, string>> = {
  'dashboard.title': {
    english: 'Dashboard',
    hindi: 'डैशबोर्ड',
    spanish: 'Panel',
    french: 'Tableau de bord',
    german: 'Armaturenbrett',
  },
  'medications.title': {
    english: 'Medications',
    hindi: 'दवाएं',
    spanish: 'Medicamentos',
    french: 'Médicaments',
    german: 'Medikamente',
  },
  'reminders.title': {
    english: 'Reminders',
    hindi: 'अनुस्मारक',
    spanish: 'Recordatorios',
    french: 'Rappels',
    german: 'Erinnerungen',
  },
  'family.title': {
    english: 'Family',
    hindi: 'परिवार',
    spanish: 'Familia',
    french: 'Famille',
    german: 'Familie',
  },
  'settings.title': {
    english: 'Settings',
    hindi: 'सेटिंग्स',
    spanish: 'Configuración',
    french: 'Paramètres',
    german: 'Einstellungen',
  },
  'ai.chatbot.title': {
    english: 'AI Care Companion',
    hindi: 'AI देखभाल साथी',
    spanish: 'Compañero de Cuidado IA',
    french: 'Compagnon de Soins IA',
    german: 'KI-Pflegebegleiter',
  },
  'analytics.title': {
    english: 'Analytics',
    hindi: 'विश्लेषण',
    spanish: 'Análisis',
    french: 'Analyses',
    german: 'Analysen',
  },
  'voice.settings.title': {
    english: 'Voice Settings',
    hindi: 'आवाज़ सेटिंग्स',
    spanish: 'Configuración de Voz',
    french: 'Paramètres Vocaux',
    german: 'Spracheinstellungen',
  },
};

export class MultilingualUIService {
  /**
   * Get language settings for a user
   */
  async getLanguageSettings(userId: string): Promise<LanguageSettings> {
    return await accessibilityRepository.getLanguageSettingsForUser(userId);
  }

  /**
   * Update language settings
   */
  async updateLanguageSettings(settings: LanguageSettings): Promise<void> {
    await accessibilityRepository.updateLanguageSettings(settings);
  }

  /**
   * Set primary language
   */
  async setPrimaryLanguage(userId: string, language: SupportedLanguage): Promise<void> {
    const settings = await this.getLanguageSettings(userId);
    settings.primary_language = language;
    await this.updateLanguageSettings(settings);
  }

  /**
   * Get translation for a key
   */
  getTranslation(key: string, language: SupportedLanguage): string {
    return TRANSLATIONS[key]?.[language] || TRANSLATIONS[key]?.english || key;
  }

  /**
   * Translate text
   */
  translate(text: string, language: SupportedLanguage): string {
    // Simple lookup-based translation
    const key = text.toLowerCase().replace(/\s+/g, '.');
    return this.getTranslation(key, language);
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages(): SupportedLanguage[] {
    return ['english', 'hindi', 'spanish', 'french', 'german'];
  }

  /**
   * Get language display name
   */
  getLanguageDisplayName(language: SupportedLanguage): string {
    const names: Record<SupportedLanguage, string> = {
      english: 'English',
      hindi: 'हिंदी',
      spanish: 'Español',
      french: 'Français',
      german: 'Deutsch',
    };
    return names[language];
  }

  /**
   * Check if language is supported
   */
  isLanguageSupported(language: string): language is SupportedLanguage {
    return this.getSupportedLanguages().includes(language as SupportedLanguage);
  }

  /**
   * Get RTL (right-to-left) status for language
   */
  isRTL(language: SupportedLanguage): boolean {
    // Currently none of the supported languages are RTL
    // This is prepared for future Arabic, Hebrew, etc.
    return false;
  }
}

export const multilingualUIService = new MultilingualUIService();
