/**
 * SOS Store - Zustand store for SOS and emergency contact management
 */

import { create } from 'zustand';
import { EmergencyContact, SOSEvent } from '../types';
import { emergencyService } from '../services/emergencyService';

interface SOSState {
  contacts: EmergencyContact[];
  sosEvents: SOSEvent[];
  activeSOSEvents: SOSEvent[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchContacts: (userId: string) => Promise<void>;
  createContact: (userId: string, data: any) => Promise<EmergencyContact>;
  updateContact: (contactId: string, updates: Partial<EmergencyContact>) => Promise<void>;
  setAsPrimary: (contactId: string, userId: string) => Promise<void>;
  deleteContact: (contactId: string) => Promise<void>;
  reorderContacts: (userId: string, contactIds: string[]) => Promise<void>;
  
  fetchSOSEvents: (userId: string) => Promise<void>;
  fetchActiveSOSEvents: () => Promise<void>;
  createSOSEvent: (userId: string, data: any) => Promise<SOSEvent>;
  updateSOSEvent: (eventId: string, updates: Partial<SOSEvent>) => Promise<void>;
  triggerSOS: (userId: string, data: any) => Promise<SOSEvent>;
  notifyContacts: (eventId: string, contactIds: string[]) => Promise<void>;
  notifyCaregivers: (eventId: string, caregiverIds: string[]) => Promise<void>;
  markAsResponding: (eventId: string) => Promise<void>;
  resolveSOSEvent: (eventId: string, notes?: string) => Promise<void>;
  cancelSOSEvent: (eventId: string, notes?: string) => Promise<void>;
  
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useSOSStore = create<SOSState>((set, get) => ({
  contacts: [],
  sosEvents: [],
  activeSOSEvents: [],
  loading: false,
  error: null,

  fetchContacts: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const contacts = await emergencyService.getEmergencyContacts(userId);
      set({ contacts, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createContact: async (userId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const contact = await emergencyService.createEmergencyContact(userId, data);
      set((state) => ({
        contacts: [...state.contacts, contact],
        loading: false,
      }));
      return contact;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateContact: async (contactId: string, updates: Partial<EmergencyContact>) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.updateEmergencyContact(contactId, updates);
      set((state) => ({
        contacts: state.contacts.map((c) =>
          c.id === contactId ? { ...c, ...updates } : c
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  setAsPrimary: async (contactId: string, userId: string) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.setAsPrimaryContact(contactId, userId);
      set((state) => ({
        contacts: state.contacts.map((c) => ({
          ...c,
          is_primary: c.id === contactId,
        })),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  deleteContact: async (contactId: string) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.deleteEmergencyContact(contactId);
      set((state) => ({
        contacts: state.contacts.filter((c) => c.id !== contactId),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  reorderContacts: async (userId: string, contactIds: string[]) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.reorderContacts(userId, contactIds);
      await get().fetchContacts(userId);
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  fetchSOSEvents: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const sosEvents = await emergencyService.getSOSEventsForUser(userId);
      set({ sosEvents, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchActiveSOSEvents: async () => {
    set({ loading: true, error: null });
    try {
      const activeSOSEvents = await emergencyService.getActiveSOSEvents();
      set({ activeSOSEvents, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createSOSEvent: async (userId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const event = await emergencyService.createSOSEvent(userId, data);
      set((state) => ({
        sosEvents: [event, ...state.sosEvents],
        activeSOSEvents: [event, ...state.activeSOSEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateSOSEvent: async (eventId: string, updates: Partial<SOSEvent>) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.updateSOSEvent(eventId, updates);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, ...updates } : e
        ),
        activeSOSEvents: state.activeSOSEvents.map((e) =>
          e.id === eventId ? { ...e, ...updates } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  triggerSOS: async (userId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const event = await emergencyService.triggerSOS(userId, data);
      set((state) => ({
        sosEvents: [event, ...state.sosEvents],
        activeSOSEvents: [event, ...state.activeSOSEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  notifyContacts: async (eventId: string, contactIds: string[]) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.notifyContacts(eventId, contactIds);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, contacts_notified: [...e.contacts_notified, ...contactIds] } : e
        ),
        activeSOSEvents: state.activeSOSEvents.map((e) =>
          e.id === eventId ? { ...e, contacts_notified: [...e.contacts_notified, ...contactIds] } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  notifyCaregivers: async (eventId: string, caregiverIds: string[]) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.notifyCaregivers(eventId, caregiverIds);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, caregivers_notified: [...e.caregivers_notified, ...caregiverIds] } : e
        ),
        activeSOSEvents: state.activeSOSEvents.map((e) =>
          e.id === eventId ? { ...e, caregivers_notified: [...e.caregivers_notified, ...caregiverIds] } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  markAsResponding: async (eventId: string) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.markAsResponding(eventId);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, status: 'responding' } : e
        ),
        activeSOSEvents: state.activeSOSEvents.map((e) =>
          e.id === eventId ? { ...e, status: 'responding' } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  resolveSOSEvent: async (eventId: string, notes?: string) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.resolveSOSEvent(eventId, notes);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, status: 'resolved', resolved_at: new Date().toISOString(), notes } : e
        ),
        activeSOSEvents: state.activeSOSEvents.filter((e) => e.id !== eventId),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  cancelSOSEvent: async (eventId: string, notes?: string) => {
    set({ loading: true, error: null });
    try {
      await emergencyService.cancelSOSEvent(eventId, notes);
      set((state) => ({
        sosEvents: state.sosEvents.map((e) =>
          e.id === eventId ? { ...e, status: 'cancelled', resolved_at: new Date().toISOString(), notes } : e
        ),
        activeSOSEvents: state.activeSOSEvents.filter((e) => e.id !== eventId),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  setError: (error: string | null) => set({ error }),
  clearError: () => set({ error: null }),
}));
