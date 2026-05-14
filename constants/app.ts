/**
 * Application constants for MediPulse AI
 */

export const APP_NAME = 'MediPulse AI';
export const APP_TAGLINE = 'Tech Lifesavers';

// API endpoints (placeholder for future backend)
export const API_BASE_URL = 'https://api.medipulse.ai/v1';

// Supabase configuration (placeholder)
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Storage keys
export const STORAGE_KEYS = {
  AUTH_SESSION: 'auth_session',
  USER_PROFILE: 'user_profile',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
  NOTIFICATIONS_ENABLED: 'notifications_enabled',
} as const;

// Onboarding steps
export const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to MediPulse AI',
    description: 'Your intelligent healthcare companion',
  },
  {
    id: 'medications',
    title: 'Track Medications',
    description: 'Never miss a dose with smart reminders',
  },
  {
    id: 'family',
    title: 'Family Care',
    description: 'Manage health for your loved ones',
  },
  {
    id: 'ai',
    title: 'AI-Powered',
    description: 'Get intelligent health insights',
  },
] as const;

// Medication frequencies
export const MEDICATION_FREQUENCIES = [
  'once_daily',
  'twice_daily',
  'three_times_daily',
  'four_times_daily',
  'every_4_hours',
  'every_6_hours',
  'every_8_hours',
  'every_12_hours',
  'weekly',
  'monthly',
  'as_needed',
] as const;

export const MEDICATION_TIMINGS = [
  'before_meal',
  'after_meal',
  'with_meal',
  'empty_stomach',
  'bedtime',
  'morning',
  'anytime',
] as const;

export const MEDICINE_TYPES = [
  'tablet',
  'capsule',
  'liquid',
  'injection',
  'inhaler',
  'cream',
  'drops',
  'patch',
  'other',
] as const;

// Blood types
export const BLOOD_TYPES = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const;

// Days of week
export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

// Relationship types
export const RELATIONSHIP_TYPES = [
  'Spouse',
  'Parent',
  'Child',
  'Sibling',
  'Grandparent',
  'Grandchild',
  'Other',
] as const;

// Notification settings
export const NOTIFICATION_TYPES = {
  MEDICATION_REMINDER: 'medication_reminder',
  REFILL_REMINDER: 'refill_reminder',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  FAMILY_UPDATE: 'family_update',
} as const;

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  AUTH_ERROR: 'Authentication failed. Please try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Welcome back!',
  REGISTER_SUCCESS: 'Account created successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  MEDICATION_ADDED: 'Medication added successfully!',
  REMINDER_SET: 'Reminder set successfully!',
} as const;
