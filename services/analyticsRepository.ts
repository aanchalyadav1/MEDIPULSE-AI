/**
 * Analytics Repository Service
 * Manages adherence analytics and health risk indicators
 */

import {
  AdherenceAnalytics,
  WeeklyTrend,
  HealthRiskIndicator,
  MedicineConsistency,
} from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class AnalyticsRepository {
  /**
   * Create adherence analytics record
   */
  async createAdherenceAnalytics(
    userId: string,
    periodStart: string,
    periodEnd: string,
    data: {
      adherencePercentage: number;
      totalMedications: number;
      takenCount: number;
      missedCount: number;
      delayedCount: number;
      averageDelayMinutes: number;
      consistencyScore: number;
    }
  ): Promise<AdherenceAnalytics> {
    const analytics: AdherenceAnalytics = {
      id: generateId(),
      user_id: userId,
      period_start: periodStart,
      period_end: periodEnd,
      adherence_percentage: data.adherencePercentage,
      total_medications: data.totalMedications,
      taken_count: data.takenCount,
      missed_count: data.missedCount,
      delayed_count: data.delayedCount,
      average_delay_minutes: data.averageDelayMinutes,
      consistency_score: data.consistencyScore,
      confidence_level: this.calculateConfidenceLevel(data),
      created_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.insertAdherenceAnalytics(analytics);
    return analytics;
  }

  /**
   * Get adherence analytics for a user
   */
  async getAdherenceAnalyticsForUser(userId: string): Promise<AdherenceAnalytics[]> {
    return await sqliteService.getAdherenceAnalyticsForUser(userId);
  }

  /**
   * Create health risk indicator
   */
  async createHealthRiskIndicator(
    userId: string,
    riskData: {
      riskLevel: 'low' | 'medium' | 'high';
      riskFactors: string[];
      missedMedicineTrend: number;
      routineConsistency: number;
      delayedConfirmationRate: number;
      adherenceDeclineRate: number;
      overallScore: number;
    }
  ): Promise<HealthRiskIndicator> {
    const indicator: HealthRiskIndicator = {
      id: generateId(),
      user_id: userId,
      risk_level: riskData.riskLevel,
      risk_factors: riskData.riskFactors,
      missed_medicine_trend: riskData.missedMedicineTrend,
      routine_consistency: riskData.routineConsistency,
      delayed_confirmation_rate: riskData.delayedConfirmationRate,
      adherence_decline_rate: riskData.adherenceDeclineRate,
      overall_score: riskData.overallScore,
      generated_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      synced: false,
    };

    await sqliteService.insertHealthRiskIndicator(indicator);
    return indicator;
  }

  /**
   * Get current health risk indicator for a user
   */
  async getHealthRiskIndicatorForUser(userId: string): Promise<HealthRiskIndicator | null> {
    return await sqliteService.getHealthRiskIndicatorForUser(userId);
  }

  /**
   * Calculate confidence level based on data quality
   */
  private calculateConfidenceLevel(data: any): 'low' | 'medium' | 'high' {
    if (data.totalMedications < 5) return 'low';
    if (data.totalMedications < 10) return 'medium';
    return 'high';
  }
}

export const analyticsRepository = new AnalyticsRepository();
