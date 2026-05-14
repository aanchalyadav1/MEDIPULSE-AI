/**
 * Family Service - High-level business logic for family and dependent management
 * Coordinates between repository and sync services
 */

import { familyRepository } from './familyRepository';
import { familyService as supabaseFamilyService } from './supabase';
import { DependentProfile, FamilyPermission, PermissionLevel } from '../types';

export class FamilyService {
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
    // Create in local SQLite
    const profile = await familyRepository.createDependentProfile(primaryUserId, data);

    // Sync to Supabase if configured
    try {
      await supabaseFamilyService.createDependentProfile(profile);
      // Mark as synced
      await familyRepository.updateDependentProfile(profile.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync dependent profile to Supabase:', error);
    }

    return profile;
  }

  /**
   * Get all dependent profiles for a user
   */
  async getDependentProfiles(userId: string): Promise<DependentProfile[]> {
    // Get from local SQLite
    const localProfiles = await familyRepository.getDependentProfiles(userId);

    // Try to sync from Supabase if configured
    try {
      const remoteProfiles = await supabaseFamilyService.fetchDependentProfiles(userId);
      
      // Merge remote profiles (simple implementation - in production, use proper sync logic)
      for (const remote of remoteProfiles) {
        const local = localProfiles.find(p => p.id === remote.id);
        if (!local) {
          // New remote profile, add to local
          await familyRepository.createDependentProfile(userId, remote);
        } else if (new Date(remote.updated_at) > new Date(local.updated_at)) {
          // Remote is newer, update local
          await familyRepository.updateDependentProfile(local.id, remote);
        }
      }
    } catch (error) {
      console.warn('Failed to sync dependent profiles from Supabase:', error);
    }

    return await familyRepository.getDependentProfiles(userId);
  }

  /**
   * Get a dependent profile by ID
   */
  async getDependentProfileById(profileId: string): Promise<DependentProfile | null> {
    return await familyRepository.getDependentProfileById(profileId);
  }

  /**
   * Update a dependent profile
   */
  async updateDependentProfile(
    profileId: string,
    updates: Partial<DependentProfile>
  ): Promise<DependentProfile> {
    // Update in local SQLite
    const profile = await familyRepository.updateDependentProfile(profileId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseFamilyService.updateDependentProfile(profileId, updates);
      // Mark as synced
      await familyRepository.updateDependentProfile(profileId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync dependent profile update to Supabase:', error);
    }

    return profile;
  }

  /**
   * Delete a dependent profile
   */
  async deleteDependentProfile(profileId: string): Promise<void> {
    // Delete from local SQLite
    await familyRepository.deleteDependentProfile(profileId);

    // Delete from Supabase if configured
    try {
      await supabaseFamilyService.deleteDependentProfile(profileId);
    } catch (error) {
      console.warn('Failed to delete dependent profile from Supabase:', error);
    }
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
    // Create in local SQLite
    const permission = await familyRepository.grantPermission(
      dependentId,
      grantedToUserId,
      grantedByUserId,
      permissionLevel,
      customPermissions
    );

    // Sync to Supabase if configured
    try {
      await supabaseFamilyService.createFamilyPermission(permission);
      // Mark as synced
      await familyRepository.updatePermission(permission.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync permission to Supabase:', error);
    }

    return permission;
  }

  /**
   * Get permissions for a dependent
   */
  async getPermissionsForDependent(dependentId: string): Promise<FamilyPermission[]> {
    return await familyRepository.getPermissionsForDependent(dependentId);
  }

  /**
   * Get permissions granted to a user
   */
  async getPermissionsForUser(userId: string): Promise<FamilyPermission[]> {
    return await familyRepository.getPermissionsForUser(userId);
  }

  /**
   * Update a permission
   */
  async updatePermission(
    permissionId: string,
    updates: Partial<FamilyPermission>
  ): Promise<FamilyPermission> {
    // Update in local SQLite
    const permission = await familyRepository.updatePermission(permissionId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseFamilyService.updateFamilyPermission(permissionId, updates);
      // Mark as synced
      await familyRepository.updatePermission(permissionId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync permission update to Supabase:', error);
    }

    return permission;
  }

  /**
   * Revoke a permission
   */
  async revokePermission(permissionId: string): Promise<void> {
    await familyRepository.revokePermission(permissionId);
  }

  /**
   * Check if a user has a specific permission for a dependent
   */
  async hasPermission(
    userId: string,
    dependentId: string,
    permission: keyof FamilyPermission
  ): Promise<boolean> {
    return await familyRepository.hasPermission(userId, dependentId, permission);
  }

  /**
   * Get family dashboard data
   */
  async getFamilyDashboardData(userId: string): Promise<{
    dependents: DependentProfile[];
    permissions: FamilyPermission[];
  }> {
    const dependents = await this.getDependentProfiles(userId);
    const permissions = await this.getPermissionsForUser(userId);

    return {
      dependents,
      permissions,
    };
  }
}

export const familyService = new FamilyService();
