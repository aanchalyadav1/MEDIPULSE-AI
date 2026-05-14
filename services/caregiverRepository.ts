/**
 * Caregiver Repository - Business logic layer for caregiver management
 * Coordinates between SQLite and sync services
 */

import { sqliteService } from '../database/sqlite';
import { Caregiver, CaregiverAssignment, CaregiverTask, PermissionLevel } from '../types';

// Simple ID generator
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class CaregiverRepository {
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
    const caregiver: Caregiver = {
      id: generateId(),
      user_id: userId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      avatar_url: data.avatar_url,
      organization_id: data.organization_id,
      specialization: data.specialization,
      license_number: data.license_number,
      verified: false,
      active: true,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertCaregiver(caregiver);
    return caregiver;
  }

  /**
   * Get all caregivers
   */
  async getCaregivers(): Promise<Caregiver[]> {
    return await sqliteService.getCaregivers();
  }

  /**
   * Get a caregiver by ID
   */
  async getCaregiverById(caregiverId: string): Promise<Caregiver | null> {
    return await sqliteService.getCaregiverById(caregiverId);
  }

  /**
   * Get a caregiver by user ID
   */
  async getCaregiverByUserId(userId: string): Promise<Caregiver | null> {
    return await sqliteService.getCaregiverByUserId(userId);
  }

  /**
   * Update a caregiver
   */
  async updateCaregiver(
    caregiverId: string,
    updates: Partial<Caregiver>
  ): Promise<Caregiver> {
    const existing = await sqliteService.getCaregiverById(caregiverId);
    if (!existing) throw new Error('Caregiver not found');

    const updated: Caregiver = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateCaregiver(updated);
    return updated;
  }

  /**
   * Verify a caregiver
   */
  async verifyCaregiver(caregiverId: string): Promise<Caregiver> {
    return await this.updateCaregiver(caregiverId, { verified: true });
  }

  /**
   * Deactivate a caregiver
   */
  async deactivateCaregiver(caregiverId: string): Promise<Caregiver> {
    return await this.updateCaregiver(caregiverId, { active: false });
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
    const assignment: CaregiverAssignment = {
      id: generateId(),
      caregiver_id: caregiverId,
      dependent_id: dependentId,
      assigned_by_user_id: assignedByUserId,
      start_date: data.start_date,
      end_date: data.end_date,
      shift_type: data.shift_type,
      tasks: data.tasks,
      permission_level: data.permission_level,
      active: true,
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertCaregiverAssignment(assignment);
    return assignment;
  }

  /**
   * Get assignments for a caregiver
   */
  async getAssignmentsForCaregiver(caregiverId: string): Promise<CaregiverAssignment[]> {
    return await sqliteService.getAssignmentsForCaregiver(caregiverId);
  }

  /**
   * Get assignments for a dependent
   */
  async getAssignmentsForDependent(dependentId: string): Promise<CaregiverAssignment[]> {
    return await sqliteService.getAssignmentsForDependent(dependentId);
  }

  /**
   * Update a caregiver assignment
   */
  async updateAssignment(
    assignmentId: string,
    updates: Partial<CaregiverAssignment>
  ): Promise<CaregiverAssignment> {
    const assignments = await sqliteService.getAssignmentsForCaregiver('');
    const existing = assignments.find(a => a.id === assignmentId);
    if (!existing) throw new Error('Assignment not found');

    const updated: CaregiverAssignment = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateCaregiverAssignment(updated);
    return updated;
  }

  /**
   * End a caregiver assignment
   */
  async endAssignment(assignmentId: string): Promise<CaregiverAssignment> {
    return await this.updateAssignment(assignmentId, {
      active: false,
      end_date: new Date().toISOString(),
    });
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
    const task: CaregiverTask = {
      id: generateId(),
      caregiver_id: caregiverId,
      dependent_id: dependentId,
      task_type: data.task_type,
      title: data.title,
      description: data.description,
      scheduled_time: data.scheduled_time,
      status: 'pending',
      synced: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await sqliteService.insertCaregiverTask(task);
    return task;
  }

  /**
   * Get tasks for a caregiver
   */
  async getTasksForCaregiver(caregiverId: string): Promise<CaregiverTask[]> {
    return await sqliteService.getTasksForCaregiver(caregiverId);
  }

  /**
   * Get tasks for a dependent
   */
  async getTasksForDependent(dependentId: string): Promise<CaregiverTask[]> {
    return await sqliteService.getTasksForDependent(dependentId);
  }

  /**
   * Update a caregiver task
   */
  async updateTask(
    taskId: string,
    updates: Partial<CaregiverTask>
  ): Promise<CaregiverTask> {
    const tasks = await sqliteService.getTasksForCaregiver('');
    const existing = tasks.find(t => t.id === taskId);
    if (!existing) throw new Error('Task not found');

    const updated: CaregiverTask = {
      ...existing,
      ...updates,
      synced: false,
      updated_at: new Date().toISOString(),
    };

    await sqliteService.updateCaregiverTask(updated);
    return updated;
  }

  /**
   * Complete a caregiver task
   */
  async completeTask(taskId: string, notes?: string): Promise<CaregiverTask> {
    return await this.updateTask(taskId, {
      status: 'completed',
      completed_time: new Date().toISOString(),
      notes,
    });
  }

  /**
   * Mark task as in progress
   */
  async startTask(taskId: string): Promise<CaregiverTask> {
    return await this.updateTask(taskId, {
      status: 'in_progress',
    });
  }

  /**
   * Mark task as missed
   */
  async missTask(taskId: string, notes?: string): Promise<CaregiverTask> {
    return await this.updateTask(taskId, {
      status: 'missed',
      notes,
    });
  }

  /**
   * Get pending tasks for a caregiver
   */
  async getPendingTasks(caregiverId: string): Promise<CaregiverTask[]> {
    const tasks = await this.getTasksForCaregiver(caregiverId);
    return tasks.filter(t => t.status === 'pending');
  }

  /**
   * Get completed tasks for a caregiver
   */
  async getCompletedTasks(caregiverId: string): Promise<CaregiverTask[]> {
    const tasks = await this.getTasksForCaregiver(caregiverId);
    return tasks.filter(t => t.status === 'completed');
  }

  /**
   * Get tasks for today for a caregiver
   */
  async getTodayTasks(caregiverId: string): Promise<CaregiverTask[]> {
    const tasks = await this.getTasksForCaregiver(caregiverId);
    const today = new Date().toISOString().split('T')[0];
    return tasks.filter(t => t.scheduled_time.startsWith(today));
  }
}

export const caregiverRepository = new CaregiverRepository();
