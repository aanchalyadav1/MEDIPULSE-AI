/**
 * Supabase Client Configuration
 * Complete authentication and profile service layer
 */

import { Platform } from 'react-native';

// Dynamically import URL polyfill only for React Native (not web)
if (Platform.OS !== 'web') {
  require('react-native-url-polyfill/auto');
}

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants/app';

// Environment variables
const supabaseUrl =
  SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '';

const supabaseAnonKey =
  SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Supabase client instance
 */
export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

/**
 * Database table names
 */
export const TABLES = {
  PROFILES: 'profiles',
  MEDICATIONS: 'medications',
  MEDICATION_REMINDERS: 'medication_reminders',
  MEDICATION_LOGS: 'medication_logs',
  FAMILY_MEMBERS: 'family_members',
  DEPENDENT_PROFILES: 'dependent_profiles',
  FAMILY_PERMISSIONS: 'family_permissions',
  CAREGIVERS: 'caregivers',
  CAREGIVER_ASSIGNMENTS: 'caregiver_assignments',
  CAREGIVER_TASKS: 'caregiver_tasks',
  ESCALATION_EVENTS: 'escalation_events',
  EMERGENCY_CONTACTS: 'emergency_contacts',
  SOS_EVENTS: 'sos_events',
  ORGANIZATIONS: 'organizations',
  PRESCRIPTION_OCR: 'prescription_ocr',
  MEDICINE_IMAGES: 'medicine_images',
  CHAT_SESSIONS: 'chat_sessions',
  CHAT_MESSAGES: 'chat_messages',
  VOICE_SETTINGS: 'voice_settings',
  VOICE_REMINDERS: 'voice_reminders',
  PRECAUTIONS: 'precautions',
  PRECAUTION_ALERTS: 'precaution_alerts',
  AI_INSIGHTS: 'ai_insights',
  BEHAVIOR_EVENTS: 'behavior_events',
  ADHERENCE_ANALYTICS: 'adherence_analytics',
  WEEKLY_TRENDS: 'weekly_trends',
  HEALTH_RISK_INDICATORS: 'health_risk_indicators',
  MEDICINE_CONSISTENCY: 'medicine_consistency',
  ORGANIZATION_PATIENTS: 'organization_patients',
  ORGANIZATION_ANALYTICS: 'organization_analytics',
  ACCESSIBILITY_SETTINGS: 'accessibility_settings',
  ELDERLY_MODE_SETTINGS: 'elderly_mode_settings',
  CHILD_CARE_MODE_SETTINGS: 'child_care_mode_settings',
  VACCINATION_RECORDS: 'vaccination_records',
  SUPPLEMENT_SCHEDULES: 'supplement_schedules',
  LANGUAGE_SETTINGS: 'language_settings',
  DASHBOARD_WIDGETS: 'dashboard_widgets',
} as const;

/**
 * Helper function to check if Supabase is configured
 */
export const isSupabaseConfigured = (): boolean => {
  return (
    !!supabaseUrl &&
    !!supabaseAnonKey &&
    supabaseUrl !== 'your_supabase_url' &&
    supabaseAnonKey !== 'your_supabase_anon_key'
  );
};

/**
 * Authentication Service
 * Handles all authentication operations
 */
export const authService = {
  /**
   * Sign up a new user
   */
  signUp: async (
    email: string,
    password: string,
    fullName: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) throw error;
    return data;
  },

  /**
   * Sign in a user
   */
  signIn: async (email: string, password: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) throw error;
    return data;
  },

  /**
   * Sign out current user
   */
  signOut: async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  },

  /**
   * Get current session
   */
  getSession: async () => {
    const { data, error } =
      await supabase.auth.getSession();

    if (error) throw error;

    return data.session;
  },

  /**
   * Get current user
   */
  getUser: async () => {
    const { data, error } =
      await supabase.auth.getUser();

    if (error) throw error;

    return data.user;
  },

  /**
   * Reset password
   */
  resetPassword: async (email: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo:
            'medipulse://auth/reset-password',
        }
      );

    if (error) throw error;
  },

  /**
   * Update password
   */
  updatePassword: async (
    newPassword: string
  ) => {
    const { error } =
      await supabase.auth.updateUser({
        password: newPassword,
      });

    if (error) throw error;
  },

  /**
   * Listen to auth state changes
   */
  onAuthStateChange: (
    callback: (
      event: string,
      session: any
    ) => void
  ) => {
    return supabase.auth.onAuthStateChange(
      callback
    );
  },
};

