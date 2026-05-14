/**
 * Escalation Repository - Business logic layer for escalation event management
 * Coordinates between SQLite and sync services
 */

import { sqliteService } from '../database/sqlite';
import { EscalationEvent, EscalationLevel } from '../types';

// Simple ID generator
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class EscalationRepository {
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
    const event: EscalationEvent = {
      id: generateId(),
      medication_log_id: data.medication_log_id,
      dependent_id: dependentId,
      escalation_level: data.escalation_level,
      triggered_by: data.triggered_by,
      reason: data.reason,
      notified_users: data.notified_users || [],
      resolved: false,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertEscalationEvent(event);
    return event;
  }

  /**
   * Get escalation events for a dependent
   */
  async getEscalationEventsForDependent(dependentId: string): Promise<EscalationEvent[]> {
    return await sqliteService.getEscalationEventsForDependent(dependentId);
  }

  /**
   * Get active escalation events
   */
  async getActiveEscalationEvents(): Promise<EscalationEvent[]> {
    return await sqliteService.getActiveEscalationEvents();
  }

  /**
   * Get active escalation events for a dependent
   */
  async getActiveEscalationEventsForDependent(dependentId: string): Promise<EscalationEvent[]> {
    const events = await this.getEscalationEventsForDependent(dependentId);
    return events.filter(e => !e.resolved);
  }

  /**
   * Update an escalation event
   */
  async updateEscalationEvent(
    eventId: string,
    updates: Partial<EscalationEvent>
  ): Promise<EscalationEvent> {
    const events = await sqliteService.getEscalationEventsForDependent('');
    const existing = events.find(e => e.id === eventId);
    if (!existing) throw new Error('Escalation event not found');

    const updated: EscalationEvent = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateEscalationEvent(updated);
    return updated;
  }

  /**
   * Escalate an event to the next level
   */
  async escalateEvent(eventId: string, notifiedUsers: string[]): Promise<EscalationEvent> {
    const events = await sqliteService.getEscalationEventsForDependent('');
    const existing = events.find(e => e.id === eventId);
    if (!existing) throw new Error('Escalation event not found');

    const levelOrder: EscalationLevel[] = ['reminder', 'family_alert', 'caregiver_alert', 'organization_alert', 'emergency'];
    const currentIndex = levelOrder.indexOf(existing.escalation_level);
    
    if (currentIndex >= levelOrder.length - 1) {
      throw new Error('Event is already at maximum escalation level');
    }

    const nextLevel = levelOrder[currentIndex + 1];
    
    return await this.updateEscalationEvent(eventId, {
      escalation_level: nextLevel,
      notified_users: [...existing.notified_users, ...notifiedUsers],
      notified_at: new Date().toISOString(),
    });
  }

  /**
   * Acknowledge an escalation event
   */
  async acknowledgeEscalationEvent(eventId: string, acknowledgedBy: string): Promise<EscalationEvent> {
    return await this.updateEscalationEvent(eventId, {
      acknowledged_at: new Date().toISOString(),
      acknowledged_by: acknowledgedBy,
    });
  }

  /**
   * Resolve an escalation event
   */
  async resolveEscalationEvent(eventId: string): Promise<EscalationEvent> {
    return await this.updateEscalationEvent(eventId, {
      resolved: true,
      resolved_at: new Date().toISOString(),
    });
  }

  /**
   * Create a reminder escalation (first level)
   */
  async createReminderEscalation(
    dependentId: string,
    medicationLogId: string,
    reason: string
  ): Promise<EscalationEvent> {
    return await this.createEscalationEvent(dependentId, {
      medication_log_id: medicationLogId,
      escalation_level: 'reminder',
      triggered_by: 'system',
      reason,
    });
  }

  /**
   * Create a family alert escalation
   */
  async createFamilyAlertEscalation(
    dependentId: string,
    medicationLogId: string,
    reason: string,
    notifiedUsers: string[]
  ): Promise<EscalationEvent> {
    return await this.createEscalationEvent(dependentId, {
      medication_log_id: medicationLogId,
      escalation_level: 'family_alert',
      triggered_by: 'system',
      reason,
      notified_users: notifiedUsers,
    });
  }

  /**
   * Create a caregiver alert escalation
   */
  async createCaregiverAlertEscalation(
    dependentId: string,
    medicationLogId: string,
    reason: string,
    notifiedUsers: string[]
  ): Promise<EscalationEvent> {
    return await this.createEscalationEvent(dependentId, {
      medication_log_id: medicationLogId,
      escalation_level: 'caregiver_alert',
      triggered_by: 'system',
      reason,
      notified_users: notifiedUsers,
    });
  }

  /**
   * Create an organization alert escalation
   */
  async createOrganizationAlertEscalation(
    dependentId: string,
    medicationLogId: string,
    reason: string,
    notifiedUsers: string[]
  ): Promise<EscalationEvent> {
    return await this.createEscalationEvent(dependentId, {
      medication_log_id: medicationLogId,
      escalation_level: 'organization_alert',
      triggered_by: 'system',
      reason,
      notified_users: notifiedUsers,
    });
  }

  /**
   * Create an emergency escalation
   */
  async createEmergencyEscalation(
    dependentId: string,
    reason: string,
    notifiedUsers: string[]
  ): Promise<EscalationEvent> {
    return await this.createEscalationEvent(dependentId, {
      escalation_level: 'emergency',
      triggered_by: 'user',
      reason,
      notified_users: notifiedUsers,
    });
  }

  /**
   * Get escalation events by level
   */
  async getEscalationEventsByLevel(level: EscalationLevel): Promise<EscalationEvent[]> {
    const allEvents = await sqliteService.getActiveEscalationEvents();
    return allEvents.filter(e => e.escalation_level === level);
  }

  /**
   * Get escalation events for a date range
   */
  async getEscalationEventsForDateRange(
    dependentId: string,
    startDate: string,
    endDate: string
  ): Promise<EscalationEvent[]> {
    const events = await this.getEscalationEventsForDependent(dependentId);
    return events.filter(e => {
      const eventDate = e.created_at.split('T')[0];
      return eventDate >= startDate && eventDate <= endDate;
    });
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
    const events = await this.getEscalationEventsForDependent(dependentId);
    
    return {
      total: events.length,
      resolved: events.filter(e => e.resolved).length,
      active: events.filter(e => !e.resolved).length,
      byLevel: {
        reminder: events.filter(e => e.escalation_level === 'reminder').length,
        family_alert: events.filter(e => e.escalation_level === 'family_alert').length,
        caregiver_alert: events.filter(e => e.escalation_level === 'caregiver_alert').length,
        organization_alert: events.filter(e => e.escalation_level === 'organization_alert').length,
        emergency: events.filter(e => e.escalation_level === 'emergency').length,
      },
    };
  }
}

export const escalationRepository = new EscalationRepository();
