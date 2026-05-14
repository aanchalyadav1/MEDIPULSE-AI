/**
 * Emergency Service - High-level business logic for SOS and contact management
 * Coordinates between repository and sync services
 */

import { emergencyRepository } from './emergencyRepository';
import { emergencyService as supabaseEmergencyService } from './supabase';
import { EmergencyContact, SOSEvent } from '../types';

export class EmergencyService {
  // ==================== EMERGENCY CONTACTS ====================

  /**
   * Create an emergency contact
   */
  async createEmergencyContact(
    userId: string,
    data: {
      dependent_id?: string;
      name: string;
      relationship: string;
      phone: string;
      email?: string;
      priority?: number;
      is_primary?: boolean;
      location_sharing_enabled?: boolean;
    }
  ): Promise<EmergencyContact> {
    // Create in local SQLite
    const contact = await emergencyRepository.createEmergencyContact(userId, data);

    // Sync to Supabase if configured
    try {
      await supabaseEmergencyService.createEmergencyContact(contact);
      // Mark as synced
      await emergencyRepository.updateEmergencyContact(contact.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync emergency contact to Supabase:', error);
    }

    return contact;
  }

  /**
   * Get emergency contacts for a user
   */
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await emergencyRepository.getEmergencyContacts(userId);
  }

  /**
   * Get emergency contacts for a dependent
   */
  async getEmergencyContactsForDependent(dependentId: string): Promise<EmergencyContact[]> {
    return await emergencyRepository.getEmergencyContactsForDependent(dependentId);
  }

  /**
   * Get primary emergency contact
   */
  async getPrimaryContact(userId: string): Promise<EmergencyContact | null> {
    return await emergencyRepository.getPrimaryContact(userId);
  }

