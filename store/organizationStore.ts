/**
 * Organization Zustand Store
 * Manages organization state
 */

import { create } from 'zustand';
import { OrganizationPatient, OrganizationAnalytics as OrgAnalytics } from '../types';
import { organizationManagementService } from '../services/organizationManagementService';

interface OrganizationState {
  patients: OrganizationPatient[];
  analytics: OrgAnalytics[];
  loading: boolean;
  error: string | null;
  
  // Actions
  loadPatients: (organizationId: string) => Promise<void>;
  addPatient: (organizationId: string, patientUserId: string, patientName: string) => Promise<void>;
  assignCaregiver: (patientId: string, caregiverId: string, caregiverName: string) => Promise<void>;
  loadAnalytics: (organizationId: string) => Promise<void>;
  generateAnalytics: (organizationId: string, periodStart: string, periodEnd: string) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useOrganizationStore = create<OrganizationState>((set, get) => ({
  patients: [],
  analytics: [],
  loading: false,
  error: null,

  loadPatients: async (organizationId: string) => {
    set({ loading: true, error: null });
    
    try {
      const patients = await organizationManagementService.getOrganizationPatients(organizationId);
      set({ patients });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load patients' });
    } finally {
      set({ loading: false });
    }
  },

  addPatient: async (organizationId: string, patientUserId: string, patientName: string) => {
    set({ loading: true, error: null });
    
    try {
      const patient = await organizationManagementService.addPatientToOrganization(
        organizationId,
        patientUserId,
        patientName
      );
      set(state => ({
        patients: [patient, ...state.patients],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to add patient' });
    } finally {
      set({ loading: false });
    }
  },

  assignCaregiver: async (patientId: string, caregiverId: string, caregiverName: string) => {
    set({ loading: true, error: null });
    
    try {
      await organizationManagementService.assignCaregiverToPatient(patientId, caregiverId, caregiverName);
      set(state => ({
        patients: state.patients.map(p =>
          p.id === patientId
            ? { ...p, assigned_caregiver_id: caregiverId, assigned_caregiver_name: caregiverName }
            : p
        ),
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to assign caregiver' });
    } finally {
      set({ loading: false });
    }
  },

  loadAnalytics: async (organizationId: string) => {
    set({ loading: true, error: null });
    
    try {
      const analytics = await organizationManagementService.getOrganizationAnalytics(organizationId);
      set({ analytics });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load analytics' });
    } finally {
      set({ loading: false });
    }
  },

  generateAnalytics: async (organizationId: string, periodStart: string, periodEnd: string) => {
    set({ loading: true, error: null });
    
    try {
      const analytics = await organizationManagementService.generateOrganizationAnalytics(
        organizationId,
        periodStart,
        periodEnd
      );
      set(state => ({
        analytics: [analytics, ...state.analytics],
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to generate analytics' });
    } finally {
      set({ loading: false });
    }
  },

  setError: (error: string | null) => set({ error }),
}));
