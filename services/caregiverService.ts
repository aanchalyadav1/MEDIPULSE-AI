/**
 * Caregiver Service - High-level business logic for caregiver management
 * Coordinates between repository and sync services
 */

import { caregiverRepository } from './caregiverRepository';
import { caregiverService as supabaseCaregiverService } from './supabase';
import { Caregiver, CaregiverAssignment, CaregiverTask, PermissionLevel } from '../types';

export class CaregiverService {
  /**
   * Create a new caregiver
   */
  async createCaregiver(
    userId: string,
    data: {
      name: string;
      email: string;
      phone?: string;
      avatar_url?: string;
      organization_id?: string;
      specialization?: string;
      license_number?: string;
    }
  ): Promise<Caregiver> {
    // Create in local SQLite
    const caregiver = await caregiverRepository.createCaregiver(userId, data);

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.createCaregiver(caregiver);
      // Mark as synced
      await caregiverRepository.updateCaregiver(caregiver.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync caregiver to Supabase:', error);
    }

    return caregiver;
  }

  /**
   * Get all caregivers
   */
  async getCaregivers(): Promise<Caregiver[]> {
    // Get from local SQLite
    const localCaregivers = await caregiverRepository.getCaregivers();

    // Try to sync from Supabase if configured
    try {
      const remoteCaregivers = await supabaseCaregiverService.fetchCaregivers();
      
      // Merge remote caregivers
      for (const remote of remoteCaregivers) {
        const local = localCaregivers.find(c => c.id === remote.id);
        if (!local) {
          // New remote caregiver, add to local
          await caregiverRepository.createCaregiver(remote.user_id, remote);
        } else if (new Date(remote.updated_at) > new Date(local.updated_at)) {
          // Remote is newer, update local
          await caregiverRepository.updateCaregiver(local.id, remote);
        }
      }
    } catch (error) {
      console.warn('Failed to sync caregivers from Supabase:', error);
    }

    return await caregiverRepository.getCaregivers();
  }

  /**
   * Get a caregiver by ID
   */
  async getCaregiverById(caregiverId: string): Promise<Caregiver | null> {
    return await caregiverRepository.getCaregiverById(caregiverId);
  }

  /**
   * Get a caregiver by user ID
   */
  async getCaregiverByUserId(userId: string): Promise<Caregiver | null> {
    return await caregiverRepository.getCaregiverByUserId(userId);
  }

