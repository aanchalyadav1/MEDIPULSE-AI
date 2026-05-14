/**
 * AI Insights Zustand Store
 * Manages AI insights and behavioral tracking state
 */

import { create } from 'zustand';
import { AIInsight, BehaviorEvent } from '../types';
import { adherenceInsightsService } from '../services/adherenceInsightsService';
import { behavioralTrackingService } from '../services/behavioralTrackingService';

interface AIInsightsState {
  insights: AIInsight[];
  behaviorEvents: BehaviorEvent[];
  loading: boolean;
  error: string | null;
  
  // Actions
  getInsights: (userId: string) => Promise<void>;
  analyzeAdherence: (userId: string, adherenceData: any[]) => Promise<void>;
  generateMotivationalInsight: (userId: string, streakDays: number) => Promise<void>;
  trackBehaviorEvent: (
    userId: string,
    interactionType: string,
    medicationReminderId?: string,
    dependentId?: string,
    details?: Record<string, any>
  ) => Promise<void>;
  getBehaviorEvents: (userId: string, limit?: number) => Promise<void>;
  getBehaviorTrends: (userId: string, days?: number) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAIInsightsStore = create<AIInsightsState>((set, get) => ({
  insights: [],
  behaviorEvents: [],
  loading: false,
  error: null,

  getInsights: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const insights = await adherenceInsightsService.getInsightsForUser(userId);
      set({ insights });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load insights' });
    } finally {
      set({ loading: false });
    }
  },

  analyzeAdherence: async (userId: string, adherenceData: any[]) => {
    set({ loading: true, error: null });
    
    try {
      const insights = await adherenceInsightsService.analyzeAdherence(userId, adherenceData);
      set(state => ({
        insights: [...insights, ...state.insights],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to analyze adherence' });
    } finally {
      set({ loading: false });
    }
  },

  generateMotivationalInsight: async (userId: string, streakDays: number) => {
    set({ loading: true, error: null });
    
    try {
      const insight = await adherenceInsightsService.generateMotivationalInsight(userId, streakDays);
      set(state => ({
        insights: [insight, ...state.insights],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to generate insight' });
    } finally {
      set({ loading: false });
    }
  },

  trackBehaviorEvent: async (
    userId: string,
    interactionType: string,
    medicationReminderId?: string,
    dependentId?: string,
    details?: Record<string, any>
  ) => {
    try {
      const event = await behavioralTrackingService.trackEvent(
        userId,
        interactionType as any,
        medicationReminderId,
        dependentId,
        details
      );
      set(state => ({
        behaviorEvents: [event, ...state.behaviorEvents],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to track event' });
    }
  },

  getBehaviorEvents: async (userId: string, limit?: number) => {
    set({ loading: true, error: null });
    
    try {
      const events = await behavioralTrackingService.getEventsForUser(userId, limit);
      set({ behaviorEvents: events });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load behavior events' });
    } finally {
      set({ loading: false });
    }
  },

  getBehaviorTrends: async (userId: string, days?: number) => {
    set({ loading: true, error: null });
    
    try {
      const trends = await behavioralTrackingService.getRecentTrends(userId, days);
      console.log('Behavior trends:', trends);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load behavior trends' });
    } finally {
      set({ loading: false });
    }
  },

  setError: (error: string | null) => set({ error }),
}));
