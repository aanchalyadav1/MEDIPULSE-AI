/**
 * Escalation Service - High-level business logic for smart escalation engine
 * Coordinates between repository and sync services
 */

import { escalationRepository } from './escalationRepository';
import { escalationService as supabaseEscalationService } from './supabase';
import { EscalationEvent, EscalationLevel } from '../types';

export class EscalationService {
  /**
   * Create a new escalation event
   */
  async createEscalationEvent(
    dependentId: string,
    data: {
      medication_log_id?: string;
      escalation_level: EscalationLevel;
      triggered_by: 'system' | 'user' | 'caregiver';
      reason: string;
      notified_users?: string[];
    }
  ): Promise<EscalationEvent> {
    // Create in local SQLite
    const event = await escalationRepository.createEscalationEvent(dependentId, data);

    // Sync to Supabase if configured
    try {
      await supabaseEscalationService.createEscalationEvent(event);
      // Mark as synced
      await escalationRepository.updateEscalationEvent(event.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync escalation event to Supabase:', error);
    }

    return event;
  }

  /**
   * Get escalation events for a dependent
   */
  async getEscalationEventsForDependent(dependentId: string): Promise<EscalationEvent[]> {
    return await escalationRepository.getEscalationEventsForDependent(dependentId);
  }

  /**
   * Get active escalation events
   */
  async getActiveEscalationEvents(): Promise<EscalationEvent[]> {
    return await escalationRepository.getActiveEscalationEvents();
  }

  /**
   * Get active escalation events for a dependent
   */
  async getActiveEscalationEventsForDependent(dependentId: string): Promise<EscalationEvent[]> {
    return await escalationRepository.getActiveEscalationEventsForDependent(dependentId);
  }

  /**
   * Update an escalation event
   */
  async updateEscalationEvent(
    eventId: string,
    updates: Partial<EscalationEvent>
  ): Promise<EscalationEvent> {
    // Update in local SQLite
    const event = await escalationRepository.updateEscalationEvent(eventId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseEscalationService.updateEscalationEvent(eventId, updates);
      // Mark as synced
      await escalationRepository.updateEscalationEvent(eventId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync escalation event update to Supabase:', error);
    }

    return event;
  }

  /**
   * Escalate an event to the next level
   */
  async escalateEvent(eventId: string, notifiedUsers: string[]): Promise<EscalationEvent> {
    const event = await escalationRepository.escalateEvent(eventId, notifiedUsers);

    // Sync to Supabase if configured
    try {
      await supabaseEscalationService.updateEscalationEvent(eventId, {
        escalation_level: event.escalation_level,
        notified_users: event.notified_users,
        notified_at: event.notified_at,
      });
    } catch (error) {
      console.warn('Failed to sync escalation to Supabase:', error);
    }

    return event;
  }

  /**
   * Acknowledge an escalation event
   */
  async acknowledgeEscalationEvent(eventId: string, acknowledgedBy: string): Promise<EscalationEvent> {
    const event = await escalationRepository.acknowledgeEscalationEvent(eventId, acknowledgedBy);

    // Sync to Supabase if configured
    try {
      await supabaseEscalationService.updateEscalationEvent(eventId, {
        acknowledged_at: event.acknowledged_at,
        acknowledged_by: event.acknowledged_by,
      });
    } catch (error) {
      console.warn('Failed to sync acknowledgment to Supabase:', error);
    }

    return event;
  }

  /**
   * Resolve an escalation event
   */
  async resolveEscalationEvent(eventId: string): Promise<EscalationEvent> {
    const event = await escalationRepository.resolveEscalationEvent(eventId);

    // Sync to Supabase if configured
    try {
      await supabaseEscalationService.updateEscalationEvent(eventId, {
        resolved: event.resolved,
        resolved_at: event.resolved_at,
      });
    } catch (error) {
      console.warn('Failed to sync resolution to Supabase:', error);
    }

    return event;
  }

  /**
   * Smart escalation engine - processes missed medication and escalates as needed
   */
  async processMissedMedication(
    dependentId: string,
    medicationLogId: string,
    missedTime: string
  ): Promise<EscalationEvent> {
    // Start with a reminder escalation
    const reminderEvent = await escalationRepository.createReminderEscalation(
      dependentId,
      medicationLogId,
      `Medication missed at ${missedTime}`
    );

    // In a real implementation, you would:
    // 1. Set up a timer to check if the reminder is acknowledged
    // 2. If not acknowledged within X minutes, escalate to family alert
    // 3. If still not acknowledged, escalate to caregiver alert
    // 4. If critical, escalate to organization alert or emergency

    return reminderEvent;
  }

  /**
   * Escalate to family alert
   */
  async escalateToFamilyAlert(
    dependentId: string,
    medicationLogId: string,
    familyUserIds: string[]
  ): Promise<EscalationEvent> {
    return await escalationRepository.createFamilyAlertEscalation(
      dependentId,
      medicationLogId,
      'Medication not taken - family notified',
      familyUserIds
    );
  }

  /**
   * Escalate to caregiver alert
   */
  async escalateToCaregiverAlert(
    dependentId: string,
    medicationLogId: string,
    caregiverIds: string[]
  ): Promise<EscalationEvent> {
    return await escalationRepository.createCaregiverAlertEscalation(
      dependentId,
      medicationLogId,
      'Medication not taken - caregiver notified',
      caregiverIds
    );
  }

  /**
   * Escalate to organization alert
   */
  async escalateToOrganizationAlert(
    dependentId: string,
    medicationLogId: string,
    organizationUserIds: string[]
  ): Promise<EscalationEvent> {
    return await escalationRepository.createOrganizationAlertEscalation(
      dependentId,
      medicationLogId,
      'Critical: Medication not taken - organization notified',
      organizationUserIds
    );
  }

  /**
   * Create emergency escalation
   */
  async createEmergencyEscalation(
    dependentId: string,
    reason: string,
    notifiedUsers: string[]
  ): Promise<EscalationEvent> {
    return await escalationRepository.createEmergencyEscalation(
      dependentId,
      reason,
      notifiedUsers
    );
  }

  /**
   * Get escalation events by level
   */
  async getEscalationEventsByLevel(level: EscalationLevel): Promise<EscalationEvent[]> {
    return await escalationRepository.getEscalationEventsByLevel(level);
  }

  /**
   * Get escalation events for a date range
   */
  async getEscalationEventsForDateRange(
    dependentId: string,
    startDate: string,
    endDate: string
  ): Promise<EscalationEvent[]> {
    return await escalationRepository.getEscalationEventsForDateRange(
      dependentId,
      startDate,
      endDate
    );
  }

  /**
   * Get escalation statistics for a dependent
   */
  async getEscalationStats(dependentId: string): Promise<{
    total: number;
    resolved: number;
    active: number;
    byLevel: Record<EscalationLevel, number>;
  }> {
    return await escalationRepository.getEscalationStats(dependentId);
  }

  /**
   * Get escalation timeline for a dependent
   */
  async getEscalationTimeline(dependentId: string): Promise<EscalationEvent[]> {
    const events = await this.getEscalationEventsForDependent(dependentId);
    return events.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }
}

export const escalationService = new EscalationService();
