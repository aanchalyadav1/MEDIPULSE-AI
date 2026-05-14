/**
 * Caregiver Store - Zustand store for caregiver management
 */

import { create } from 'zustand';
import { Caregiver, CaregiverAssignment, CaregiverTask, PermissionLevel } from '../types';
import { caregiverService } from '../services/caregiverService';

interface CaregiverState {
  caregivers: Caregiver[];
  assignments: CaregiverAssignment[];
  tasks: CaregiverTask[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchCaregivers: () => Promise<void>;
  createCaregiver: (userId: string, data: any) => Promise<Caregiver>;
  updateCaregiver: (caregiverId: string, updates: Partial<Caregiver>) => Promise<void>;
  verifyCaregiver: (caregiverId: string) => Promise<void>;
  deactivateCaregiver: (caregiverId: string) => Promise<void>;
  
  fetchAssignments: (caregiverId: string) => Promise<void>;
  assignCaregiver: (
    caregiverId: string,
    dependentId: string,
    assignedByUserId: string,
    data: any
  ) => Promise<CaregiverAssignment>;
  updateAssignment: (assignmentId: string, updates: Partial<CaregiverAssignment>) => Promise<void>;
  endAssignment: (assignmentId: string) => Promise<void>;
  
  fetchTasks: (caregiverId: string) => Promise<void>;
  createTask: (caregiverId: string, dependentId: string, data: any) => Promise<CaregiverTask>;
  updateTask: (taskId: string, updates: Partial<CaregiverTask>) => Promise<void>;
  completeTask: (taskId: string, notes?: string) => Promise<void>;
  startTask: (taskId: string) => Promise<void>;
  missTask: (taskId: string, notes?: string) => Promise<void>;
  
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useCaregiverStore = create<CaregiverState>((set, get) => ({
  caregivers: [],
  assignments: [],
  tasks: [],
  loading: false,
  error: null,

  fetchCaregivers: async () => {
    set({ loading: true, error: null });
    try {
      const caregivers = await caregiverService.getCaregivers();
      set({ caregivers, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createCaregiver: async (userId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const caregiver = await caregiverService.createCaregiver(userId, data);
      set((state) => ({
        caregivers: [caregiver, ...state.caregivers],
        loading: false,
      }));
      return caregiver;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateCaregiver: async (caregiverId: string, updates: Partial<Caregiver>) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.updateCaregiver(caregiverId, updates);
      set((state) => ({
        caregivers: state.caregivers.map((c) =>
          c.id === caregiverId ? { ...c, ...updates } : c
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  verifyCaregiver: async (caregiverId: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.verifyCaregiver(caregiverId);
      set((state) => ({
        caregivers: state.caregivers.map((c) =>
          c.id === caregiverId ? { ...c, verified: true } : c
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  deactivateCaregiver: async (caregiverId: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.deactivateCaregiver(caregiverId);
      set((state) => ({
        caregivers: state.caregivers.map((c) =>
          c.id === caregiverId ? { ...c, active: false } : c
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  fetchAssignments: async (caregiverId: string) => {
    set({ loading: true, error: null });
    try {
      const assignments = await caregiverService.getAssignmentsForCaregiver(caregiverId);
      set({ assignments, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  assignCaregiver: async (
    caregiverId: string,
    dependentId: string,
    assignedByUserId: string,
    data: any
  ) => {
    set({ loading: true, error: null });
    try {
      const assignment = await caregiverService.assignCaregiver(
        caregiverId,
        dependentId,
        assignedByUserId,
        data
      );
      set((state) => ({
        assignments: [...state.assignments, assignment],
        loading: false,
      }));
      return assignment;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateAssignment: async (assignmentId: string, updates: Partial<CaregiverAssignment>) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.updateAssignment(assignmentId, updates);
      set((state) => ({
        assignments: state.assignments.map((a) =>
          a.id === assignmentId ? { ...a, ...updates } : a
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  endAssignment: async (assignmentId: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.endAssignment(assignmentId);
      set((state) => ({
        assignments: state.assignments.map((a) =>
          a.id === assignmentId ? { ...a, active: false } : a
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  fetchTasks: async (caregiverId: string) => {
    set({ loading: true, error: null });
    try {
      const tasks = await caregiverService.getTasksForCaregiver(caregiverId);
      set({ tasks, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createTask: async (caregiverId: string, dependentId: string, data: any) => {
    set({ loading: true, error: null });
    try {
      const task = await caregiverService.createTask(caregiverId, dependentId, data);
      set((state) => ({
        tasks: [...state.tasks, task],
        loading: false,
      }));
      return task;
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  updateTask: async (taskId: string, updates: Partial<CaregiverTask>) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.updateTask(taskId, updates);
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, ...updates } : t
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  completeTask: async (taskId: string, notes?: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.completeTask(taskId, notes);
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, status: 'completed', completed_time: new Date().toISOString() } : t
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  startTask: async (taskId: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.startTask(taskId);
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, status: 'in_progress' } : t
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },

  missTask: async (taskId: string, notes?: string) => {
    set({ loading: true, error: null });
    try {
      await caregiverService.missTask(taskId, notes);
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, status: 'missed' } : t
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