/**
 * Profile Service
 * Handles all profile operations
 */
export const profileService = {
  /**
   * Fetch user profile
   */
  fetchProfile: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.PROFILES)
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      // If profile doesn't exist, return null
      if (error.code === 'PGRST116')
        return null;

      throw error;
    }

    return data;
  },

  /**
   * Create user profile
   */
  createProfile: async (profile: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.PROFILES)
      .insert(profile)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update user profile
   */
  updateProfile: async (
    userId: string,
    updates: any
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.PROFILES)
      .update({
        ...updates,
        updated_at:
          new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete user profile
   */
  deleteProfile: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { error } = await supabase
      .from(TABLES.PROFILES)
      .delete()
      .eq('user_id', userId);

    if (error) throw error;
  },
};

/**
 * Medication Service
 * Handles all medication operations
 */
export const medicationService = {
  /**
   * Fetch medications
   */
  fetchMedications: async (
    userId: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATIONS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', {
        ascending: false,
      });

    if (error) throw error;

    return data;
  },

  /**
   * Create medication
   */
  createMedication: async (
    medication: any
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATIONS)
      .insert(medication)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update medication
   */
  updateMedication: async (
    medicationId: string,
    updates: any
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATIONS)
      .update({
        ...updates,
        updated_at:
          new Date().toISOString(),
      })
      .eq('id', medicationId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete medication
   */
  deleteMedication: async (
    medicationId: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { error } = await supabase
      .from(TABLES.MEDICATIONS)
      .delete()
      .eq('id', medicationId);

    if (error) throw error;
  },

  /**
   * Fetch reminders
   */
  fetchReminders: async (
    medicationId: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATION_REMINDERS)
      .select('*')
      .eq('medication_id', medicationId);

    if (error) throw error;

    return data;
  },

  /**
   * Create reminder
   */
  createReminder: async (reminder: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATION_REMINDERS)
      .insert(reminder)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update reminder
   */
  updateReminder: async (
    reminderId: string,
    updates: any
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATION_REMINDERS)
      .update({
        ...updates,
        updated_at:
          new Date().toISOString(),
      })
      .eq('id', reminderId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete reminder
   */
  deleteReminder: async (
    reminderId: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { error } = await supabase
      .from(TABLES.MEDICATION_REMINDERS)
      .delete()
      .eq('id', reminderId);

    if (error) throw error;
  },

  /**
   * Fetch medication logs
   */
  fetchLogs: async (
    userId: string,
    startDate?: string,
    endDate?: string
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    let query = supabase
      .from(TABLES.MEDICATION_LOGS)
      .select('*')
      .eq('user_id', userId);

    if (startDate) {
      query = query.gte(
        'scheduled_time',
        startDate
      );
    }

    if (endDate) {
      query = query.lte(
        'scheduled_time',
        endDate
      );
    }

    const { data, error } =
      await query.order('scheduled_time', {
        ascending: false,
      });

    if (error) throw error;

    return data;
  },

  /**
   * Create medication log
   */
  createLog: async (log: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATION_LOGS)
      .insert(log)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update medication log
   */
  updateLog: async (
    logId: string,
    updates: any
  ) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.MEDICATION_LOGS)
      .update({
        ...updates,
        updated_at:
          new Date().toISOString(),
      })
      .eq('id', logId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};

/**
 * Family Service
 * Handles all family and dependent profile operations
 */
