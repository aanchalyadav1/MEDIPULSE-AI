/**
 * Adherence Analytics Service
 * Calculates and analyzes medication adherence patterns
 */

import { AdherenceAnalytics, AdherenceSummary, TrendDataPoint } from '../types';
import { analyticsRepository } from './analyticsRepository';

export class AdherenceAnalyticsService {
  /**
   * Calculate adherence analytics for a period
   */
  async calculateAdherenceAnalytics(
    userId: string,
    medicationLogs: any[],
    periodStart: string,
    periodEnd: string
  ): Promise<AdherenceAnalytics> {
    const totalMedications = medicationLogs.length;
    const takenCount = medicationLogs.filter((log) => log.status === 'taken').length;
    const missedCount = medicationLogs.filter((log) => log.status === 'missed').length;
    const delayedCount = medicationLogs.filter((log) => log.delayed_minutes > 15).length;

    const adherencePercentage = totalMedications > 0
      ? (takenCount / totalMedications) * 100
      : 0;

    const averageDelayMinutes =
      medicationLogs.length > 0
        ? medicationLogs.reduce((sum: number, log: any) => sum + (log.delayed_minutes || 0), 0) /
          medicationLogs.length
        : 0;

    const consistencyScore = this.calculateConsistencyScore(medicationLogs);

    return await analyticsRepository.createAdherenceAnalytics(userId, periodStart, periodEnd, {
      adherencePercentage,
      totalMedications,
      takenCount,
      missedCount,
      delayedCount,
      averageDelayMinutes,
      consistencyScore,
    });
  }

  /**
   * Calculate consistency score based on timing patterns
   */
  private calculateConsistencyScore(logs: any[]): number {
    if (logs.length === 0) return 0;

    const timeVariations: number[] = [];
    for (let i = 1; i < logs.length; i++) {
      const prevTime = new Date(logs[i - 1].taken_at).getTime();
      const currTime = new Date(logs[i].taken_at).getTime();
      const variation = Math.abs(currTime - prevTime);
      timeVariations.push(variation);
    }

    const avgVariation =
      timeVariations.reduce((sum, val) => sum + val, 0) / timeVariations.length;
    const maxVariation = Math.max(...timeVariations);

    // Lower variation = higher consistency
    const score = Math.max(0, 100 - (avgVariation / maxVariation) * 50);
    return Math.round(score);
  }

  /**
   * Get adherence summary
   */
  async getAdherenceSummary(userId: string): Promise<AdherenceSummary> {
    const analytics = await analyticsRepository.getAdherenceAnalyticsForUser(userId);
    
    if (analytics.length === 0) {
      return {
        overall_percentage: 0,
        this_week: 0,
        last_week: 0,
        trend: 'stable',
        streak_days: 0,
      };
    }

    const latest = analytics[0];
    const thisWeek = latest.adherence_percentage;
    const lastWeek = analytics.length > 1 ? analytics[1].adherence_percentage : thisWeek;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (thisWeek > lastWeek + 5) trend = 'up';
    else if (thisWeek < lastWeek - 5) trend = 'down';

    return {
      overall_percentage: latest.adherence_percentage,
      this_week: thisWeek,
      last_week: lastWeek,
      trend,
      streak_days: this.calculateStreakDays(analytics),
    };
  }

  /**
   * Calculate streak days
   */
  private calculateStreakDays(analytics: AdherenceAnalytics[]): number {
    let streak = 0;
    for (const record of analytics) {
      if (record.adherence_percentage >= 90) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  /**
   * Generate weekly trend data points
   */
  async generateWeeklyTrends(userId: string, weeks: number = 8): Promise<TrendDataPoint[]> {
    const analytics = await analyticsRepository.getAdherenceAnalyticsForUser(userId);
    const trends: TrendDataPoint[] = [];

    for (let i = 0; i < Math.min(weeks, analytics.length); i++) {
      const record = analytics[i];
      trends.push({
        date: record.period_start,
        value: record.adherence_percentage,
        label: `Week ${i + 1}`,
      });
    }

    return trends;
  }
}

export const adherenceAnalyticsService = new AdherenceAnalyticsService();
