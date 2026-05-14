/**
 * Behavioral Tracking Service
 * Tracks user interaction patterns with medication reminders
 */

import { BehaviorEvent, InteractionType } from '../types';
import { aiInsightsRepository } from './aiInsightsRepository';

export class BehavioralTrackingService {
  /**
   * Track a behavior event
   */
  async trackEvent(
    userId: string,
    interactionType: InteractionType,
    medicationReminderId?: string,
    dependentId?: string,
    details?: Record<string, any>
  ): Promise<BehaviorEvent> {
    const event: Omit<BehaviorEvent, 'id' | 'synced'> = {
      user_id: userId,
      dependent_id: dependentId,
      interaction_type: interactionType,
      medication_reminder_id: medicationReminderId,
      timestamp: new Date().toISOString(),
      details,
    };

    return await aiInsightsRepository.createBehaviorEvent(event);
  }

  /**
   * Track rapid confirmation (user confirms quickly after reminder)
   */
  async trackRapidConfirmation(
    userId: string,
    medicationReminderId: string,
    secondsToConfirm: number,
    dependentId?: string
  ): Promise<BehaviorEvent> {
    return await this.trackEvent(
      userId,
      'rapid_confirmation',
      medicationReminderId,
      dependentId,
      { seconds_to_confirm: secondsToConfirm }
    );
  }

  /**
   * Track delayed confirmation (user takes long to confirm)
   */
  async trackDelayedConfirmation(
    userId: string,
    medicationReminderId: string,
    minutesDelayed: number,
    dependentId?: string
  ): Promise<BehaviorEvent> {
    return await this.trackEvent(
      userId,
      'delayed_confirmation',
      medicationReminderId,
      dependentId,
      { minutes_delayed: minutesDelayed }
    );
  }

  /**
   * Track missed reminder
   */
  async trackMissedReminder(
    userId: string,
    medicationReminderId: string,
    dependentId?: string
  ): Promise<BehaviorEvent> {
    return await this.trackEvent(
      userId,
      'missed_reminder',
      medicationReminderId,
      dependentId
    );
  }

  /**
   * Track suspicious pattern (unusual behavior)
   */
  async trackSuspiciousPattern(
    userId: string,
    patternDescription: string,
    dependentId?: string
  ): Promise<BehaviorEvent> {
    return await this.trackEvent(
      userId,
      'suspicious_pattern',
      undefined,
      dependentId,
      { pattern_description: patternDescription }
    );
  }

  /**
   * Track normal interaction
   */
  async trackNormalInteraction(
    userId: string,
    medicationReminderId: string,
    dependentId?: string
  ): Promise<BehaviorEvent> {
    return await this.trackEvent(
      userId,
      'normal_interaction',
      medicationReminderId,
      dependentId
    );
  }

  /**
   * Analyze behavior patterns for a user
   */
  async analyzeBehaviorPatterns(userId: string): Promise<Record<string, any>> {
    const patterns = await aiInsightsRepository.analyzeBehaviorPatterns(userId);
    
    // Calculate ratios
    const total = Object.values(patterns).reduce((sum, count) => sum + count, 0);
    const ratios: Record<string, number> = {};
    
    for (const [type, count] of Object.entries(patterns)) {
      ratios[type] = total > 0 ? count / total : 0;
    }

    return {
      total_events: total,
      patterns,
      ratios,
    };
  }

  /**
   * Get recent behavior trends
   */
  async getRecentTrends(userId: string, days: number = 7): Promise<Record<string, any>> {
    return await aiInsightsRepository.getRecentBehaviorTrends(userId, days);
  }

  /**
   * Check for concerning patterns
   */
  async checkConcerningPatterns(userId: string): Promise<string[]> {
    const concerns: string[] = [];
    const patterns = await this.analyzeBehaviorPatterns(userId);

    // Check for high missed rate
    const missedRate = patterns.ratios['missed_reminder'] || 0;
    if (missedRate > 0.2) {
      concerns.push('High rate of missed reminders detected');
    }

    // Check for high delayed rate
    const delayedRate = patterns.ratios['delayed_confirmation'] || 0;
    if (delayedRate > 0.4) {
      concerns.push('Frequent delayed confirmations detected');
    }

    // Check for suspicious patterns
    const suspiciousRate = patterns.ratios['suspicious_pattern'] || 0;
    if (suspiciousRate > 0.1) {
      concerns.push('Suspicious interaction patterns detected');
    }

    return concerns;
  }

  /**
   * Get behavior events for a user
   */
  async getEventsForUser(userId: string, limit?: number): Promise<BehaviorEvent[]> {
    return await aiInsightsRepository.getBehaviorEventsForUser(userId, limit);
  }

  /**
   * Get events by type
   */
  async getEventsByType(userId: string, interactionType: InteractionType, limit?: number): Promise<BehaviorEvent[]> {
    return await aiInsightsRepository.getBehaviorEventsByType(userId, interactionType, limit);
  }
}

export const behavioralTrackingService = new BehavioralTrackingService();
