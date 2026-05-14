/**
 * Escalation Store - Zustand store for escalation event management
 */

import { create } from 'zustand';
import { EscalationEvent, EscalationLevel } from '../types';
import { escalationService } from '../services/escalationService';

interface EscalationState {
  events: EscalationEvent[];
  activeEvents: EscalationEvent[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchEvents: (dependentId: string) => Promise<void>;
  fetchActiveEvents: () => Promise<void>;
  createEvent: (dependentId: string, data: any) => Promise<EscalationEvent>;
  updateEvent: (eventId: string, updates: Partial<EscalationEvent>) => Promise<void>;
  escalateEvent: (eventId: string, notifiedUsers: string[]) => Promise<void>;
  acknowledgeEvent: (eventId: string, acknowledgedBy: string) => Promise<void>;
  resolveEvent: (eventId: string) => Promise<void>;
  
  // Smart escalation actions
  processMissedMedication: (dependentId: string, medicationLogId: string, missedTime: string) => Promise<EscalationEvent>;
  escalateToFamilyAlert: (dependentId: string, medicationLogId: string, familyUserIds: string[]) => Promise<EscalationEvent>;
  escalateToCaregiverAlert: (dependentId: string, medicationLogId: string, caregiverIds: string[]) => Promise<EscalationEvent>;
  escalateToOrganizationAlert: (dependentId: string, medicationLogId: string, organizationUserIds: string[]) => Promise<EscalationEvent>;
  
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useEscalationStore = create<EscalationState>((set, get) => ({
  events: [],
  activeEvents: [],
  loading: false,
  error: null,

  fetchEvents: async (dependentId: string) => {
    set({ loading: true, error: null });
    try {
      const events = await escalationService.getEscalationEventsForDependent(dependentId);
      set({ events, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchActiveEvents: async () => {
    set({ loading: true, error: null });
    try {
      const activeEvents = await escalationService.getActiveEscalationEvents();
      set({ activeEvents, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createEvent: async (dependentId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.createEscalationEvent(dependentId, data);
      set((state) => ({
        events: [event, ...state.events],
        activeEvents: !event.resolved ? [event, ...state.activeEvents] : state.activeEvents,
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateEvent: async (eventId: string, updates: Partial<EscalationEvent>) => {
    set({ loading: true, error: null });
    try {
      await escalationService.updateEscalationEvent(eventId, updates);
      set((state) => ({
        events: state.events.map((e) =>
          e.id === eventId ? { ...e, ...updates } : e
        ),
        activeEvents: state.activeEvents.map((e) =>
          e.id === eventId ? { ...e, ...updates } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  escalateEvent: async (eventId: string, notifiedUsers: string[]) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.escalateEvent(eventId, notifiedUsers);
      set((state) => ({
        events: state.events.map((e) =>
          e.id === eventId ? event : e
        ),
        activeEvents: state.activeEvents.map((e) =>
          e.id === eventId ? event : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  acknowledgeEvent: async (eventId: string, acknowledgedBy: string) => {
    set({ loading: true, error: null });
    try {
      await escalationService.acknowledgeEscalationEvent(eventId, acknowledgedBy);
      set((state) => ({
        events: state.events.map((e) =>
          e.id === eventId ? { ...e, acknowledged_at: new Date().toISOString(), acknowledged_by: acknowledgedBy } : e
        ),
        activeEvents: state.activeEvents.map((e) =>
          e.id === eventId ? { ...e, acknowledged_at: new Date().toISOString(), acknowledged_by: acknowledgedBy } : e
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  resolveEvent: async (eventId: string) => {
    set({ loading: true, error: null });
    try {
      await escalationService.resolveEscalationEvent(eventId);
      set((state) => ({
        events: state.events.map((e) =>
          e.id === eventId ? { ...e, resolved: true, resolved_at: new Date().toISOString() } : e
        ),
        activeEvents: state.activeEvents.filter((e) => e.id !== eventId),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  processMissedMedication: async (dependentId: string, medicationLogId: string, missedTime: string) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.processMissedMedication(dependentId, medicationLogId, missedTime);
      set((state) => ({
        events: [event, ...state.events],
        activeEvents: [event, ...state.activeEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  escalateToFamilyAlert: async (dependentId: string, medicationLogId: string, familyUserIds: string[]) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.escalateToFamilyAlert(dependentId, medicationLogId, familyUserIds);
      set((state) => ({
        events: [event, ...state.events],
        activeEvents: [event, ...state.activeEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  escalateToCaregiverAlert: async (dependentId: string, medicationLogId: string, caregiverIds: string[]) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.escalateToCaregiverAlert(dependentId, medicationLogId, caregiverIds);
      set((state) => ({
        events: [event, ...state.events],
        activeEvents: [event, ...state.activeEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  escalateToOrganizationAlert: async (dependentId: string, medicationLogId: string, organizationUserIds: string[]) => {
    set({ loading: true, error: null });
    try {
      const event = await escalationService.escalateToOrganizationAlert(dependentId, medicationLogId, organizationUserIds);
      set((state) => ({
        events: [event, ...state.events],
        activeEvents: [event, ...state.activeEvents],
        loading: false,
      }));
      return event;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  setError: (error: string | null) => set({ error }),
  clearError: () => set({ error: null }),
}));