export const familyService = {
  /**
   * Fetch dependent profiles for a user
   */
  fetchDependentProfiles: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.DEPENDENT_PROFILES)
      .select('*')
      .eq('primary_user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Create dependent profile
   */
  createDependentProfile: async (profile: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.DEPENDENT_PROFILES)
      .insert(profile)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update dependent profile
   */
  updateDependentProfile: async (profileId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.DEPENDENT_PROFILES)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profileId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete dependent profile
   */
  deleteDependentProfile: async (profileId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { error } = await supabase
      .from(TABLES.DEPENDENT_PROFILES)
      .delete()
      .eq('id', profileId);

    if (error) throw error;
  },

  /**
   * Fetch family permissions for a dependent
   */
  fetchPermissionsForDependent: async (dependentId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.FAMILY_PERMISSIONS)
      .select('*')
      .eq('dependent_id', dependentId)
      .eq('active', true);

    if (error) throw error;

    return data;
  },

  /**
   * Create family permission
   */
  createFamilyPermission: async (permission: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.FAMILY_PERMISSIONS)
      .insert(permission)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update family permission
   */
  updateFamilyPermission: async (permissionId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.FAMILY_PERMISSIONS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', permissionId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};

/**
 * Caregiver Service
 * Handles all caregiver operations
 */
export const caregiverService = {
  /**
   * Fetch all caregivers
   */
  fetchCaregivers: async () => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVERS)
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Create caregiver
   */
  createCaregiver: async (caregiver: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVERS)
      .insert(caregiver)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update caregiver
   */
  updateCaregiver: async (caregiverId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVERS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', caregiverId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Fetch caregiver assignments
   */
  fetchAssignmentsForCaregiver: async (caregiverId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_ASSIGNMENTS)
      .select('*')
      .eq('caregiver_id', caregiverId)
      .eq('active', true);

    if (error) throw error;

    return data;
  },

  /**
   * Create caregiver assignment
   */
  createCaregiverAssignment: async (assignment: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_ASSIGNMENTS)
      .insert(assignment)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update caregiver assignment
   */
  updateCaregiverAssignment: async (assignmentId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_ASSIGNMENTS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', assignmentId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Fetch caregiver tasks
   */
  fetchTasksForCaregiver: async (caregiverId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_TASKS)
      .select('*')
      .eq('caregiver_id', caregiverId)
      .order('scheduled_time', { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Create caregiver task
   */
  createCaregiverTask: async (task: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_TASKS)
      .insert(task)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update caregiver task
   */
  updateCaregiverTask: async (taskId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.CAREGIVER_TASKS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};

/**
 * Escalation Service
 * Handles all escalation event operations
 */
export const escalationService = {
  /**
   * Fetch escalation events for a dependent
   */
  fetchEscalationEventsForDependent: async (dependentId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.ESCALATION_EVENTS)
      .select('*')
      .eq('dependent_id', dependentId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Create escalation event
   */
  createEscalationEvent: async (event: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.ESCALATION_EVENTS)
      .insert(event)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update escalation event
   */
  updateEscalationEvent: async (eventId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.ESCALATION_EVENTS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};

/**
 * Emergency Service
 * Handles all emergency contact and SOS event operations
 */
export const emergencyService = {
  /**
   * Fetch emergency contacts for a user
   */
  fetchEmergencyContacts: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.EMERGENCY_CONTACTS)
      .select('*')
      .eq('user_id', userId)
      .eq('active', true)
      .order('priority', { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Create emergency contact
   */
  createEmergencyContact: async (contact: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.EMERGENCY_CONTACTS)
      .insert(contact)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update emergency contact
   */
  updateEmergencyContact: async (contactId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.EMERGENCY_CONTACTS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', contactId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Fetch SOS events for a user
   */
  fetchSOSEventsForUser: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.SOS_EVENTS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Create SOS event
   */
  createSOSEvent: async (event: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.SOS_EVENTS)
      .insert(event)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update SOS event
   */
  updateSOSEvent: async (eventId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase not configured. Please set environment variables.'
      );
    }

    const { data, error } = await supabase
      .from(TABLES.SOS_EVENTS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};

/**
 * AI/OCR Supabase Service
 * Handles sync for AI, OCR, and voice features
 */
export const aiSupabaseService = {
  /**
   * Fetch prescription OCR records for a user
   */
  fetchPrescriptionOCR: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.PRESCRIPTION_OCR)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Create prescription OCR record
   */
  createPrescriptionOCR: async (ocr: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.PRESCRIPTION_OCR)
      .insert(ocr)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update prescription OCR
   */
  updatePrescriptionOCR: async (ocrId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.PRESCRIPTION_OCR)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ocrId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch chat sessions for a user
   */
  fetchChatSessions: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.CHAT_SESSIONS)
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Create chat session
   */
  createChatSession: async (session: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.CHAT_SESSIONS)
      .insert(session)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update chat session
   */
  updateChatSession: async (sessionId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.CHAT_SESSIONS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch voice settings for a user
   */
  fetchVoiceSettings: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.VOICE_SETTINGS)
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  /**
   * Create voice settings
   */
  createVoiceSettings: async (settings: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.VOICE_SETTINGS)
      .insert(settings)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update voice settings
   */
  updateVoiceSettings: async (settingsId: string, updates: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.VOICE_SETTINGS)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settingsId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch AI insights for a user
   */
  fetchAIInsights: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.AI_INSIGHTS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Create AI insight
   */
  createAIInsight: async (insight: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.AI_INSIGHTS)
      .insert(insight)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch behavior events for a user
   */
  fetchBehaviorEvents: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.BEHAVIOR_EVENTS)
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false })
      .limit(100);

    if (error) throw error;
    return data;
  },

  /**
   * Create behavior event
   */
  createBehaviorEvent: async (event: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.BEHAVIOR_EVENTS)
      .insert(event)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ==================== ANALYTICS SYNC ====================

  /**
   * Fetch adherence analytics for a user
   */
  fetchAdherenceAnalytics: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ADHERENCE_ANALYTICS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data;
  },

  /**
   * Create adherence analytics
   */
  createAdherenceAnalytics: async (analytics: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ADHERENCE_ANALYTICS)
      .insert(analytics)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch health risk indicator for a user
   */
  fetchHealthRiskIndicator: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.HEALTH_RISK_INDICATORS)
      .select('*')
      .eq('user_id', userId)
      .gt('expires_at', new Date().toISOString())
      .order('generated_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  /**
   * Create health risk indicator
   */
  createHealthRiskIndicator: async (indicator: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.HEALTH_RISK_INDICATORS)
      .insert(indicator)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ==================== ACCESSIBILITY SYNC ====================

  /**
   * Fetch accessibility settings for a user
   */
  fetchAccessibilitySettings: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ACCESSIBILITY_SETTINGS)
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  /**
   * Create accessibility settings
   */
  createAccessibilitySettings: async (settings: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ACCESSIBILITY_SETTINGS)
      .insert(settings)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update accessibility settings
   */
  updateAccessibilitySettings: async (id: string, settings: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ACCESSIBILITY_SETTINGS)
      .update(settings)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch language settings for a user
   */
  fetchLanguageSettings: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.LANGUAGE_SETTINGS)
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  /**
   * Create language settings
   */
  createLanguageSettings: async (settings: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.LANGUAGE_SETTINGS)
      .insert(settings)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update language settings
   */
  updateLanguageSettings: async (id: string, settings: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.LANGUAGE_SETTINGS)
      .update(settings)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ==================== ORGANIZATION SYNC ====================

  /**
   * Fetch organization patients
   */
  fetchOrganizationPatients: async (organizationId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ORGANIZATION_PATIENTS)
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Create organization patient
   */
  createOrganizationPatient: async (patient: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ORGANIZATION_PATIENTS)
      .insert(patient)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update organization patient
   */
  updateOrganizationPatient: async (id: string, patient: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ORGANIZATION_PATIENTS)
      .update(patient)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch organization analytics
   */
  fetchOrganizationAnalytics: async (organizationId: string) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ORGANIZATION_ANALYTICS)
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    return data;
  },

  /**
   * Create organization analytics
   */
  createOrganizationAnalytics: async (analytics: any) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured.');
    }

    const { data, error } = await supabase
      .from(TABLES.ORGANIZATION_ANALYTICS)
      .insert(analytics)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};