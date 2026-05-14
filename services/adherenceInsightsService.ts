/**
 * AI Adherence Insights Service
 * Generates insights about medication adherence patterns
 */

import { AIInsight, InsightType, InsightSeverity } from '../types';
import { aiInsightsRepository } from './aiInsightsRepository';

export class AdherenceInsightsService {
  /**
   * Analyze adherence patterns and generate insights
   */
  async analyzeAdherence(userId: string, adherenceData: any[]): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    // Check for delayed confirmations
    const delayedInsights = this.checkDelayedConfirmations(userId, adherenceData);
    insights.push(...delayedInsights);

    // Check for missed reminders
    const missedInsights = this.checkMissedReminders(userId, adherenceData);
    insights.push(...missedInsights);

    // Check for improvement
    const improvementInsights = this.checkImprovement(userId, adherenceData);
    insights.push(...improvementInsights);

    // Check for risk patterns
    const riskInsights = this.checkRiskPatterns(userId, adherenceData);
    insights.push(...riskInsights);

    // Store insights
    for (const insight of insights) {
      await aiInsightsRepository.createAIInsight(insight);
    }

    return insights;
  }

  /**
   * Check for delayed confirmations
   */
  private checkDelayedConfirmations(userId: string, data: any[]): AIInsight[] {
    const insights: AIInsight[] = [];
    const delayedCount = data.filter(d => d.delayed_minutes > 30).length;

    if (delayedCount > 3) {
      insights.push({
        id: this.generateId(),
        user_id: userId,
        type: 'adherence_pattern' as InsightType,
        severity: 'warning' as InsightSeverity,
        title: 'Delayed Confirmations',
        message: `You frequently delay evening medicines. ${delayedCount} times in the last week.`,
        actionable: true,
        action_suggestion: 'Try setting reminders 15 minutes earlier',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        synced: false,
      });
    }

    return insights;
  }

  /**
   * Check for missed reminders
   */
  private checkMissedReminders(userId: string, data: any[]): AIInsight[] {
    const insights: AIInsight[] = [];
    const missedCount = data.filter(d => d.status === 'missed').length;

    if (missedCount > 2) {
      insights.push({
        id: this.generateId(),
        user_id: userId,
        type: 'risk_warning' as InsightType,
        severity: 'critical' as InsightSeverity,
        title: 'Missed Medications',
        message: `You missed ${missedCount} medication reminders this week.`,
        actionable: true,
        action_suggestion: 'Review your reminder schedule and consider adjusting times',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        synced: false,
      });
    }

    return insights;
  }

  /**
   * Check for improvement
   */
  private checkImprovement(userId: string, data: any[]): AIInsight[] {
    const insights: AIInsight[] = [];
    
    // Compare last week with previous week
    const thisWeek = data.filter(d => {
      const date = new Date(d.date);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return date >= weekAgo;
    });

    const previousWeek = data.filter(d => {
      const date = new Date(d.date);
      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return date >= twoWeeksAgo && date < weekAgo;
    });

    const thisWeekAdherence = thisWeek.filter(d => d.status === 'taken').length / thisWeek.length;
    const previousWeekAdherence = previousWeek.filter(d => d.status === 'taken').length / previousWeek.length;

    if (thisWeekAdherence > previousWeekAdherence && thisWeekAdherence > 0.8) {
      insights.push({
        id: this.generateId(),
        user_id: userId,
        type: 'improvement_recognition' as InsightType,
        severity: 'info' as InsightSeverity,
        title: 'Great Progress!',
        message: 'You improved consistency this week. Keep up the good work!',
        actionable: false,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        synced: false,
      });
    }

    return insights;
  }

  /**
   * Check for risk patterns
   */
  private checkRiskPatterns(userId: string, data: any[]): AIInsight[] {
    const insights: AIInsight[] = [];
    
    // Check for time patterns
    const eveningMisses = data.filter(d => {
      const hour = new Date(d.scheduled_time).getHours();
      return d.status === 'missed' && hour >= 18;
    }).length;

    if (eveningMisses > 2) {
      insights.push({
        id: this.generateId(),
        user_id: userId,
        type: 'behavioral_indicator' as InsightType,
        severity: 'warning' as InsightSeverity,
        title: 'Evening Adherence Risk',
        message: 'Adherence risk increasing. Evening doses are frequently missed.',
        actionable: true,
        action_suggestion: 'Consider moving evening doses earlier or setting additional reminders',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        synced: false,
      });
    }

    return insights;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get insights for a user
   */
  async getInsightsForUser(userId: string): Promise<AIInsight[]> {
    return await aiInsightsRepository.getAIInsightsForUser(userId);
  }

  /**
   * Generate motivational insight
   */
  async generateMotivationalInsight(userId: string, streakDays: number): Promise<AIInsight> {
    const insight: AIInsight = {
      id: this.generateId(),
      user_id: userId,
      type: 'motivational' as InsightType,
      severity: 'info' as InsightSeverity,
      title: `${streakDays} Day Streak!`,
      message: `Amazing! You've taken your medications on time for ${streakDays} days in a row.`,
      actionable: false,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      synced: false,
    };

    return await aiInsightsRepository.createAIInsight(insight);
  }
}

export const adherenceInsightsService = new AdherenceInsightsService();
