/**
 * AI Insights Repository Service
 * Manages AI insights and behavioral tracking
 */

import { AIInsight, BehaviorEvent } from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class AIInsightsRepository {
  /**
   * Create an AI insight
   */
  async createAIInsight(insight: Omit<AIInsight, 'id' | 'synced'>): Promise<AIInsight> {
    const newInsight: AIInsight = {
      ...insight,
      id: generateId(),
      synced: false,
    };

    await sqliteService.insertAIInsight(newInsight);
    return newInsight;
  }

  /**
   * Get AI insights for a user
   */
  async getAIInsightsForUser(userId: string): Promise<AIInsight[]> {
    return await sqliteService.getAIInsightsForUser(userId);
  }

  /**
   * Get AI insights for a dependent
   */
  async getAIInsightsForDependent(dependentId: string): Promise<AIInsight[]> {
    const allInsights = await sqliteService.getAIInsightsForUser('');
    return allInsights.filter(i => i.dependent_id === dependentId);
  }

  /**
   * Get insights by type
   */
  async getInsightsByType(userId: string, type: string): Promise<AIInsight[]> {
    const insights = await this.getAIInsightsForUser(userId);
    return insights.filter(i => i.type === type);
  }

  /**
   * Get insights by severity
   */
  async getInsightsBySeverity(userId: string, severity: string): Promise<AIInsight[]> {
    const insights = await this.getAIInsightsForUser(userId);
    return insights.filter(i => i.severity === severity);
  }

  /**
   * Delete an insight
   */
  async deleteInsight(insightId: string): Promise<void> {
    // TODO: Implement deletion logic
    console.log(`Deleting insight ${insightId}`);
  }

  /**
   * Mark insight as expired
   */
  async markInsightAsExpired(insightId: string): Promise<void> {
    // TODO: Implement expiration logic
    console.log(`Marking insight ${insightId} as expired`);
  }

  /**
   * Create a behavior event
   */
  async createBehaviorEvent(event: Omit<BehaviorEvent, 'id' | 'synced'>): Promise<BehaviorEvent> {
    const newEvent: BehaviorEvent = {
      ...event,
      id: generateId(),
      synced: false,
    };

    await sqliteService.insertBehaviorEvent(newEvent);
    return newEvent;
  }

  /**
   * Get behavior events for a user
   */
  async getBehaviorEventsForUser(userId: string, limit?: number): Promise<BehaviorEvent[]> {
    return await sqliteService.getBehaviorEventsForUser(userId, limit);
  }

  /**
   * Get behavior events for a dependent
   */
  async getBehaviorEventsForDependent(dependentId: string, limit?: number): Promise<BehaviorEvent[]> {
    const allEvents = await sqliteService.getBehaviorEventsForUser('', limit);
    return allEvents.filter(e => e.dependent_id === dependentId);
  }

  /**
   * Get behavior events by type
   */
  async getBehaviorEventsByType(userId: string, interactionType: string, limit?: number): Promise<BehaviorEvent[]> {
    const events = await this.getBehaviorEventsForUser(userId, limit);
    return events.filter(e => e.interaction_type === interactionType);
  }

  /**
   * Analyze behavior patterns
   */
  async analyzeBehaviorPatterns(userId: string): Promise<Record<string, number>> {
    const events = await this.getBehaviorEventsForUser(userId, 100);
    
    const patterns: Record<string, number> = {};
    events.forEach(event => {
      patterns[event.interaction_type] = (patterns[event.interaction_type] || 0) + 1;
    });

    return patterns;
  }

  /**
   * Get recent behavior trends
   */
  async getRecentBehaviorTrends(userId: string, days: number = 7): Promise<Record<string, any>> {
    const events = await this.getBehaviorEventsForUser(userId, 500);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const recentEvents = events.filter(e => new Date(e.timestamp) >= cutoffDate);

    const trends: Record<string, any> = {
      total: recentEvents.length,
      byType: {} as Record<string, number>,
      byDay: {} as Record<string, number>,
    };

    recentEvents.forEach(event => {
      trends.byType[event.interaction_type] = (trends.byType[event.interaction_type] || 0) + 1;
      
      const day = new Date(event.timestamp).toISOString().split('T')[0];
      trends.byDay[day] = (trends.byDay[day] || 0) + 1;
    });

    return trends;
  }
}

export const aiInsightsRepository = new AIInsightsRepository();