  /**
   * Update a caregiver
   */
  async updateCaregiver(
    caregiverId: string,
    updates: Partial<Caregiver>
  ): Promise<Caregiver> {
    // Update in local SQLite
    const caregiver = await caregiverRepository.updateCaregiver(caregiverId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.updateCaregiver(caregiverId, updates);
      // Mark as synced
      await caregiverRepository.updateCaregiver(caregiverId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync caregiver update to Supabase:', error);
    }

    return caregiver;
  }

  /**
   * Verify a caregiver
   */
  async verifyCaregiver(caregiverId: string): Promise<Caregiver> {
    return await caregiverRepository.verifyCaregiver(caregiverId);
  }

  /**
   * Deactivate a caregiver
   */
  async deactivateCaregiver(caregiverId: string): Promise<Caregiver> {
    return await caregiverRepository.deactivateCaregiver(caregiverId);
  }

  /**
   * Assign a caregiver to a dependent
   */
  async assignCaregiver(
    caregiverId: string,
    dependentId: string,
    assignedByUserId: string,
    data: {
      start_date: string;
      end_date?: string;
      shift_type?: 'day' | 'night' | 'rotating' | 'on_call';
      tasks: string[];
      permission_level: PermissionLevel;
    }
  ): Promise<CaregiverAssignment> {
    // Create in local SQLite
    const assignment = await caregiverRepository.assignCaregiver(
      caregiverId,
      dependentId,
      assignedByUserId,
      data
    );

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.createCaregiverAssignment(assignment);
      // Mark as synced
      await caregiverRepository.updateAssignment(assignment.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync caregiver assignment to Supabase:', error);
    }

    return assignment;
  }

  /**
   * Get assignments for a caregiver
   */
  async getAssignmentsForCaregiver(caregiverId: string): Promise<CaregiverAssignment[]> {
    return await caregiverRepository.getAssignmentsForCaregiver(caregiverId);
  }

  /**
   * Get assignments for a dependent
   */
  async getAssignmentsForDependent(dependentId: string): Promise<CaregiverAssignment[]> {
    return await caregiverRepository.getAssignmentsForDependent(dependentId);
  }

  /**
   * Update a caregiver assignment
   */
  async updateAssignment(
    assignmentId: string,
    updates: Partial<CaregiverAssignment>
  ): Promise<CaregiverAssignment> {
    // Update in local SQLite
    const assignment = await caregiverRepository.updateAssignment(assignmentId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.updateCaregiverAssignment(assignmentId, updates);
      // Mark as synced
      await caregiverRepository.updateAssignment(assignmentId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync assignment update to Supabase:', error);
    }

    return assignment;
  }

  /**
   * End a caregiver assignment
   */
  async endAssignment(assignmentId: string): Promise<CaregiverAssignment> {
    return await caregiverRepository.endAssignment(assignmentId);
  }

  /**
   * Create a caregiver task
   */
  async createTask(
    caregiverId: string,
    dependentId: string,
    data: {
      task_type: 'medication_administration' | 'vital_check' | 'meal_assistance' | 'mobility' | 'hygiene' | 'other';
      title: string;
      description?: string;
      scheduled_time: string;
    }
  ): Promise<CaregiverTask> {
    // Create in local SQLite
    const task = await caregiverRepository.createTask(caregiverId, dependentId, data);

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.createCaregiverTask(task);
      // Mark as synced
      await caregiverRepository.updateTask(task.id, { synced: true });
    } catch (error) {
      console.warn('Failed to sync caregiver task to Supabase:', error);
    }

    return task;
  }

  /**
   * Get tasks for a caregiver
   */
  async getTasksForCaregiver(caregiverId: string): Promise<CaregiverTask[]> {
    return await caregiverRepository.getTasksForCaregiver(caregiverId);
  }

  /**
   * Get tasks for a dependent
   */
  async getTasksForDependent(dependentId: string): Promise<CaregiverTask[]> {
    return await caregiverRepository.getTasksForDependent(dependentId);
  }

  /**
   * Update a caregiver task
   */
  async updateTask(
    taskId: string,
    updates: Partial<CaregiverTask>
  ): Promise<CaregiverTask> {
    // Update in local SQLite
    const task = await caregiverRepository.updateTask(taskId, updates);

    // Sync to Supabase if configured
    try {
      await supabaseCaregiverService.updateCaregiverTask(taskId, updates);
      // Mark as synced
      await caregiverRepository.updateTask(taskId, { synced: true });
    } catch (error) {
      console.warn('Failed to sync task update to Supabase:', error);
    }

    return task;
  }

  /**
   * Complete a caregiver task
   */
  async completeTask(taskId: string, notes?: string): Promise<CaregiverTask> {
    return await caregiverRepository.completeTask(taskId, notes);
  }

  /**
   * Mark task as in progress
   */
  async startTask(taskId: string): Promise<CaregiverTask> {
    return await caregiverRepository.startTask(taskId);
  }

  /**
   * Mark task as missed
   */
  async missTask(taskId: string, notes?: string): Promise<CaregiverTask> {
    return await caregiverRepository.missTask(taskId, notes);
  }

  /**
   * Get pending tasks for a caregiver
   */
  async getPendingTasks(caregiverId: string): Promise<CaregiverTask[]> {
    return await caregiverRepository.getPendingTasks(caregiverId);
  }

  /**
   * Get completed tasks for a caregiver
   */
  async getCompletedTasks(caregiverId: string): Promise<CaregiverTask[]> {
    return await caregiverRepository.getCompletedTasks(caregiverId);
  }

  /**
   * Get tasks for today for a caregiver
   */
  async getTodayTasks(caregiverId: string): Promise<CaregiverTask[]> {
    return await caregiverRepository.getTodayTasks(caregiverId);
  }

  /**
   * Get caregiver dashboard data
   */
  async getCaregiverDashboardData(caregiverId: string): Promise<{
    assignments: CaregiverAssignment[];
    pendingTasks: CaregiverTask[];
    todayTasks: CaregiverTask[];
    completedTasks: CaregiverTask[];
  }> {
    const assignments = await this.getAssignmentsForCaregiver(caregiverId);
    const pendingTasks = await this.getPendingTasks(caregiverId);
    const todayTasks = await this.getTodayTasks(caregiverId);
    const completedTasks = await this.getCompletedTasks(caregiverId);

    return {
      assignments,
      pendingTasks,
      todayTasks,
      completedTasks,
    };
  }
}

export const caregiverService = new CaregiverService();
