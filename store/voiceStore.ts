/**
 * Voice Zustand Store
 * Manages voice settings and speech state
 */

import { create } from 'zustand';
import { VoiceSettings, Language, VoiceGender } from '../types';
import { voiceService } from '../services/voiceService';

interface VoiceState {
  settings: VoiceSettings | null;
  isSpeaking: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  initialize: (userId: string) => Promise<void>;
  speak: (text: string, language?: Language) => Promise<void>;
  speakReminder: (medicationName: string, dosage: string, time: string) => Promise<void>;
  speakConfirmation: (action: string) => Promise<void>;
  speakNavigation: (instruction: string) => Promise<void>;
  stop: () => Promise<void>;
  updateSettings: (settings: VoiceSettings) => Promise<void>;
  checkSpeaking: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  settings: null,
  isSpeaking: false,
  loading: false,
  error: null,

  initialize: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await voiceService.initialize(userId);
      const settings = voiceService.getSettings();
      set({ settings });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to initialize voice' });
    } finally {
      set({ loading: false });
    }
  },

  speak: async (text: string, language?: Language) => {
    set({ error: null });
    
    try {
      await voiceService.speak(text, language);
      await get().checkSpeaking();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to speak' });
    }
  },

  speakReminder: async (medicationName: string, dosage: string, time: string) => {
    set({ error: null });
    
    try {
      await voiceService.speakReminder(medicationName, dosage, time);
      await get().checkSpeaking();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to speak reminder' });
    }
  },

  speakConfirmation: async (action: string) => {
    set({ error: null });
    
    try {
      await voiceService.speakConfirmation(action);
      await get().checkSpeaking();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to speak confirmation' });
    }
  },

  speakNavigation: async (instruction: string) => {
    set({ error: null });
    
    try {
      await voiceService.speakNavigation(instruction);
      await get().checkSpeaking();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to speak navigation' });
    }
  },

  stop: async () => {
    try {
      await voiceService.stop();
      set({ isSpeaking: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to stop speech' });
    }
  },

  updateSettings: async (settings: VoiceSettings) => {
    set({ loading: true, error: null });
    
    try {
      await voiceService.updateSettings(settings);
      set({ settings });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update settings' });
    } finally {
      set({ loading: false });
    }
  },

  checkSpeaking: async () => {
    try {
      const speaking = await voiceService.isSpeaking();
      set({ isSpeaking: speaking });
    } catch (error) {
      console.error('Failed to check speaking status:', error);
    }
  },

  setError: (error: string | null) => set({ error }),
}));
