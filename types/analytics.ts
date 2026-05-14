/**
 * Analytics, Organization, and Accessibility Types
 * Comprehensive types for advanced features
 */

// ==================== Analytics Types ====================

export interface AdherenceAnalytics {
  id: string;
  user_id: string;
  dependent_id?: string;
  period_start: string;
  period_end: string;
  adherence_percentage: number;
  total_medications: number;
  taken_count: number;
  missed_count: number;
  delayed_count: number;
  average_delay_minutes: number;
  consistency_score: number;
  confidence_level: 'low' | 'medium' | 'high';
  created_at: string;
  synced: boolean;
}

export interface WeeklyTrend {
  id: string;
  user_id: string;
  dependent_id?: string;
  week_start: string;
  week_end: string;
  adherence_percentage: number;
  missed_count: number;
  delayed_count: number;
  trend_direction: 'improving' | 'declining' | 'stable';
  created_at: string;
  synced: boolean;
}

export interface HealthRiskIndicator {
  id: string;
  user_id: string;
  dependent_id?: string;
  risk_level: 'low' | 'medium' | 'high';
  risk_factors: string[];
  missed_medicine_trend: number;
  routine_consistency: number;
  delayed_confirmation_rate: number;
  adherence_decline_rate: number;
  overall_score: number;
  generated_at: string;
  expires_at: string;
  synced: boolean;
}

export interface MedicineConsistency {
  id: string;
  user_id: string;
  dependent_id?: string;
  medication_id: string;
  medication_name: string;
  total_doses: number;
  taken_doses: number;
  missed_doses: number;
  delayed_doses: number;
  consistency_percentage: number;
  average_delay_minutes: number;
  best_time: string;
  worst_time: string;
  created_at: string;
  synced: boolean;
}

// ==================== Organization Types ====================

export type OrganizationType = 'hospital' | 'ngo' | 'rehab_center' | 'old_age_home' | 'orphanage';

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  description?: string;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  logo_url?: string;
  admin_user_id: string;
  patient_count: number;
  caregiver_count: number;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface OrganizationPatient {
  id: string;
  organization_id: string;
  patient_user_id: string;
  patient_name: string;
  assigned_caregiver_id?: string;
  assigned_caregiver_name?: string;
  admission_date: string;
  status: 'active' | 'inactive' | 'discharged';
  notes?: string;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface OrganizationAnalytics {
  id: string;
  organization_id: string;
  period_start: string;
  period_end: string;
  total_patients: number;
  active_patients: number;
  total_medications: number;
  overall_adherence_percentage: number;
  high_risk_patients: number;
  medium_risk_patients: number;
  low_risk_patients: number;
  caregiver_assignments: number;
  created_at: string;
  synced: boolean;
}

// ==================== Accessibility Types ====================

export type AccessibilityMode = 'standard' | 'elderly' | 'child_care';

export interface AccessibilitySettings {
  id: string;
  user_id: string;
  mode: AccessibilityMode;
  large_buttons: boolean;
  high_contrast: boolean;
  simplified_navigation: boolean;
  voice_first: boolean;
  reduced_complexity: boolean;
  font_size_scale: number;
  animation_speed: number;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface ElderlyModeSettings {
  id: string;
  user_id: string;
  enabled: boolean;
  extra_large_buttons: boolean;
  voice_assistant_enabled: boolean;
  simplified_ui: boolean;
  emergency_sos_prominent: boolean;
  caregiver_quick_call: boolean;
  medication_reminder_voice: boolean;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface ChildCareModeSettings {
  id: string;
  user_id: string;
  enabled: boolean;
  parent_control_enabled: boolean;
  vaccination_tracking: boolean;
  syrup_schedule: boolean;
  supplement_reminders: boolean;
  parent_notifications: boolean;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

// ==================== Vaccination Types ====================

export interface VaccinationRecord {
  id: string;
  user_id: string;
  dependent_id?: string;
  vaccine_name: string;
  vaccine_type: string;
  scheduled_date: string;
  administered_date?: string;
  status: 'scheduled' | 'administered' | 'missed' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface SupplementSchedule {
  id: string;
  user_id: string;
  dependent_id?: string;
  supplement_name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date?: string;
  time_of_day: string;
  status: 'active' | 'paused' | 'completed';
  created_at: string;
  updated_at: string;
  synced: boolean;
}

// ==================== Language Types ====================

export type SupportedLanguage = 'english' | 'hindi' | 'spanish' | 'french' | 'german';

export interface LanguageSettings {
  id: string;
  user_id: string;
  primary_language: SupportedLanguage;
  secondary_language?: SupportedLanguage;
  auto_translate: boolean;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface Translation {
  key: string;
  language: SupportedLanguage;
  translation: string;
}

// ==================== Dashboard Widget Types ====================

export interface DashboardWidget {
  id: string;
  type: 'adherence_summary' | 'trend_chart' | 'risk_indicator' | 'medication_list' | 'caregiver_status' | 'emergency_actions';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  enabled: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface AdherenceSummary {
  overall_percentage: number;
  this_week: number;
  last_week: number;
  trend: 'up' | 'down' | 'stable';
  streak_days: number;
}

export interface TrendDataPoint {
  date: string;
  value: number;
  label?: string;
}
