/**
 * Accessibility Zustand Store
 * Manages accessibility and language settings
 */

import { create } from 'zustand';
import { AccessibilitySettings, LanguageSettings, SupportedLanguage } from '../types';
import { accessibilityRepository } from '../services/accessibilityRepository';
import { elderlyModeService } from '../services/elderlyModeService';
import { childCareModeService } from '../services/childCareModeService';
import { multilingualUIService } from '../services/multilingualUIService';

interface AccessibilityState {
  accessibilitySettings: AccessibilitySettings | null;
  languageSettings: LanguageSettings | null;
  isElderlyMode: boolean;
  isChildCareMode: boolean;
  currentLanguage: SupportedLanguage;
  loading: boolean;
  error: string | null;
  
  // Actions
  loadAccessibilitySettings: (userId: string) => Promise<void>;
  loadLanguageSettings: (userId: string) => Promise<void>;
  updateAccessibilitySettings: (settings: AccessibilitySettings) => Promise<void>;
  updateLanguageSettings: (settings: LanguageSettings) => Promise<void>;
  enableElderlyMode: (userId: string) => Promise<void>;
  disableElderlyMode: (userId: string) => Promise<void>;
  enableChildCareMode: (userId: string) => Promise<void>;
  disableChildCareMode: (userId: string) => Promise<void>;
  setLanguage: (userId: string, language: SupportedLanguage) => Promise<void>;
  translate: (key: string) => string;
  setError: (error: string | null) => void;
}

export const useAccessibilityStore = create<AccessibilityState>((set, get) => ({
  accessibilitySettings: null,
  languageSettings: null,
  isElderlyMode: false,
  isChildCareMode: false,
  currentLanguage: 'english',
  loading: false,
  error: null,

  loadAccessibilitySettings: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
      set({ 
        accessibilitySettings: settings,
        isElderlyMode: settings.mode === 'elderly',
        isChildCareMode: settings.mode === 'child_care',
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load accessibility settings' });
    } finally {
      set({ loading: false });
    }
  },

  loadLanguageSettings: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const settings = await accessibilityRepository.getLanguageSettingsForUser(userId);
      set({ 
        languageSettings: settings,
        currentLanguage: settings.primary_language,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load language settings' });
    } finally {
      set({ loading: false });
    }
  },

  updateAccessibilitySettings: async (settings: AccessibilitySettings) => {
    set({ loading: true, error: null });
    
    try {
      await accessibilityRepository.updateAccessibilitySettings(settings);
      set({ 
        accessibilitySettings: settings,
        isElderlyMode: settings.mode === 'elderly',
        isChildCareMode: settings.mode === 'child_care',
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update accessibility settings' });
    } finally {
      set({ loading: false });
    }
  },

  updateLanguageSettings: async (settings: LanguageSettings) => {
    set({ loading: true, error: null });
    
    try {
      await accessibilityRepository.updateLanguageSettings(settings);
      set({ 
        languageSettings: settings,
        currentLanguage: settings.primary_language,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update language settings' });
    } finally {
      set({ loading: false });
    }
  },

  enableElderlyMode: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await elderlyModeService.enableElderlyMode(userId);
      const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
      set({ 
        accessibilitySettings: settings,
        isElderlyMode: true,
        isChildCareMode: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to enable elderly mode' });
    } finally {
      set({ loading: false });
    }
  },

  disableElderlyMode: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await elderlyModeService.disableElderlyMode(userId);
      const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
      set({ 
        accessibilitySettings: settings,
        isElderlyMode: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to disable elderly mode' });
    } finally {
      set({ loading: false });
    }
  },

  enableChildCareMode: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await childCareModeService.enableChildCareMode(userId);
      const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
      set({ 
        accessibilitySettings: settings,
        isChildCareMode: true,
        isElderlyMode: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to enable child care mode' });
    } finally {
      set({ loading: false });
    }
  },

  disableChildCareMode: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await childCareModeService.disableChildCareMode(userId);
      const settings = await accessibilityRepository.getAccessibilitySettingsForUser(userId);
      set({ 
        accessibilitySettings: settings,
        isChildCareMode: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to disable child care mode' });
    } finally {
      set({ loading: false });
    }
  },

  setLanguage: async (userId: string, language: SupportedLanguage) => {
    set({ loading: true, error: null });
    
    try {
      await multilingualUIService.setPrimaryLanguage(userId, language);
      const settings = await accessibilityRepository.getLanguageSettingsForUser(userId);
      set({ 
        languageSettings: settings,
        currentLanguage: language,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to set language' });
    } finally {
      set({ loading: false });
    }
  },

  translate: (key: string) => {
    const { currentLanguage } = get();
    return multilingualUIService.getTranslation(key, currentLanguage);
  },

  setError: (error: string | null) => set({ error }),
}));
