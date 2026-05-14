/**
 * Family Store - Zustand store for family and dependent management
 */

import { create } from 'zustand';
import { DependentProfile, FamilyPermission, PermissionLevel } from '../types';
import { familyService } from '../services/familyService';

interface FamilyState {
  dependents: DependentProfile[];
  permissions: FamilyPermission[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchDependents: (userId: string) => Promise<void>;
  createDependent: (userId: string, data: any) => Promise<DependentProfile>;
  updateDependent: (profileId: string, updates: Partial<DependentProfile>) => Promise<void>;
  deleteDependent: (profileId: string) => Promise<void>;
  
  fetchPermissions: (dependentId: string) => Promise<void>;
  grantPermission: (
    dependentId: string,
    grantedToUserId: string,
    grantedByUserId: string,
    permissionLevel: PermissionLevel,
    customPermissions?: any
  ) => Promise<FamilyPermission>;
  updatePermission: (permissionId: string, updates: Partial<FamilyPermission>) => Promise<void>;
  revokePermission: (permissionId: string) => Promise<void>;
  
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useFamilyStore = create<FamilyState>((set, get) => ({
  dependents: [],
  permissions: [],
  loading: false,
  error: null,

  fetchDependents: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const dependents = await familyService.getDependentProfiles(userId);
      set({ dependents, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createDependent: async (userId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const profile = await familyService.createDependentProfile(userId, data);
      set((state) => ({
        dependents: [profile, ...state.dependents],
        loading: false,
      }));
      return profile;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateDependent: async (profileId: string, updates: Partial<DependentProfile>) => {
    set({ loading: true, error: null });
    try {
      await familyService.updateDependentProfile(profileId, updates);
      set((state) => ({
        dependents: state.dependents.map((d) =>
          d.id === profileId ? { ...d, ...updates } : d
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  deleteDependent: async (profileId: string) => {
    set({ loading: true, error: null });
    try {
      await familyService.deleteDependentProfile(profileId);
      set((state) => ({
        dependents: state.dependents.filter((d) => d.id !== profileId),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  fetchPermissions: async (dependentId: string) => {
    set({ loading: true, error: null });
    try {
      const permissions = await familyService.getPermissionsForDependent(dependentId);
      set({ permissions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  grantPermission: async (
    dependentId: string,
    grantedToUserId: string,
    grantedByUserId: string,
    permissionLevel: PermissionLevel,
    customPermissions?: any
  ) => {
    set({ loading: true, error: null });
    try {
      const permission = await familyService.grantPermission(
        dependentId,
        grantedToUserId,
        grantedByUserId,
        permissionLevel,
        customPermissions
      );
      set((state) => ({
        permissions: [...state.permissions, permission],
        loading: false,
      }));
      return permission;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updatePermission: async (permissionId: string, updates: Partial<FamilyPermission>) => {
    set({ loading: true, error: null });
    try {
      await familyService.updatePermission(permissionId, updates);
      set((state) => ({
        permissions: state.permissions.map((p) =>
          p.id === permissionId ? { ...p, ...updates } : p
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  revokePermission: async (permissionId: string) => {
    set({ loading: true, error: null });
    try {
      await familyService.revokePermission(permissionId);
      set((state) => ({
        permissions: state.permissions.map((p) =>
          p.id === permissionId ? { ...p, active: false } : p
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  setError: (error: string | null) => set({ error }),
  clearError: () => set({ error: null }),
}));
