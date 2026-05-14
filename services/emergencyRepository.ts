/**
 * Emergency Repository - Business logic layer for emergency contacts and SOS events
 * Coordinates between SQLite and sync services
 */

import { sqliteService } from '../database/sqlite';
import { EmergencyContact, SOSEvent } from '../types';

// Simple ID generator
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class EmergencyRepository {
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
    const contact: EmergencyContact = {
      id: generateId(),
      user_id: userId,
      dependent_id: data.dependent_id,
      name: data.name,
      relationship: data.relationship,
      phone: data.phone,
      email: data.email,
      priority: data.priority ?? 1,
      is_primary: data.is_primary ?? false,
      location_sharing_enabled: data.location_sharing_enabled ?? false,
      active: true,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertEmergencyContact(contact);
    return contact;
  }

  /**
   * Get emergency contacts for a user
   */
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await sqliteService.getEmergencyContacts(userId);
  }

  /**
   * Get emergency contacts for a dependent
   */
  async getEmergencyContactsForDependent(dependentId: string): Promise<EmergencyContact[]> {
    return await sqliteService.getEmergencyContactsForDependent(dependentId);
  }

  /**
   * Get primary emergency contact
   */
  async getPrimaryContact(userId: string): Promise<EmergencyContact | null> {
    const contacts = await this.getEmergencyContacts(userId);
    return contacts.find(c => c.is_primary) || null;
  }

  /**
   * Update an emergency contact
   */
  async updateEmergencyContact(
    contactId: string,
    updates: Partial<EmergencyContact>
  ): Promise<EmergencyContact> {
    const contacts = await sqliteService.getEmergencyContacts('');
    const existing = contacts.find(c => c.id === contactId);
    if (!existing) throw new Error('Emergency contact not found');

    const updated: EmergencyContact = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateEmergencyContact(updated);
    return updated;
  }

  /**
   * Set a contact as primary (will unset other primary contacts)
   */
  async setAsPrimaryContact(contactId: string, userId: string): Promise<EmergencyContact> {
    // First, unset all primary contacts for this user
    const contacts = await this.getEmergencyContacts(userId);
    for (const contact of contacts) {
      if (contact.is_primary) {
        await this.updateEmergencyContact(contact.id, { is_primary: false });
      }
    }

    // Set the new primary contact
    return await this.updateEmergencyContact(contactId, { is_primary: true });
  }

  /**
   * Delete an emergency contact (soft delete by setting active to false)
   */
  async deleteEmergencyContact(contactId: string): Promise<void> {
    await this.updateEmergencyContact(contactId, { active: false });
  }

  /**
   * Reorder emergency contacts by priority
   */
  async reorderContacts(userId: string, contactIds: string[]): Promise<void> {
    const contacts = await this.getEmergencyContacts(userId);
    const contactMap = new Map(contacts.map(c => [c.id, c]));

    for (let i = 0; i < contactIds.length; i++) {
      const contactId = contactIds[i];
      const contact = contactMap.get(contactId);
      if (contact) {
        await this.updateEmergencyContact(contactId, { priority: i + 1 });
      }
    }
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
    const event: SOSEvent = {
      id: generateId(),
      user_id: userId,
      dependent_id: data.dependent_id,
      location: data.location,
      emergency_type: data.emergency_type,
      severity: data.severity,
      status: 'active',
      contacts_notified: [],
      caregivers_notified: [],
      notes: data.notes,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertSOSEvent(event);
    return event;
  }

  /**
   * Get SOS events for a user
   */
  async getSOSEventsForUser(userId: string): Promise<SOSEvent[]> {
    return await sqliteService.getSOSEventsForUser(userId);
  }

  /**
   * Get active SOS events
   */
  async getActiveSOSEvents(): Promise<SOSEvent[]> {
    return await sqliteService.getActiveSOSEvents();
  }

  /**
   * Get active SOS events for a user
   */
  async getActiveSOSEventsForUser(userId: string): Promise<SOSEvent[]> {
    const events = await this.getSOSEventsForUser(userId);
    return events.filter(e => e.status === 'active' || e.status === 'responding');
  }

  /**
   * Update an SOS event
   */
  async updateSOSEvent(
    eventId: string,
    updates: Partial<SOSEvent>
  ): Promise<SOSEvent> {
    const events = await sqliteService.getSOSEventsForUser('');
    const existing = events.find(e => e.id === eventId);
    if (!existing) throw new Error('SOS event not found');

    const updated: SOSEvent = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateSOSEvent(updated);
    return updated;
  }

  /**
   * Notify contacts for an SOS event
   */
  async notifyContacts(eventId: string, contactIds: string[]): Promise<SOSEvent> {
    const events = await sqliteService.getSOSEventsForUser('');
    const existing = events.find(e => e.id === eventId);
    if (!existing) throw new Error('SOS event not found');

    return await this.updateSOSEvent(eventId, {
      contacts_notified: [...existing.contacts_notified, ...contactIds],
    });
  }

  /**
   * Notify caregivers for an SOS event
   */
  async notifyCaregivers(eventId: string, caregiverIds: string[]): Promise<SOSEvent> {
    const events = await sqliteService.getSOSEventsForUser('');
    const existing = events.find(e => e.id === eventId);
    if (!existing) throw new Error('SOS event not found');

    return await this.updateSOSEvent(eventId, {
      caregivers_notified: [...existing.caregivers_notified, ...caregiverIds],
    });
  }

  /**
   * Mark SOS event as responding
   */
  async markAsResponding(eventId: string): Promise<SOSEvent> {
    return await this.updateSOSEvent(eventId, {
      status: 'responding',
    });
  }

  /**
   * Resolve an SOS event
   */
  async resolveSOSEvent(eventId: string, notes?: string): Promise<SOSEvent> {
    return await this.updateSOSEvent(eventId, {
      status: 'resolved',
      resolved_at: new Date().toISOString(),
      notes,
    });
  }

  /**
   * Cancel an SOS event
   */
  async cancelSOSEvent(eventId: string, notes?: string): Promise<SOSEvent> {
    return await this.updateSOSEvent(eventId, {
      status: 'cancelled',
      resolved_at: new Date().toISOString(),
      notes,
    });
  }

  /**
   * Get SOS events for a date range
   */
  async getSOSEventsForDateRange(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<SOSEvent[]> {
    const events = await this.getSOSEventsForUser(userId);
    return events.filter(e => {
      const eventDate = e.created_at.split('T')[0];
      return eventDate >= startDate && eventDate <= endDate;
    });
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
    const events = await this.getSOSEventsForUser(userId);
    
    return {
      total: events.length,
      active: events.filter(e => e.status === 'active' || e.status === 'responding').length,
      resolved: events.filter(e => e.status === 'resolved').length,
      cancelled: events.filter(e => e.status === 'cancelled').length,
      bySeverity: {
        low: events.filter(e => e.severity === 'low').length,
        medium: events.filter(e => e.severity === 'medium').length,
        high: events.filter(e => e.severity === 'high').length,
        critical: events.filter(e => e.severity === 'critical').length,
      },
      byType: {
        medical: events.filter(e => e.emergency_type === 'medical').length,
        fall: events.filter(e => e.emergency_type === 'fall').length,
        other: events.filter(e => e.emergency_type === 'other').length,
      },
    };
  }

  /**
   * Get most recent SOS event for a user
   */
  async getMostRecentSOSEvent(userId: string): Promise<SOSEvent | null> {
    const events = await this.getSOSEventsForUser(userId);
    return events.length > 0 ? events[0] : null;
  }
}

export const emergencyRepository = new EmergencyRepository();
