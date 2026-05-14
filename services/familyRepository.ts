/**
 * Family Repository - Business logic layer for family and dependent management
 * Coordinates between SQLite and sync services
 */

import { sqliteService } from '../database/sqlite';
import { DependentProfile, FamilyPermission, PermissionLevel } from '../types';

// Simple ID generator
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class FamilyRepository {
  /**
   * Create a new dependent profile
   */
  async createDependentProfile(
    primaryUserId: string,
    data: {
      dependent_name: string;
      profile_type: 'dependent' | 'elderly' | 'child' | 'caregiver_managed';
      relationship: string;
      date_of_birth?: string;
      phone?: string;
      avatar_url?: string;
      medical_notes?: string;
      special_needs?: string[];
    }
  ): Promise<DependentProfile> {
    const profile: DependentProfile = {
      id: generateId(),
      primary_user_id: primaryUserId,
      dependent_name: data.dependent_name,
      profile_type: data.profile_type,
      relationship: data.relationship,
      date_of_birth: data.date_of_birth,
      phone: data.phone,
      avatar_url: data.avatar_url,
      medical_notes: data.medical_notes,
      special_needs: data.special_needs || [],
      active: true,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertDependentProfile(profile);
    return profile;
  }

  /**
   * Get all dependent profiles for a user
   */
  async getDependentProfiles(userId: string): Promise<DependentProfile[]> {
    return await sqliteService.getDependentProfiles(userId);
  }

  /**
   * Get a dependent profile by ID
   */
  async getDependentProfileById(profileId: string): Promise<DependentProfile | null> {
    return await sqliteService.getDependentProfileById(profileId);
  }

  /**
   * Update a dependent profile
   */
  async updateDependentProfile(
    profileId: string,
    updates: Partial<DependentProfile>
  ): Promise<DependentProfile> {
    const existing = await sqliteService.getDependentProfileById(profileId);
    if (!existing) throw new Error('Dependent profile not found');

    const updated: DependentProfile = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateDependentProfile(updated);
    return updated;
  }

  /**
   * Delete a dependent profile
   */
  async deleteDependentProfile(profileId: string): Promise<void> {
    await sqliteService.deleteDependentProfile(profileId);
  }

  /**
   * Grant permission to a user for a dependent
   */
  async grantPermission(
    dependentId: string,
    grantedToUserId: string,
    grantedByUserId: string,
    permissionLevel: PermissionLevel,
    customPermissions?: {
      can_view_medications?: boolean;
      can_set_reminders?: boolean;
      can_log_adherence?: boolean;
      can_edit_medications?: boolean;
      can_view_health_data?: boolean;
    }
  ): Promise<FamilyPermission> {
    // Set default permissions based on level
    const defaults = this.getDefaultPermissions(permissionLevel);
    
    const permission: FamilyPermission = {
      id: generateId(),
      dependent_id: dependentId,
      granted_to_user_id: grantedToUserId,
      permission_level: permissionLevel,
      granted_by_user_id: grantedByUserId,
      can_view_medications: customPermissions?.can_view_medications ?? defaults.can_view_medications,
      can_set_reminders: customPermissions?.can_set_reminders ?? defaults.can_set_reminders,
      can_log_adherence: customPermissions?.can_log_adherence ?? defaults.can_log_adherence,
      can_edit_medications: customPermissions?.can_edit_medications ?? defaults.can_edit_medications,
      can_view_health_data: customPermissions?.can_view_health_data ?? defaults.can_view_health_data,
      active: true,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertFamilyPermission(permission);
    return permission;
  }

  /**
   * Get default permissions for a permission level
   */
  private getDefaultPermissions(level: PermissionLevel): {
    can_view_medications: boolean;
    can_set_reminders: boolean;
    can_log_adherence: boolean;
    can_edit_medications: boolean;
    can_view_health_data: boolean;
  } {
    switch (level) {
      case 'full_access':
        return {
          can_view_medications: true,
          can_set_reminders: true,
          can_log_adherence: true,
          can_edit_medications: true,
          can_view_health_data: true,
        };
      case 'assist_access':
        return {
          can_view_medications: true,
          can_set_reminders: true,
          can_log_adherence: true,
          can_edit_medications: false,
          can_view_health_data: true,
        };
      case 'view_only':
        return {
          can_view_medications: true,
          can_set_reminders: false,
          can_log_adherence: false,
          can_edit_medications: false,
          can_view_health_data: true,
        };
      default:
        return {
          can_view_medications: false,
          can_set_reminders: false,
          can_log_adherence: false,
          can_edit_medications: false,
          can_view_health_data: false,
        };
    }
  }

  /**
   * Get permissions for a dependent
   */
  async getPermissionsForDependent(dependentId: string): Promise<FamilyPermission[]> {
    return await sqliteService.getPermissionsForDependent(dependentId);
  }

  /**
   * Get permissions granted to a user
   */
  async getPermissionsForUser(userId: string): Promise<FamilyPermission[]> {
    return await sqliteService.getPermissionsForUser(userId);
  }

  /**
   * Update a permission
   */
  async updatePermission(
    permissionId: string,
    updates: Partial<FamilyPermission>
  ): Promise<FamilyPermission> {
    const permissions = await sqliteService.getPermissionsForDependent('');
    const existing = permissions.find(p => p.id === permissionId);
    if (!existing) throw new Error('Permission not found');

    const updated: FamilyPermission = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateFamilyPermission(updated);
    return updated;
  }

  /**
   * Revoke a permission
   */
  async revokePermission(permissionId: string): Promise<void> {
    await sqliteService.updateFamilyPermission({
      id: permissionId,
      dependent_id: '',
      granted_to_user_id: '',
      permission_level: 'view_only',
      granted_by_user_id: '',
      can_view_medications: false,
      can_set_reminders: false,
      can_log_adherence: false,
      can_edit_medications: false,
      can_view_health_data: false,
      active: false,
      synced: false,
      created_at: '',
      updated_at: new Date().toISOString(),
    });
  }

  /**
   * Check if a user has a specific permission for a dependent
   */
  async hasPermission(
    userId: string,
    dependentId: string,
    permission: keyof FamilyPermission
  ): Promise<boolean> {
    const permissions = await sqliteService.getPermissionsForDependent(dependentId);
    const userPermission = permissions.find(p => p.granted_to_user_id === userId && p.active);
    
    if (!userPermission) return false;
    return userPermission[permission] === true;
  }
}

export const familyRepository = new FamilyRepository();
