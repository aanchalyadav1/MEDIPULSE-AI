/**
 * Organization Management Service
 * Manages organization operations and multi-patient dashboards
 */

import { OrganizationType, OrganizationPatient, OrganizationAnalytics as OrgAnalytics } from '../types';
import { organizationRepository } from './organizationRepository';

export class OrganizationManagementService {
  /**
   * Add patient to organization
   */
  async addPatientToOrganization(
    organizationId: string,
    patientUserId: string,
    patientName: string
  ): Promise<OrganizationPatient> {
    const admissionDate = new Date().toISOString();
    return await organizationRepository.createOrganizationPatient(
      organizationId,
      patientUserId,
      patientName,
      admissionDate
    );
  }

  /**
   * Get all patients for an organization
   */
  async getOrganizationPatients(organizationId: string): Promise<OrganizationPatient[]> {
    return await organizationRepository.getOrganizationPatients(organizationId);
  }

  /**
   * Assign caregiver to patient
   */
  async assignCaregiverToPatient(
    patientId: string,
    caregiverId: string,
    caregiverName: string
  ): Promise<void> {
    await organizationRepository.assignCaregiverToPatient(patientId, caregiverId, caregiverName);
  }

  /**
   * Generate organization analytics
   */
  async generateOrganizationAnalytics(
    organizationId: string,
    periodStart: string,
    periodEnd: string
  ): Promise<OrgAnalytics> {
    // In a real implementation, this would aggregate data from all patients
    const mockData = {
      totalPatients: 25,
      activePatients: 22,
      totalMedications: 150,
      overallAdherencePercentage: 78,
      highRiskPatients: 3,
      mediumRiskPatients: 8,
      lowRiskPatients: 11,
      caregiverAssignments: 15,
    };

    return await organizationRepository.createOrganizationAnalytics(
      organizationId,
      periodStart,
      periodEnd,
      mockData
    );
  }

  /**
   * Get organization analytics
   */
  async getOrganizationAnalytics(organizationId: string): Promise<OrgAnalytics[]> {
    return await organizationRepository.getOrganizationAnalytics(organizationId);
  }

  /**
   * Get organization type display name
   */
  getOrganizationTypeDisplayName(type: OrganizationType): string {
    const names: Record<OrganizationType, string> = {
      hospital: 'Hospital',
      ngo: 'NGO',
      rehab_center: 'Rehabilitation Center',
      old_age_home: 'Old Age Home',
      orphanage: 'Orphanage',
    };
    return names[type];
  }

  /**
   * Get organization type icon
   */
  getOrganizationTypeIcon(type: OrganizationType): string {
    const icons: Record<OrganizationType, string> = {
      hospital: 'hospital',
      ngo: 'hand-heart',
      rehab_center: 'home',
      old_age_home: 'home-group',
      orphanage: 'account-child',
    };
    return icons[type];
  }

  /**
   * Get patient status color
   */
  getPatientStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return '#4caf50';
      case 'inactive':
        return '#ff9800';
      case 'discharged':
        return '#2196f3';
      default:
        return '#9e9e9e';
    }
  }
}

export const organizationManagementService = new OrganizationManagementService();
