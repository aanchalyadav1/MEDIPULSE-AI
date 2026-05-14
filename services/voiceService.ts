/**
 * Voice Service
 * Handles Expo Speech for text-to-speech and voice reminders
 */

import * as Speech from 'expo-speech';
import { voiceRepository } from './voiceRepository';
import { Language, VoiceSettings } from '../types';

export class VoiceService {
  private currentSettings: VoiceSettings | null = null;

  /**
   * Initialize voice service
   */
  async initialize(userId: string): Promise<void> {
    this.currentSettings = await voiceRepository.getVoiceSettingsForUser(userId);
  }

  /**
   * Speak text
   */
  async speak(text: string, language?: Language): Promise<void> {
    if (!this.currentSettings?.enabled) {
      return;
    }

    const lang = language || this.currentSettings.language;
    const options: Speech.SpeechOptions = {
      language: this.mapLanguageToCode(lang),
      rate: this.currentSettings.speech_rate,
      pitch: this.currentSettings.pitch,
    };

    try {
      await Speech.speak(text, options);
    } catch (error) {
      console.error('Speech error:', error);
    }
  }

  /**
   * Stop speaking
   */
  async stop(): Promise<void> {
    await Speech.stop();
  }

  /**
   * Check if speaking
   */
  async isSpeaking(): Promise<boolean> {
    return await Speech.isSpeakingAsync();
  }

  /**
   * Speak medication reminder
   */
  async speakReminder(medicationName: string, dosage: string, time: string): Promise<void> {
    if (!this.currentSettings?.text_to_speech_reminders) {
      return;
    }

    const messages: Record<Language, string> = {
      english: `Time to take ${medicationName}, ${dosage}. It's ${time}.`,
      hindi: `${medicationName}, ${dosage} लेने का समय है। यह ${time} है।`,
      spanish: `Es hora de tomar ${medicationName}, ${dosage}. Son las ${time}.`,
      french: `Il est temps de prendre ${medicationName}, ${dosage}. Il est ${time}.`,
      german: `Es ist Zeit, ${medicationName}, ${dosage} einzunehmen. Es ist ${time}.`,
    };

    const message = messages[this.currentSettings.language] || messages.english;
    await this.speak(message);
  }

  /**
   * Speak confirmation
   */
  async speakConfirmation(action: string): Promise<void> {
    if (!this.currentSettings?.voice_confirmations) {
      return;
    }

    const messages: Record<Language, string> = {
      english: `${action} confirmed.`,
      hindi: `${action} की पुष्टि हो गई।`,
      spanish: `${action} confirmado.`,
      french: `${action} confirmé.`,
      german: `${action} bestätigt.`,
    };

    const message = messages[this.currentSettings.language] || messages.english;
    await this.speak(message);
  }

  /**
   * Speak navigation instruction
   */
  async speakNavigation(instruction: string): Promise<void> {
    if (!this.currentSettings?.voice_navigation) {
      return;
    }

    await this.speak(instruction);
  }

  /**
   * Update voice settings
   */
  async updateSettings(settings: VoiceSettings): Promise<void> {
    await voiceRepository.updateVoiceSettings(settings);
    this.currentSettings = settings;
  }

  /**
   * Get current voice settings
   */
  getSettings(): VoiceSettings | null {
    return this.currentSettings;
  }

  /**
   * Map language to speech code
   */
  private mapLanguageToCode(language: Language): string {
    const codes: Record<Language, string> = {
      english: 'en-US',
      hindi: 'hi-IN',
      spanish: 'es-ES',
      french: 'fr-FR',
      german: 'de-DE',
    };

    return codes[language] || codes.english;
  }

  /**
   * Get available voices
   */
  async getAvailableVoices(): Promise<Speech.Voice[]> {
    return await Speech.getAvailableVoicesAsync();
  }
}

export const voiceService = new VoiceService();
