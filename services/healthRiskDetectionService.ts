/**
 * Health Risk Detection Service
 * Detects and analyzes health risks based on adherence patterns
 */

import { HealthRiskIndicator } from '../types';
import { analyticsRepository } from './analyticsRepository';

export class HealthRiskDetectionService {
  /**
   * Analyze health risks for a user
   */
  async analyzeHealthRisks(userId: string, adherenceData: any[]): Promise<HealthRiskIndicator> {
    const riskFactors: string[] = [];
    let missedMedicineTrend = 0;
    let routineConsistency = 100;
    let delayedConfirmationRate = 0;
    let adherenceDeclineRate = 0;

    // Analyze missed medicine trend
    const missedCount = adherenceData.filter((d) => d.status === 'missed').length;
    missedMedicineTrend = (missedCount / adherenceData.length) * 100;

    if (missedMedicineTrend > 20) {
      riskFactors.push('High missed medication rate');
    }

    // Analyze routine consistency
    const takenOnTime = adherenceData.filter(
      (d) => d.status === 'taken' && d.delayed_minutes <= 15
    ).length;
    routineConsistency = (takenOnTime / adherenceData.length) * 100;

    if (routineConsistency < 70) {
      riskFactors.push('Poor routine consistency');
    }

    // Analyze delayed confirmations
    const delayedCount = adherenceData.filter((d) => d.delayed_minutes > 30).length;
    delayedConfirmationRate = (delayedCount / adherenceData.length) * 100;

    if (delayedConfirmationRate > 30) {
      riskFactors.push('Frequent delayed confirmations');
    }

    // Analyze adherence decline (compare recent with older data)
    if (adherenceData.length >= 14) {
      const recent = adherenceData.slice(0, 7);
      const older = adherenceData.slice(7, 14);

      const recentAdherence =
        recent.filter((d) => d.status === 'taken').length / recent.length;
      const olderAdherence =
        older.filter((d) => d.status === 'taken').length / older.length;

      adherenceDeclineRate = (olderAdherence - recentAdherence) * 100;

      if (adherenceDeclineRate > 15) {
        riskFactors.push('Declining adherence trend');
      }
    }

    // Calculate overall risk score
    const overallScore = this.calculateOverallScore(
      missedMedicineTrend,
      routineConsistency,
      delayedConfirmationRate,
      adherenceDeclineRate
    );

    // Determine risk level
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    if (overallScore >= 70) riskLevel = 'high';
    else if (overallScore >= 40) riskLevel = 'medium';

    return await analyticsRepository.createHealthRiskIndicator(userId, {
      riskLevel,
      riskFactors,
      missedMedicineTrend,
      routineConsistency,
      delayedConfirmationRate,
      adherenceDeclineRate,
      overallScore,
    });
  }

  /**
   * Calculate overall risk score
   */
  private calculateOverallScore(
    missedTrend: number,
    consistency: number,
    delayedRate: number,
    declineRate: number
  ): number {
    // Higher score = higher risk
    const missedScore = missedTrend * 1.5;
    const consistencyScore = (100 - consistency) * 1.2;
    const delayedScore = delayedRate * 1.0;
    const declineScore = Math.max(0, declineRate) * 1.5;

    const totalScore = missedScore + consistencyScore + delayedScore + declineScore;
    return Math.min(100, totalScore);
  }

  /**
   * Get current health risk for a user
   */
  async getCurrentHealthRisk(userId: string): Promise<HealthRiskIndicator | null> {
    return await analyticsRepository.getHealthRiskIndicatorForUser(userId);
  }

  /**
   * Get risk recommendations based on risk level
   */
  getRiskRecommendations(riskLevel: 'low' | 'medium' | 'high'): string[] {
    switch (riskLevel) {
      case 'high':
        return [
          'Consider setting up caregiver monitoring',
          'Review medication schedule with healthcare provider',
          'Enable additional reminder notifications',
          'Consider simplified medication regimen',
        ];
      case 'medium':
        return [
          'Review reminder timing',
          'Consider adding voice reminders',
          'Track adherence patterns more closely',
        ];
      case 'low':
        return [
          'Continue current routine',
          'Maintain regular medication schedule',
        ];
    }
  }
}

export const healthRiskDetectionService = new HealthRiskDetectionService();
