/**
 * Analytics Zustand Store
 * Manages analytics state
 */

import { create } from 'zustand';
import { AdherenceAnalytics, HealthRiskIndicator, AdherenceSummary, TrendDataPoint } from '../types';
import { adherenceAnalyticsService } from '../services/adherenceAnalyticsService';
import { healthRiskDetectionService } from '../services/healthRiskDetectionService';

interface AnalyticsState {
  adherenceAnalytics: AdherenceAnalytics[];
  healthRisk: HealthRiskIndicator | null;
  adherenceSummary: AdherenceSummary | null;
  weeklyTrends: TrendDataPoint[];
  loading: boolean;
  error: string | null;
  
  // Actions
  loadAdherenceAnalytics: (userId: string) => Promise<void>;
  calculateAdherenceAnalytics: (userId: string, medicationLogs: any[], periodStart: string, periodEnd: string) => Promise<void>;
  loadHealthRisk: (userId: string) => Promise<void>;
  analyzeHealthRisks: (userId: string, adherenceData: any[]) => Promise<void>;
  loadAdherenceSummary: (userId: string) => Promise<void>;
  loadWeeklyTrends: (userId: string) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  adherenceAnalytics: [],
  healthRisk: null,
  adherenceSummary: null,
  weeklyTrends: [],
  loading: false,
  error: null,

  loadAdherenceAnalytics: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const analytics = await adherenceAnalyticsService.calculateAdherenceAnalytics(
        userId,
        [],
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        new Date().toISOString()
      );
      set(state => ({
        adherenceAnalytics: [analytics, ...state.adherenceAnalytics],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load analytics' });
    } finally {
      set({ loading: false });
    }
  },

  calculateAdherenceAnalytics: async (userId: string, medicationLogs: any[], periodStart: string, periodEnd: string) => {
    set({ loading: true, error: null });
    
    try {
      const analytics = await adherenceAnalyticsService.calculateAdherenceAnalytics(
        userId,
        medicationLogs,
        periodStart,
        periodEnd
      );
      set(state => ({
        adherenceAnalytics: [analytics, ...state.adherenceAnalytics],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to calculate analytics' });
    } finally {
      set({ loading: false });
    }
  },

  loadHealthRisk: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const risk = await healthRiskDetectionService.getCurrentHealthRisk(userId);
      set({ healthRisk: risk });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load health risk' });
    } finally {
      set({ loading: false });
    }
  },

  analyzeHealthRisks: async (userId: string, adherenceData: any[]) => {
    set({ loading: true, error: null });
    
    try {
      const risk = await healthRiskDetectionService.analyzeHealthRisks(userId, adherenceData);
      set({ healthRisk: risk });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to analyze health risks' });
    } finally {
      set({ loading: false });
    }
  },

  loadAdherenceSummary: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const summary = await adherenceAnalyticsService.getAdherenceSummary(userId);
      set({ adherenceSummary: summary });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load adherence summary' });
    } finally {
      set({ loading: false });
    }
  },

  loadWeeklyTrends: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const trends = await adherenceAnalyticsService.generateWeeklyTrends(userId);
      set({ weeklyTrends: trends });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load weekly trends' });
    } finally {
      set({ loading: false });
    }
  },

  setError: (error: string | null) => set({ error }),
}));
