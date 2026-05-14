/**
 * Central type definitions for MediPulse AI
 * This file contains all shared TypeScript interfaces and types
 */

// Auth Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: User;
}

// Profile Types
export interface Profile {
  id: string;
  user_id: string;
  date_of_birth?: string;
  phone?: string;
  emergency_contact?: string;
  blood_type?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  created_at: string;
  updated_at: string;
}

export interface CurrentProfileState {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

// Onboarding Types
export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface OnboardingState {
  currentStep: number;
  steps: OnboardingStep[];
  completed: boolean;
  skipped: boolean;
}

// Medication Types
export interface Medication {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  frequency: MedicationFrequency;
  timing: MedicationTiming;
  start_date: string;
  end_date?: string;
  instructions?: string;
  stock_count: number;
  refill_threshold: number;
  medicine_type: MedicineType;
  category?: string;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export type MedicationFrequency = 
  | 'once_daily'
  | 'twice_daily'
  | 'three_times_daily'
  | 'four_times_daily'
  | 'every_4_hours'
  | 'every_6_hours'
  | 'every_8_hours'
  | 'every_12_hours'
  | 'weekly'
  | 'monthly'
  | 'as_needed';

export type MedicationTiming = 
  | 'before_meal'
  | 'after_meal'
  | 'with_meal'
  | 'empty_stomach'
  | 'bedtime'
  | 'morning'
  | 'anytime';

export type MedicineType = 
  | 'tablet'
  | 'capsule'
  | 'liquid'
  | 'injection'
  | 'inhaler'
  | 'cream'
  | 'drops'
  | 'patch'
  | 'other';

export interface MedicationReminder {
  id: string;
  medication_id: string;
  time: string; // HH:mm format
  days_of_week: number[]; // 0-6 (Sunday-Saturday)
  enabled: boolean;
  notification_id?: string;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  reminder_id?: string;
  status: AdherenceStatus;
  scheduled_time: string;
  taken_time?: string;
  notes?: string;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export type AdherenceStatus = 'taken' | 'missed' | 'delayed' | 'skipped' | 'snoozed';

export interface AdherenceStats {
  total: number;
  taken: number;
  missed: number;
  delayed: number;
  percentage: number;
}

// Family Types
export interface FamilyMember {
  id: string;
  user_id: string;
  name: string;
  relationship: string;
  date_of_birth?: string;
  phone?: string;
  avatar_url?: string;
  can_view_medications: boolean;
  can_set_reminders: boolean;
  created_at: string;
  updated_at: string;
}

// Profile Types
export type ProfileType = 'self' | 'dependent' | 'elderly' | 'child' | 'caregiver_managed';

export interface DependentProfile {
  id: string;
  primary_user_id: string; // The main account holder
  dependent_name: string;
  profile_type: ProfileType;
  date_of_birth?: string;
  relationship: string;
  phone?: string;
  avatar_url?: string;
  medical_notes?: string;
  special_needs?: string[];
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Permission Types
export type PermissionLevel = 'full_access' | 'assist_access' | 'view_only';

export interface FamilyPermission {
  id: string;
  dependent_id: string;
  granted_to_user_id: string;
  permission_level: PermissionLevel;
  granted_by_user_id: string;
  can_view_medications: boolean;
  can_set_reminders: boolean;
  can_log_adherence: boolean;
  can_edit_medications: boolean;
  can_view_health_data: boolean;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Caregiver Types
export interface Caregiver {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  organization_id?: string;
  specialization?: string;
  license_number?: string;
  verified: boolean;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export interface CaregiverAssignment {
  id: string;
  caregiver_id: string;
  dependent_id: string;
  assigned_by_user_id: string;
  start_date: string;
  end_date?: string;
  shift_type?: 'day' | 'night' | 'rotating' | 'on_call';
  tasks: string[];
  permission_level: PermissionLevel;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export interface CaregiverTask {
  id: string;
  caregiver_id: string;
  dependent_id: string;
  task_type: 'medication_administration' | 'vital_check' | 'meal_assistance' | 'mobility' | 'hygiene' | 'other';
  title: string;
  description?: string;
  scheduled_time: string;
  completed_time?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'missed';
  notes?: string;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Escalation Types
export type EscalationLevel = 'reminder' | 'family_alert' | 'caregiver_alert' | 'organization_alert' | 'emergency';

export interface EscalationEvent {
  id: string;
  medication_log_id?: string;
  dependent_id: string;
  escalation_level: EscalationLevel;
  triggered_by: 'system' | 'user' | 'caregiver';
  reason: string;
  notified_users: string[]; // User IDs who were notified
  notified_at?: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  resolved: boolean;
  resolved_at?: string;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Emergency Types
export interface EmergencyContact {
  id: string;
  user_id: string;
  dependent_id?: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  priority: number; // 1 = highest priority
  is_primary: boolean;
  location_sharing_enabled: boolean;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

export interface SOSEvent {
  id: string;
  user_id: string;
  dependent_id?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  emergency_type: 'medical' | 'fall' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'responding' | 'resolved' | 'cancelled';
  contacts_notified: string[]; // Emergency contact IDs
  caregivers_notified: string[]; // Caregiver IDs
  notes?: string;
  resolved_at?: string;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Adherence Monitoring for Dependents
export interface DependentAdherence {
  dependent_id: string;
  date: string;
  total_medications: number;
  taken: number;
  missed: number;
  delayed: number;
  confidence_score: number; // 0-100
  risk_level: 'low' | 'medium' | 'high';
  last_updated: string;
}

// Organization Types (for scalability)
export interface Organization {
  id: string;
  name: string;
  type: 'hospital' | 'ngo' | 'rehab_center' | 'orphanage' | 'clinic' | 'other';
  address?: string;
  phone?: string;
  email?: string;
  admin_user_id: string;
  active: boolean;
  synced: boolean;
  created_at: string;
  updated_at: string;
}

// Sync Types
export interface SyncState {
  isSyncing: boolean;
  lastSyncTime: string | null;
  pendingCount: number;
  error: string | null;
}

export interface SyncQueueItem {
  id: string;
  type: 'medication' | 'reminder' | 'log';
  action: 'create' | 'update' | 'delete';
  data: any;
  retryCount: number;
  createdAt: string;
}

// Navigation Types
export type RootStackParamList = {
  index: undefined;
  auth: { screen: 'login' | 'register' };
  dashboard: undefined;
  medications: undefined;
  'medications/add': undefined;
  'medications/edit': { id: string };
  'medications/details': { id: string };
  reminders: undefined;
  family: undefined;
  profile: undefined;
  settings: undefined;
};

// API Response Types
export interface ApiResponse<T> {
  data: T;
  error: string | null;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  full_name: string;
}

export interface ProfileFormData {
  full_name: string;
  date_of_birth?: string;
  phone?: string;
  emergency_contact?: string;
  blood_type?: string;
  allergies?: string[];
  chronic_conditions?: string[];
}

export interface MedicationFormData {
  name: string;
  dosage: string;
  frequency: MedicationFrequency;
  timing: MedicationTiming;
  start_date: string;
  end_date?: string;
  instructions?: string;
  stock_count: number;
  refill_threshold: number;
  medicine_type: MedicineType;
  category?: string;
}

// App State Types
export interface AppState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

// Theme Types
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  error: string;
  onPrimary: string;
  onSecondary: string;
  onBackground: string;
  onSurface: string;
  onError: string;
}

// Export AI/OCR/Voice types
export * from './ai';

// Export Analytics, Organization, and Accessibility types
export * from './analytics';