  /**
   * Update an emergency contact
   */
  async updateEmergencyContact(
    contactId: string,
    updates: Partial<EmergencyContact>
  ): Promise<EmergencyContact> {
    // Update in local SQLite
    const contact = await emergencyRepository.updateEmergencyContact(contactId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseEmergencyService.updateEmergencyContact(contactId, updates);
      // Mark as synced
      await emergencyRepository.updateEmergencyContact(contactId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync emergency contact update to Supabase:', error);
    }

    return contact;
  }

  /**
   * Set a contact as primary
   */
  async setAsPrimaryContact(contactId: string, userId: string): Promise<EmergencyContact> {
    return await emergencyRepository.setAsPrimaryContact(contactId, userId);
  }

  /**
   * Delete an emergency contact
   */
  async deleteEmergencyContact(contactId: string): Promise<void> {
    await emergencyRepository.deleteEmergencyContact(contactId);
  }

  /**
   * Reorder emergency contacts by priority
   */
  async reorderContacts(userId: string, contactIds: string[]): Promise<void> {
    await emergencyRepository.reorderContacts(userId, contactIds);
  }

  // ==================== SOS EVENTS ====================

  /**
   * Create an SOS event
   */
  async createSOSEvent(
    userId: string,
    data: {
      dependent_id?: string;
      location?: {
        latitude: number;
        longitude: number;
        accuracy?: number;
      };
      emergency_type: 'medical' | 'fall' | 'other';
      severity: 'low' | 'medium' | 'high' | 'critical';
      notes?: string;
    }
  ): Promise<SOSEvent> {
    // Create in local SQLite
    const event = await emergencyRepository.createSOSEvent(userId, data);

    // Sync to Supabase if configured
    try {
      await supabaseEmergencyService.createSOSEvent(event);
      // Mark as synced
      await emergencyRepository.updateSOSEvent(event.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync SOS event to Supabase:', error);
    }

    return event;
  }

  /**
   * Get SOS events for a user
   */
  async getSOSEventsForUser(userId: string): Promise<SOSEvent[]> {
    return await emergencyRepository.getSOSEventsForUser(userId);
  }

  /**
   * Get active SOS events
   */
  async getActiveSOSEvents(): Promise<SOSEvent[]> {
    return await emergencyRepository.getActiveSOSEvents();
  }

  /**
   * Get active SOS events for a user
   */
  async getActiveSOSEventsForUser(userId: string): Promise<SOSEvent[]> {
    return await emergencyRepository.getActiveSOSEventsForUser(userId);
  }

  /**
   * Update an SOS event
   */
  async updateSOSEvent(
    eventId: string,
    updates: Partial<SOSEvent>
  ): Promise<SOSEvent> {
    // Update in local SQLite
    const event = await emergencyRepository.updateSOSEvent(eventId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseEmergencyService.updateSOSEvent(eventId, updates);
      // Mark as synced
      await emergencyRepository.updateSOSEvent(eventId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync SOS event update to Supabase:', error);
    }

    return event;
  }

  /**
   * Notify contacts for an SOS event
   */
  async notifyContacts(eventId: string, contactIds: string[]): Promise<SOSEvent> {
    return await emergencyRepository.notifyContacts(eventId, contactIds);
  }

  /**
   * Notify caregivers for an SOS event
   */
  async notifyCaregivers(eventId: string, caregiverIds: string[]): Promise<SOSEvent> {
    return await emergencyRepository.notifyCaregivers(eventId, caregiverIds);
  }

  /**
   * Mark SOS event as responding
   */
  async markAsResponding(eventId: string): Promise<SOSEvent> {
    return await emergencyRepository.markAsResponding(eventId);
  }

  /**
   * Resolve an SOS event
   */
  async resolveSOSEvent(eventId: string, notes?: string): Promise<SOSEvent> {
    return await emergencyRepository.resolveSOSEvent(eventId, notes);
  }

  /**
   * Cancel an SOS event
   */
  async cancelSOSEvent(eventId: string, notes?: string): Promise<SOSEvent> {
    return await emergencyRepository.cancelSOSEvent(eventId, notes);
  }

  /**
   * Get SOS events for a date range
   */
  async getSOSEventsForDateRange(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<SOSEvent[]> {
    return await emergencyRepository.getSOSEventsForDateRange(userId, startDate, endDate);
  }

  /**
   * Get SOS statistics for a user
   */
  async getSOSStats(userId: string): Promise<{
    total: number;
    active: number;
    resolved: number;
    cancelled: number;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
  }> {
    return await emergencyRepository.getSOSStats(userId);
  }

  /**
   * Get most recent SOS event for a user
   */
  async getMostRecentSOSEvent(userId: string): Promise<SOSEvent | null> {
    return await emergencyRepository.getMostRecentSOSEvent(userId);
  }

  /**
   * Trigger SOS with automatic contact notification
   */
  async triggerSOS(
    userId: string,
    data: {
      dependent_id?: string;
      location?: {
        latitude: number;
        longitude: number;
        accuracy?: number;
      };
      emergency_type: 'medical' | 'fall' | 'other';
      severity: 'low' | 'medium' | 'high' | 'critical';
      notes?: string;
    }
  ): Promise<SOSEvent> {
    // Create SOS event
    const event = await this.createSOSEvent(userId, data);

    // Get emergency contacts for the user
    const contacts = await this.getEmergencyContacts(userId);
    
    // Notify contacts (in a real implementation, this would send actual notifications)
    const contactIds = contacts.slice(0, 5).map(c => c.id); // Limit to first 5 contacts
    if (contactIds.length > 0) {
      await this.notifyContacts(event.id, contactIds);
    }

    return event;
  }

  /**
   * Get emergency dashboard data
   */
  async getEmergencyDashboardData(userId: string): Promise<{
    contacts: EmergencyContact[];
    activeSOS: SOSEvent[];
    recentSOS: SOSEvent[];
    stats: {
      total: number;
      active: number;
      resolved: number;
      cancelled: number;
      bySeverity: Record<string, number>;
      byType: Record<string, number>;
    };
  }> {
    const contacts = await this.getEmergencyContacts(userId);
    const activeSOS = await this.getActiveSOSEventsForUser(userId);
    const recentSOS = await this.getSOSEventsForUser(userId);
    const stats = await this.getSOSStats(userId);

    return {
      contacts,
      activeSOS,
      recentSOS,
      stats,
    };
  }
}

export const emergencyService = new EmergencyService();
