/**
 * SQLite Service Layer for MediPulse AI
 * Handles offline medication storage, logs, and sync queue
 */

import * as SQLite from 'expo-sqlite';
import { 
  Medication, 
  MedicationReminder, 
  MedicationLog, 
  SyncQueueItem,
  DependentProfile,
  FamilyPermission,
  Caregiver,
  CaregiverAssignment,
  CaregiverTask,
  EscalationEvent,
  EmergencyContact,
  SOSEvent,
  Organization,
  PrescriptionOCR,
  MedicineImage,
  ChatSession,
  ChatMessage,
  VoiceSettings,
  VoiceReminder,
  Precaution,
  PrecautionAlert,
  AIInsight,
  BehaviorEvent,
  AdherenceAnalytics,
  WeeklyTrend,
  HealthRiskIndicator,
  MedicineConsistency,
  Organization as OrganizationAnalytics,
  OrganizationPatient,
  OrganizationAnalytics as OrgAnalytics,
  AccessibilitySettings,
  ElderlyModeSettings,
  ChildCareModeSettings,
  VaccinationRecord,
  SupplementSchedule,
  LanguageSettings,
  DashboardWidget,
} from '../types';

const DB_NAME = 'medipulse.db';
const DB_VERSION = 5;

// Database schema
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS medications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    timing TEXT NOT NULL,
    instructions TEXT,
    start_date TEXT NOT NULL,
    end_date TEXT,
    stock_count INTEGER DEFAULT 0,
    refill_threshold INTEGER DEFAULT 5,
    medicine_type TEXT NOT NULL,
    category TEXT,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS medication_reminders (
    id TEXT PRIMARY KEY,
    medication_id TEXT NOT NULL,
    time TEXT NOT NULL,
    days_of_week TEXT NOT NULL,
    enabled INTEGER DEFAULT 1,
    notification_id TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS medication_logs (
    id TEXT PRIMARY KEY,
    medication_id TEXT NOT NULL,
    reminder_id TEXT,
    status TEXT NOT NULL,
    scheduled_time TEXT NOT NULL,
    taken_time TEXT,
    notes TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    action TEXT NOT NULL,
    data TEXT NOT NULL,
    retry_count INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_medications_user_id ON medications(user_id);
  CREATE INDEX IF NOT EXISTS idx_medications_active ON medications(active);
  CREATE INDEX IF NOT EXISTS idx_medications_synced ON medications(synced);
  CREATE INDEX IF NOT EXISTS idx_reminders_medication_id ON medication_reminders(medication_id);
  CREATE INDEX IF NOT EXISTS idx_reminders_enabled ON medication_reminders(enabled);
  CREATE INDEX IF NOT EXISTS idx_logs_medication_id ON medication_logs(medication_id);
  CREATE INDEX IF NOT EXISTS idx_logs_status ON medication_logs(status);
  CREATE INDEX IF NOT EXISTS idx_logs_scheduled_time ON medication_logs(scheduled_time);
  CREATE INDEX IF NOT EXISTS idx_sync_queue_type ON sync_queue(type);

  CREATE TABLE IF NOT EXISTS dependent_profiles (
    id TEXT PRIMARY KEY,
    primary_user_id TEXT NOT NULL,
    dependent_name TEXT NOT NULL,
    profile_type TEXT NOT NULL,
    date_of_birth TEXT,
    relationship TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    medical_notes TEXT,
    special_needs TEXT,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (primary_user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS family_permissions (
    id TEXT PRIMARY KEY,
    dependent_id TEXT NOT NULL,
    granted_to_user_id TEXT NOT NULL,
    permission_level TEXT NOT NULL,
    granted_by_user_id TEXT NOT NULL,
    can_view_medications INTEGER DEFAULT 0,
    can_set_reminders INTEGER DEFAULT 0,
    can_log_adherence INTEGER DEFAULT 0,
    can_edit_medications INTEGER DEFAULT 0,
    can_view_health_data INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (dependent_id) REFERENCES dependent_profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS caregivers (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    organization_id TEXT,
    specialization TEXT,
    license_number TEXT,
    verified INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS caregiver_assignments (
    id TEXT PRIMARY KEY,
    caregiver_id TEXT NOT NULL,
    dependent_id TEXT NOT NULL,
    assigned_by_user_id TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT,
    shift_type TEXT,
    tasks TEXT,
    permission_level TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (caregiver_id) REFERENCES caregivers(id) ON DELETE CASCADE,
    FOREIGN KEY (dependent_id) REFERENCES dependent_profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS caregiver_tasks (
    id TEXT PRIMARY KEY,
    caregiver_id TEXT NOT NULL,
    dependent_id TEXT NOT NULL,
    task_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    scheduled_time TEXT NOT NULL,
    completed_time TEXT,
    status TEXT NOT NULL,
    notes TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (caregiver_id) REFERENCES caregivers(id) ON DELETE CASCADE,
    FOREIGN KEY (dependent_id) REFERENCES dependent_profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS escalation_events (
    id TEXT PRIMARY KEY,
    medication_log_id TEXT,
    dependent_id TEXT NOT NULL,
    escalation_level TEXT NOT NULL,
    triggered_by TEXT NOT NULL,
    reason TEXT NOT NULL,
    notified_users TEXT,
    notified_at TEXT,
    acknowledged_at TEXT,
    acknowledged_by TEXT,
    resolved INTEGER DEFAULT 0,
    resolved_at TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (dependent_id) REFERENCES dependent_profiles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS emergency_contacts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    priority INTEGER DEFAULT 1,
    is_primary INTEGER DEFAULT 0,
    location_sharing_enabled INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sos_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    location TEXT,
    emergency_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    status TEXT NOT NULL,
    contacts_notified TEXT,
    caregivers_notified TEXT,
    notes TEXT,
    resolved_at TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS organizations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    admin_user_id TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_dependent_profiles_primary_user ON dependent_profiles(primary_user_id);
  CREATE INDEX IF NOT EXISTS idx_dependent_profiles_active ON dependent_profiles(active);
  CREATE INDEX IF NOT EXISTS idx_family_permissions_dependent ON family_permissions(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_family_permissions_granted_to ON family_permissions(granted_to_user_id);
  CREATE INDEX IF NOT EXISTS idx_caregivers_user_id ON caregivers(user_id);
  CREATE INDEX IF NOT EXISTS idx_caregiver_assignments_caregiver ON caregiver_assignments(caregiver_id);
  CREATE INDEX IF NOT EXISTS idx_caregiver_assignments_dependent ON caregiver_assignments(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_caregiver_tasks_caregiver ON caregiver_tasks(caregiver_id);
  CREATE INDEX IF NOT EXISTS idx_caregiver_tasks_dependent ON caregiver_tasks(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_caregiver_tasks_status ON caregiver_tasks(status);
  CREATE INDEX IF NOT EXISTS idx_escalation_events_dependent ON escalation_events(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_escalation_events_level ON escalation_events(escalation_level);
  CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts(user_id);
  CREATE INDEX IF NOT EXISTS idx_emergency_contacts_dependent ON emergency_contacts(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_sos_events_user ON sos_events(user_id);
  CREATE INDEX IF NOT EXISTS idx_sos_events_status ON sos_events(status);

  CREATE TABLE IF NOT EXISTS prescription_ocr (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    image_uri TEXT NOT NULL,
    extracted_text TEXT,
    detected_medicines TEXT,
    status TEXT NOT NULL,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS medicine_images (
    id TEXT PRIMARY KEY,
    medication_id TEXT NOT NULL,
    image_type TEXT NOT NULL,
    image_uri TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    verified_by_caregiver TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    messages TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    context TEXT,
    timestamp TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS voice_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    language TEXT NOT NULL,
    voice_gender TEXT NOT NULL,
    speech_rate REAL NOT NULL,
    pitch REAL NOT NULL,
    enabled INTEGER DEFAULT 1,
    voice_confirmations INTEGER DEFAULT 0,
    text_to_speech_reminders INTEGER DEFAULT 0,
    voice_navigation INTEGER DEFAULT 0,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS voice_reminders (
    id TEXT PRIMARY KEY,
    medication_reminder_id TEXT NOT NULL,
    text TEXT NOT NULL,
    language TEXT NOT NULL,
    played_at TEXT,
    acknowledged INTEGER DEFAULT 0,
    FOREIGN KEY (medication_reminder_id) REFERENCES medication_reminders(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS precautions (
    id TEXT PRIMARY KEY,
    medication_id TEXT NOT NULL,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    message TEXT NOT NULL,
    description TEXT NOT NULL,
    actionable INTEGER DEFAULT 0,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS precaution_alerts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    precaution_id TEXT NOT NULL,
    acknowledged INTEGER DEFAULT 0,
    acknowledged_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (precaution_id) REFERENCES precautions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ai_insights (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    actionable INTEGER DEFAULT 0,
    action_suggestion TEXT,
    data TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS behavior_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    interaction_type TEXT NOT NULL,
    medication_reminder_id TEXT,
    timestamp TEXT NOT NULL,
    details TEXT,
    synced INTEGER DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_prescription_ocr_user ON prescription_ocr(user_id);
  CREATE INDEX IF NOT EXISTS idx_prescription_ocr_status ON prescription_ocr(status);
  CREATE INDEX IF NOT EXISTS idx_medicine_images_medication ON medicine_images(medication_id);
  CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON chat_sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
  CREATE INDEX IF NOT EXISTS idx_voice_settings_user ON voice_settings(user_id);
  CREATE INDEX IF NOT EXISTS idx_voice_reminders_reminder ON voice_reminders(medication_reminder_id);
  CREATE INDEX IF NOT EXISTS idx_precautions_medication ON precautions(medication_id);
  CREATE INDEX IF NOT EXISTS idx_precaution_alerts_user ON precaution_alerts(user_id);
  CREATE INDEX IF NOT EXISTS idx_ai_insights_user ON ai_insights(user_id);
  CREATE INDEX IF NOT EXISTS idx_ai_insights_dependent ON ai_insights(dependent_id);
  CREATE INDEX IF NOT EXISTS idx_behavior_events_user ON behavior_events(user_id);
  CREATE INDEX IF NOT EXISTS idx_behavior_events_type ON behavior_events(interaction_type);

  -- Analytics tables
  CREATE TABLE IF NOT EXISTS adherence_analytics (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    period_start TEXT NOT NULL,
    period_end TEXT NOT NULL,
    adherence_percentage REAL NOT NULL,
    total_medications INTEGER NOT NULL,
    taken_count INTEGER NOT NULL,
    missed_count INTEGER NOT NULL,
    delayed_count INTEGER NOT NULL,
    average_delay_minutes REAL NOT NULL,
    consistency_score REAL NOT NULL,
    confidence_level TEXT NOT NULL,
    created_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS weekly_trends (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    week_start TEXT NOT NULL,
    week_end TEXT NOT NULL,
    adherence_percentage REAL NOT NULL,
    missed_count INTEGER NOT NULL,
    delayed_count INTEGER NOT NULL,
    trend_direction TEXT NOT NULL,
    created_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS health_risk_indicators (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    risk_level TEXT NOT NULL,
    risk_factors TEXT,
    missed_medicine_trend REAL NOT NULL,
    routine_consistency REAL NOT NULL,
    delayed_confirmation_rate REAL NOT NULL,
    adherence_decline_rate REAL NOT NULL,
    overall_score REAL NOT NULL,
    generated_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS medicine_consistency (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    medication_id TEXT NOT NULL,
    medication_name TEXT NOT NULL,
    total_doses INTEGER NOT NULL,
    taken_doses INTEGER NOT NULL,
    missed_doses INTEGER NOT NULL,
    delayed_doses INTEGER NOT NULL,
    consistency_percentage REAL NOT NULL,
    average_delay_minutes REAL NOT NULL,
    best_time TEXT,
    worst_time TEXT,
    created_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  -- Organization tables
  CREATE TABLE IF NOT EXISTS organization_patients (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL,
    patient_user_id TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    assigned_caregiver_id TEXT,
    assigned_caregiver_name TEXT,
    admission_date TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS organization_analytics (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL,
    period_start TEXT NOT NULL,
    period_end TEXT NOT NULL,
    total_patients INTEGER NOT NULL,
    active_patients INTEGER NOT NULL,
    total_medications INTEGER NOT NULL,
    overall_adherence_percentage REAL NOT NULL,
    high_risk_patients INTEGER NOT NULL,
    medium_risk_patients INTEGER NOT NULL,
    low_risk_patients INTEGER NOT NULL,
    caregiver_assignments INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  -- Accessibility tables
  CREATE TABLE IF NOT EXISTS accessibility_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    large_buttons INTEGER DEFAULT 0,
    high_contrast INTEGER DEFAULT 0,
    simplified_navigation INTEGER DEFAULT 0,
    voice_first INTEGER DEFAULT 0,
    reduced_complexity INTEGER DEFAULT 0,
    font_size_scale REAL DEFAULT 1.0,
    animation_speed REAL DEFAULT 1.0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS elderly_mode_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    enabled INTEGER DEFAULT 0,
    extra_large_buttons INTEGER DEFAULT 0,
    voice_assistant_enabled INTEGER DEFAULT 0,
    simplified_ui INTEGER DEFAULT 0,
    emergency_sos_prominent INTEGER DEFAULT 0,
    caregiver_quick_call INTEGER DEFAULT 0,
    medication_reminder_voice INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS child_care_mode_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    enabled INTEGER DEFAULT 0,
    parent_control_enabled INTEGER DEFAULT 0,
    vaccination_tracking INTEGER DEFAULT 0,
    syrup_schedule INTEGER DEFAULT 0,
    supplement_reminders INTEGER DEFAULT 0,
    parent_notifications INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS vaccination_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    vaccine_name TEXT NOT NULL,
    vaccine_type TEXT NOT NULL,
    scheduled_date TEXT NOT NULL,
    administered_date TEXT,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS supplement_schedules (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    dependent_id TEXT,
    supplement_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT,
    time_of_day TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS language_settings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    primary_language TEXT NOT NULL,
    secondary_language TEXT,
    auto_translate INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS dashboard_widgets (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    position_x INTEGER NOT NULL,
    position_y INTEGER NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    enabled INTEGER DEFAULT 1,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    synced INTEGER DEFAULT 0
  );

  -- Indexes for new tables
  CREATE INDEX IF NOT EXISTS idx_adherence_analytics_user ON adherence_analytics(user_id);
  CREATE INDEX IF NOT EXISTS idx_adherence_analytics_period ON adherence_analytics(period_start, period_end);
  CREATE INDEX IF NOT EXISTS idx_weekly_trends_user ON weekly_trends(user_id);
  CREATE INDEX IF NOT EXISTS idx_weekly_trends_week ON weekly_trends(week_start);
  CREATE INDEX IF NOT EXISTS idx_health_risk_user ON health_risk_indicators(user_id);
  CREATE INDEX IF NOT EXISTS idx_medicine_consistency_user ON medicine_consistency(user_id);
  CREATE INDEX IF NOT EXISTS idx_medicine_consistency_med ON medicine_consistency(medication_id);
  CREATE INDEX IF NOT EXISTS idx_org_patients_org ON organization_patients(organization_id);
  CREATE INDEX IF NOT EXISTS idx_org_patients_user ON organization_patients(patient_user_id);
  CREATE INDEX IF NOT EXISTS idx_org_analytics_org ON organization_analytics(organization_id);
  CREATE INDEX IF NOT EXISTS idx_accessibility_user ON accessibility_settings(user_id);
  CREATE INDEX IF NOT EXISTS idx_elderly_mode_user ON elderly_mode_settings(user_id);
  CREATE INDEX IF NOT EXISTS idx_child_care_user ON child_care_mode_settings(user_id);
  CREATE INDEX IF NOT EXISTS idx_vaccination_user ON vaccination_records(user_id);
  CREATE INDEX IF NOT EXISTS idx_supplement_user ON supplement_schedules(user_id);
  CREATE INDEX IF NOT EXISTS idx_language_user ON language_settings(user_id);
  CREATE INDEX IF NOT EXISTS idx_dashboard_widgets_user ON dashboard_widgets(user_id);
`;

class SQLiteService {
  private db: SQLite.SQLiteDatabase | null = null;

  /**
   * Initialize database connection and schema
   */
  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(DB_NAME);
      await this.execSchema();
      console.log('SQLite database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize SQLite database:', error);
      throw error;
    }
  }

  /**
   * Execute schema creation
   */
  private async execSchema(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.execAsync(SCHEMA);
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }

  // ==================== MEDICATIONS ====================

  /**
   * Insert a new medication
   */
  async insertMedication(medication: Medication): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO medications (
        id, user_id, name, dosage, frequency, timing, instructions,
        start_date, end_date, stock_count, refill_threshold, medicine_type,
        category, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        medication.id,
        medication.user_id,
        medication.name,
        medication.dosage,
        medication.frequency,
        medication.timing,
        medication.instructions || null,
        medication.start_date,
        medication.end_date || null,
        medication.stock_count,
        medication.refill_threshold,
        medication.medicine_type,
        medication.category || null,
        medication.active ? 1 : 0,
        medication.synced ? 1 : 0,
        medication.created_at,
        medication.updated_at,
      ]
    );
  }

  /**
   * Get all medications for a user
   */
  async getMedications(userId: string): Promise<Medication[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medications WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => {
      // Handle both old and new schema
      if (row.timing !== undefined) {
        return this.mapMedicationRow(row);
      }
      // Legacy mapping for old schema
      return {
        id: row.id,
        user_id: row.user_id,
        name: row.name,
        dosage: row.dosage,
        frequency: row.frequency,
        timing: 'anytime' as const,
        instructions: row.instructions,
        start_date: row.start_date,
        end_date: row.end_date,
        stock_count: 0,
        refill_threshold: 5,
        medicine_type: 'tablet' as const,
        category: undefined,
        active: row.active === 1,
        synced: false,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    });
  }

  /**
   * Get active medications for a user
   */
  async getActiveMedications(userId: string): Promise<Medication[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medications WHERE user_id = ? AND active = 1 ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => {
      // Handle both old and new schema
      if (row.timing !== undefined) {
        return this.mapMedicationRow(row);
      }
      // Legacy mapping for old schema
      return {
        id: row.id,
        user_id: row.user_id,
        name: row.name,
        dosage: row.dosage,
        frequency: row.frequency,
        timing: 'anytime' as const,
        instructions: row.instructions,
        start_date: row.start_date,
        end_date: row.end_date,
        stock_count: 0,
        refill_threshold: 5,
        medicine_type: 'tablet' as const,
        category: undefined,
        active: row.active === 1,
        synced: false,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    });
  }

  /**
   * Get unsynced medications for sync
   */
  async getUnsyncedMedications(): Promise<Medication[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medications WHERE synced = 0 ORDER BY created_at DESC'
    );

    return result.map((row) => this.mapMedicationRow(row));
  }

  /**
   * Get a single medication by ID
   */
  async getMedicationById(medicationId: string): Promise<Medication | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM medications WHERE id = ?',
      [medicationId]
    );

    return result ? this.mapMedicationRow(result) : null;
  }

  /**
   * Update a medication
   */
  async updateMedication(medication: Medication): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE medications SET
        name = ?, dosage = ?, frequency = ?, timing = ?, instructions = ?,
        end_date = ?, stock_count = ?, refill_threshold = ?, medicine_type = ?,
        category = ?, active = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        medication.name,
        medication.dosage,
        medication.frequency,
        medication.timing,
        medication.instructions || null,
        medication.end_date || null,
        medication.stock_count,
        medication.refill_threshold,
        medication.medicine_type,
        medication.category || null,
        medication.active ? 1 : 0,
        medication.updated_at,
        medication.id,
      ]
    );
  }

  /**
   * Mark medication as synced
   */
  async markMedicationSynced(medicationId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medications SET synced = 1 WHERE id = ?',
      [medicationId]
    );
  }

  /**
   * Delete a medication
   */
  async deleteMedication(medicationId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM medications WHERE id = ?', [medicationId]);
  }

  /**
   * Decrement stock count
   */
  async decrementStock(medicationId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medications SET stock_count = stock_count - 1, synced = 0 WHERE id = ?',
      [medicationId]
    );
  }

  /**
   * Update stock count
   */
  async updateStock(medicationId: string, stockCount: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medications SET stock_count = ?, synced = 0 WHERE id = ?',
      [stockCount, medicationId]
    );
  }

  // ==================== REMINDERS ====================

  /**
   * Insert a medication reminder
   */
  async insertReminder(reminder: MedicationReminder): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO medication_reminders (
        id, medication_id, time, days_of_week, enabled, notification_id,
        synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reminder.id,
        reminder.medication_id,
        reminder.time,
        JSON.stringify(reminder.days_of_week),
        reminder.enabled ? 1 : 0,
        reminder.notification_id || null,
        reminder.synced ? 1 : 0,
        reminder.created_at,
        reminder.updated_at,
      ]
    );
  }

  /**
   * Get reminders for a medication
   */
  async getReminders(medicationId: string): Promise<MedicationReminder[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medication_reminders WHERE medication_id = ?',
      [medicationId]
    );

    return result.map((row) => {
      // Handle both old and new schema
      if (row.synced !== undefined) {
        return this.mapReminderRow(row);
      }
      // Legacy mapping for old schema
      return {
        id: row.id,
        medication_id: row.medication_id,
        time: row.time,
        days_of_week: JSON.parse(row.days_of_week),
        enabled: row.enabled === 1,
        notification_id: undefined,
        synced: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    });
  }

  /**
   * Get enabled reminders for a user
   */
  async getEnabledReminders(userId: string): Promise<MedicationReminder[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      `SELECT mr.* FROM medication_reminders mr
       INNER JOIN medications m ON mr.medication_id = m.id
       WHERE m.user_id = ? AND mr.enabled = 1 AND m.active = 1`,
      [userId]
    );

    return result.map((row) => this.mapReminderRow(row));
  }

  /**
   * Get unsynced reminders
   */
  async getUnsyncedReminders(): Promise<MedicationReminder[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medication_reminders WHERE synced = 0'
    );

    return result.map((row) => this.mapReminderRow(row));
  }

  /**
   * Update a reminder
   */
  async updateReminder(reminder: MedicationReminder): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE medication_reminders SET
        time = ?, days_of_week = ?, enabled = ?, notification_id = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        reminder.time,
        JSON.stringify(reminder.days_of_week),
        reminder.enabled ? 1 : 0,
        reminder.notification_id || null,
        reminder.updated_at,
        reminder.id,
      ]
    );
  }

  /**
   * Mark reminder as synced
   */
  async markReminderSynced(reminderId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medication_reminders SET synced = 1 WHERE id = ?',
      [reminderId]
    );
  }

  /**
   * Delete a reminder
   */
  async deleteReminder(reminderId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM medication_reminders WHERE id = ?', [reminderId]);
  }

  /**
   * Update reminder notification ID
   */
  async updateReminderNotificationId(reminderId: string, notificationId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medication_reminders SET notification_id = ? WHERE id = ?',
      [notificationId, reminderId]
    );
  }

  // ==================== LOGS ====================

  /**
   * Insert a medication log
   */
  async insertLog(log: MedicationLog): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO medication_logs (
        id, medication_id, reminder_id, status, scheduled_time,
        taken_time, notes, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        log.id,
        log.medication_id,
        log.reminder_id || null,
        log.status,
        log.scheduled_time,
        log.taken_time || null,
        log.notes || null,
        log.synced ? 1 : 0,
        log.created_at,
        log.updated_at,
      ]
    );
  }

  /**
   * Get logs for a medication
   */
  async getLogs(medicationId: string, limit?: number): Promise<MedicationLog[]> {
    if (!this.db) throw new Error('Database not initialized');

    const query = limit
      ? 'SELECT * FROM medication_logs WHERE medication_id = ? ORDER BY scheduled_time DESC LIMIT ?'
      : 'SELECT * FROM medication_logs WHERE medication_id = ? ORDER BY scheduled_time DESC';

    const params = limit ? [medicationId, limit] : [medicationId];
    const result = await this.db.getAllAsync<any>(query, params);

    return result.map((row) => this.mapLogRow(row));
  }

  /**
   * Get logs for a user for a specific date
   */
  async getLogsForDate(userId: string, date: string): Promise<MedicationLog[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      `SELECT ml.* FROM medication_logs ml
       INNER JOIN medications m ON ml.medication_id = m.id
       WHERE m.user_id = ? AND DATE(ml.scheduled_time) = ?
       ORDER BY ml.scheduled_time ASC`,
      [userId, date]
    );

    return result.map((row) => this.mapLogRow(row));
  }

  /**
   * Get unsynced logs
   */
  async getUnsyncedLogs(): Promise<MedicationLog[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medication_logs WHERE synced = 0 ORDER BY created_at ASC'
    );

    return result.map((row) => this.mapLogRow(row));
  }

  /**
   * Update a log
   */
  async updateLog(log: MedicationLog): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE medication_logs SET
        status = ?, taken_time = ?, notes = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        log.status,
        log.taken_time || null,
        log.notes || null,
        log.updated_at,
        log.id,
      ]
    );
  }

  /**
   * Mark log as synced
   */
  async markLogSynced(logId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE medication_logs SET synced = 1 WHERE id = ?',
      [logId]
    );
  }

  /**
   * Delete a log
   */
  async deleteLog(logId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM medication_logs WHERE id = ?', [logId]);
  }

  // ==================== SYNC QUEUE ====================

  /**
   * Add item to sync queue
   */
  async addToSyncQueue(item: SyncQueueItem): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO sync_queue (id, type, action, data, retry_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.type,
        item.action,
        JSON.stringify(item.data),
        item.retryCount,
        item.createdAt,
      ]
    );
  }

  /**
   * Get all items from sync queue
   */
  async getSyncQueue(): Promise<SyncQueueItem[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM sync_queue ORDER BY created_at ASC'
    );

    return result.map((row) => ({
      id: row.id,
      type: row.type,
      action: row.action,
      data: JSON.parse(row.data),
      retryCount: row.retry_count,
      createdAt: row.created_at,
    }));
  }

  /**
   * Remove item from sync queue
   */
  async removeFromSyncQueue(itemId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM sync_queue WHERE id = ?', [itemId]);
  }

  /**
   * Increment retry count for sync queue item
   */
  async incrementSyncQueueRetry(itemId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      'UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?',
      [itemId]
    );
  }

  /**
   * Clear sync queue
   */
  async clearSyncQueue(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execAsync('DELETE FROM sync_queue');
  }

  // ==================== UTILITIES ====================

  /**
   * Clear all data (useful for testing or logout)
   */
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execAsync('DELETE FROM medication_logs');
    await this.db.execAsync('DELETE FROM medication_reminders');
    await this.db.execAsync('DELETE FROM medications');
    await this.db.execAsync('DELETE FROM sync_queue');
    await this.db.execAsync('DELETE FROM dependent_profiles');
    await this.db.execAsync('DELETE FROM family_permissions');
    await this.db.execAsync('DELETE FROM caregivers');
    await this.db.execAsync('DELETE FROM caregiver_assignments');
    await this.db.execAsync('DELETE FROM caregiver_tasks');
    await this.db.execAsync('DELETE FROM escalation_events');
    await this.db.execAsync('DELETE FROM emergency_contacts');
    await this.db.execAsync('DELETE FROM sos_events');
    await this.db.execAsync('DELETE FROM organizations');
  }

  /**
   * Map database row to Medication object
   */
  private mapMedicationRow(row: any): Medication {
    return {
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      dosage: row.dosage,
      frequency: row.frequency,
      timing: row.timing,
      instructions: row.instructions,
      start_date: row.start_date,
      end_date: row.end_date,
      stock_count: row.stock_count,
      refill_threshold: row.refill_threshold,
      medicine_type: row.medicine_type,
      category: row.category,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to MedicationReminder object
   */
  private mapReminderRow(row: any): MedicationReminder {
    return {
      id: row.id,
      medication_id: row.medication_id,
      time: row.time,
      days_of_week: JSON.parse(row.days_of_week),
      enabled: row.enabled === 1,
      notification_id: row.notification_id,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Map database row to MedicationLog object
   */
  private mapLogRow(row: any): MedicationLog {
    return {
      id: row.id,
      medication_id: row.medication_id,
      reminder_id: row.reminder_id,
      status: row.status,
      scheduled_time: row.scheduled_time,
      taken_time: row.taken_time,
      notes: row.notes,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== DEPENDENT PROFILES ====================

  /**
   * Insert a dependent profile
   */
  async insertDependentProfile(profile: DependentProfile): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO dependent_profiles (
        id, primary_user_id, dependent_name, profile_type, date_of_birth,
        relationship, phone, avatar_url, medical_notes, special_needs,
        active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        profile.id,
        profile.primary_user_id,
        profile.dependent_name,
        profile.profile_type,
        profile.date_of_birth || null,
        profile.relationship,
        profile.phone || null,
        profile.avatar_url || null,
        profile.medical_notes || null,
        profile.special_needs ? JSON.stringify(profile.special_needs) : null,
        profile.active ? 1 : 0,
        profile.synced ? 1 : 0,
        profile.created_at,
        profile.updated_at,
      ]
    );
  }

  /**
   * Get dependent profiles for a user
   */
  async getDependentProfiles(userId: string): Promise<DependentProfile[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM dependent_profiles WHERE primary_user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => this.mapDependentProfileRow(row));
  }

  /**
   * Get a dependent profile by ID
   */
  async getDependentProfileById(profileId: string): Promise<DependentProfile | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM dependent_profiles WHERE id = ?',
      [profileId]
    );

    return result ? this.mapDependentProfileRow(result) : null;
  }

  /**
   * Update a dependent profile
   */
  async updateDependentProfile(profile: DependentProfile): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE dependent_profiles SET
        dependent_name = ?, profile_type = ?, date_of_birth = ?, relationship = ?,
        phone = ?, avatar_url = ?, medical_notes = ?, special_needs = ?,
        active = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        profile.dependent_name,
        profile.profile_type,
        profile.date_of_birth || null,
        profile.relationship,
        profile.phone || null,
        profile.avatar_url || null,
        profile.medical_notes || null,
        profile.special_needs ? JSON.stringify(profile.special_needs) : null,
        profile.active ? 1 : 0,
        profile.updated_at,
        profile.id,
      ]
    );
  }

  /**
   * Delete a dependent profile
   */
  async deleteDependentProfile(profileId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM dependent_profiles WHERE id = ?', [profileId]);
  }

  /**
   * Map database row to DependentProfile object
   */
  private mapDependentProfileRow(row: any): DependentProfile {
    return {
      id: row.id,
      primary_user_id: row.primary_user_id,
      dependent_name: row.dependent_name,
      profile_type: row.profile_type,
      date_of_birth: row.date_of_birth,
      relationship: row.relationship,
      phone: row.phone,
      avatar_url: row.avatar_url,
      medical_notes: row.medical_notes,
      special_needs: row.special_needs ? JSON.parse(row.special_needs) : [],
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== FAMILY PERMISSIONS ====================

  /**
   * Insert a family permission
   */
  async insertFamilyPermission(permission: FamilyPermission): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO family_permissions (
        id, dependent_id, granted_to_user_id, permission_level, granted_by_user_id,
        can_view_medications, can_set_reminders, can_log_adherence,
        can_edit_medications, can_view_health_data, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        permission.id,
        permission.dependent_id,
        permission.granted_to_user_id,
        permission.permission_level,
        permission.granted_by_user_id,
        permission.can_view_medications ? 1 : 0,
        permission.can_set_reminders ? 1 : 0,
        permission.can_log_adherence ? 1 : 0,
        permission.can_edit_medications ? 1 : 0,
        permission.can_view_health_data ? 1 : 0,
        permission.active ? 1 : 0,
        permission.synced ? 1 : 0,
        permission.created_at,
        permission.updated_at,
      ]
    );
  }

  /**
   * Get permissions for a dependent
   */
  async getPermissionsForDependent(dependentId: string): Promise<FamilyPermission[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM family_permissions WHERE dependent_id = ? AND active = 1',
      [dependentId]
    );

    return result.map((row) => this.mapFamilyPermissionRow(row));
  }

  /**
   * Get permissions granted to a user
   */
  async getPermissionsForUser(userId: string): Promise<FamilyPermission[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM family_permissions WHERE granted_to_user_id = ? AND active = 1',
      [userId]
    );

    return result.map((row) => this.mapFamilyPermissionRow(row));
  }

  /**
   * Update a family permission
   */
  async updateFamilyPermission(permission: FamilyPermission): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE family_permissions SET
        permission_level = ?, can_view_medications = ?, can_set_reminders = ?,
        can_log_adherence = ?, can_edit_medications = ?, can_view_health_data = ?,
        active = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        permission.permission_level,
        permission.can_view_medications ? 1 : 0,
        permission.can_set_reminders ? 1 : 0,
        permission.can_log_adherence ? 1 : 0,
        permission.can_edit_medications ? 1 : 0,
        permission.can_view_health_data ? 1 : 0,
        permission.active ? 1 : 0,
        permission.updated_at,
        permission.id,
      ]
    );
  }

  /**
   * Delete a family permission
   */
  async deleteFamilyPermission(permissionId: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM family_permissions WHERE id = ?', [permissionId]);
  }

  /**
   * Map database row to FamilyPermission object
   */
  private mapFamilyPermissionRow(row: any): FamilyPermission {
    return {
      id: row.id,
      dependent_id: row.dependent_id,
      granted_to_user_id: row.granted_to_user_id,
      permission_level: row.permission_level,
      granted_by_user_id: row.granted_by_user_id,
      can_view_medications: row.can_view_medications === 1,
      can_set_reminders: row.can_set_reminders === 1,
      can_log_adherence: row.can_log_adherence === 1,
      can_edit_medications: row.can_edit_medications === 1,
      can_view_health_data: row.can_view_health_data === 1,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== CAREGIVERS ====================

  /**
   * Insert a caregiver
   */
  async insertCaregiver(caregiver: Caregiver): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO caregivers (
        id, user_id, name, email, phone, avatar_url, organization_id,
        specialization, license_number, verified, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        caregiver.id,
        caregiver.user_id,
        caregiver.name,
        caregiver.email,
        caregiver.phone || null,
        caregiver.avatar_url || null,
        caregiver.organization_id || null,
        caregiver.specialization || null,
        caregiver.license_number || null,
        caregiver.verified ? 1 : 0,
        caregiver.active ? 1 : 0,
        caregiver.synced ? 1 : 0,
        caregiver.created_at,
        caregiver.updated_at,
      ]
    );
  }

  /**
   * Get all caregivers
   */
  async getCaregivers(): Promise<Caregiver[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM caregivers WHERE active = 1 ORDER BY created_at DESC'
    );

    return result.map((row) => this.mapCaregiverRow(row));
  }

  /**
   * Get a caregiver by ID
   */
  async getCaregiverById(caregiverId: string): Promise<Caregiver | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM caregivers WHERE id = ?',
      [caregiverId]
    );

    return result ? this.mapCaregiverRow(result) : null;
  }

  /**
   * Get a caregiver by user ID
   */
  async getCaregiverByUserId(userId: string): Promise<Caregiver | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM caregivers WHERE user_id = ?',
      [userId]
    );

    return result ? this.mapCaregiverRow(result) : null;
  }

  /**
   * Update a caregiver
   */
  async updateCaregiver(caregiver: Caregiver): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE caregivers SET
        name = ?, email = ?, phone = ?, avatar_url = ?, organization_id = ?,
        specialization = ?, license_number = ?, verified = ?, active = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        caregiver.name,
        caregiver.email,
        caregiver.phone || null,
        caregiver.avatar_url || null,
        caregiver.organization_id || null,
        caregiver.specialization || null,
        caregiver.license_number || null,
        caregiver.verified ? 1 : 0,
        caregiver.active ? 1 : 0,
        caregiver.updated_at,
        caregiver.id,
      ]
    );
  }

  /**
   * Map database row to Caregiver object
   */
  private mapCaregiverRow(row: any): Caregiver {
    return {
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      avatar_url: row.avatar_url,
      organization_id: row.organization_id,
      specialization: row.specialization,
      license_number: row.license_number,
      verified: row.verified === 1,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== CAREGIVER ASSIGNMENTS ====================

  /**
   * Insert a caregiver assignment
   */
  async insertCaregiverAssignment(assignment: CaregiverAssignment): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO caregiver_assignments (
        id, caregiver_id, dependent_id, assigned_by_user_id, start_date, end_date,
        shift_type, tasks, permission_level, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        assignment.id,
        assignment.caregiver_id,
        assignment.dependent_id,
        assignment.assigned_by_user_id,
        assignment.start_date,
        assignment.end_date || null,
        assignment.shift_type || null,
        JSON.stringify(assignment.tasks),
        assignment.permission_level,
        assignment.active ? 1 : 0,
        assignment.synced ? 1 : 0,
        assignment.created_at,
        assignment.updated_at,
      ]
    );
  }

  /**
   * Get assignments for a caregiver
   */
  async getAssignmentsForCaregiver(caregiverId: string): Promise<CaregiverAssignment[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM caregiver_assignments WHERE caregiver_id = ? AND active = 1',
      [caregiverId]
    );

    return result.map((row) => this.mapCaregiverAssignmentRow(row));
  }

  /**
   * Get assignments for a dependent
   */
  async getAssignmentsForDependent(dependentId: string): Promise<CaregiverAssignment[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM caregiver_assignments WHERE dependent_id = ? AND active = 1',
      [dependentId]
    );

    return result.map((row) => this.mapCaregiverAssignmentRow(row));
  }

  /**
   * Update a caregiver assignment
   */
  async updateCaregiverAssignment(assignment: CaregiverAssignment): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE caregiver_assignments SET
        end_date = ?, shift_type = ?, tasks = ?, permission_level = ?,
        active = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        assignment.end_date || null,
        assignment.shift_type || null,
        JSON.stringify(assignment.tasks),
        assignment.permission_level,
        assignment.active ? 1 : 0,
        assignment.updated_at,
        assignment.id,
      ]
    );
  }

  /**
   * Map database row to CaregiverAssignment object
   */
  private mapCaregiverAssignmentRow(row: any): CaregiverAssignment {
    return {
      id: row.id,
      caregiver_id: row.caregiver_id,
      dependent_id: row.dependent_id,
      assigned_by_user_id: row.assigned_by_user_id,
      start_date: row.start_date,
      end_date: row.end_date,
      shift_type: row.shift_type,
      tasks: JSON.parse(row.tasks),
      permission_level: row.permission_level,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== CAREGIVER TASKS ====================

  /**
   * Insert a caregiver task
   */
  async insertCaregiverTask(task: CaregiverTask): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO caregiver_tasks (
        id, caregiver_id, dependent_id, task_type, title, description,
        scheduled_time, completed_time, status, notes, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.caregiver_id,
        task.dependent_id,
        task.task_type,
        task.title,
        task.description || null,
        task.scheduled_time,
        task.completed_time || null,
        task.status,
        task.notes || null,
        task.synced ? 1 : 0,
        task.created_at,
        task.updated_at,
      ]
    );
  }

  /**
   * Get tasks for a caregiver
   */
  async getTasksForCaregiver(caregiverId: string): Promise<CaregiverTask[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM caregiver_tasks WHERE caregiver_id = ? ORDER BY scheduled_time ASC',
      [caregiverId]
    );

    return result.map((row) => this.mapCaregiverTaskRow(row));
  }

  /**
   * Get tasks for a dependent
   */
  async getTasksForDependent(dependentId: string): Promise<CaregiverTask[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM caregiver_tasks WHERE dependent_id = ? ORDER BY scheduled_time ASC',
      [dependentId]
    );

    return result.map((row) => this.mapCaregiverTaskRow(row));
  }

  /**
   * Update a caregiver task
   */
  async updateCaregiverTask(task: CaregiverTask): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE caregiver_tasks SET
        completed_time = ?, status = ?, notes = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        task.completed_time || null,
        task.status,
        task.notes || null,
        task.updated_at,
        task.id,
      ]
    );
  }

  /**
   * Map database row to CaregiverTask object
   */
  private mapCaregiverTaskRow(row: any): CaregiverTask {
    return {
      id: row.id,
      caregiver_id: row.caregiver_id,
      dependent_id: row.dependent_id,
      task_type: row.task_type,
      title: row.title,
      description: row.description,
      scheduled_time: row.scheduled_time,
      completed_time: row.completed_time,
      status: row.status,
      notes: row.notes,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== ESCALATION EVENTS ====================

  /**
   * Insert an escalation event
   */
  async insertEscalationEvent(event: EscalationEvent): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO escalation_events (
        id, medication_log_id, dependent_id, escalation_level, triggered_by,
        reason, notified_users, notified_at, acknowledged_at, acknowledged_by,
        resolved, resolved_at, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.id,
        event.medication_log_id || null,
        event.dependent_id,
        event.escalation_level,
        event.triggered_by,
        event.reason,
        JSON.stringify(event.notified_users),
        event.notified_at || null,
        event.acknowledged_at || null,
        event.acknowledged_by || null,
        event.resolved ? 1 : 0,
        event.resolved_at || null,
        event.synced ? 1 : 0,
        event.created_at,
        event.updated_at,
      ]
    );
  }

  /**
   * Get escalation events for a dependent
   */
  async getEscalationEventsForDependent(dependentId: string): Promise<EscalationEvent[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM escalation_events WHERE dependent_id = ? ORDER BY created_at DESC',
      [dependentId]
    );

    return result.map((row) => this.mapEscalationEventRow(row));
  }

  /**
   * Get active escalation events
   */
  async getActiveEscalationEvents(): Promise<EscalationEvent[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM escalation_events WHERE resolved = 0 ORDER BY created_at DESC'
    );

    return result.map((row) => this.mapEscalationEventRow(row));
  }

  /**
   * Update an escalation event
   */
  async updateEscalationEvent(event: EscalationEvent): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE escalation_events SET
        escalation_level = ?, notified_users = ?, notified_at = ?,
        acknowledged_at = ?, acknowledged_by = ?, resolved = ?, resolved_at = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        event.escalation_level,
        JSON.stringify(event.notified_users),
        event.notified_at || null,
        event.acknowledged_at || null,
        event.acknowledged_by || null,
        event.resolved ? 1 : 0,
        event.resolved_at || null,
        event.updated_at,
        event.id,
      ]
    );
  }

  /**
   * Map database row to EscalationEvent object
   */
  private mapEscalationEventRow(row: any): EscalationEvent {
    return {
      id: row.id,
      medication_log_id: row.medication_log_id,
      dependent_id: row.dependent_id,
      escalation_level: row.escalation_level,
      triggered_by: row.triggered_by,
      reason: row.reason,
      notified_users: JSON.parse(row.notified_users),
      notified_at: row.notified_at,
      acknowledged_at: row.acknowledged_at,
      acknowledged_by: row.acknowledged_by,
      resolved: row.resolved === 1,
      resolved_at: row.resolved_at,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== EMERGENCY CONTACTS ====================

  /**
   * Insert an emergency contact
   */
  async insertEmergencyContact(contact: EmergencyContact): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO emergency_contacts (
        id, user_id, dependent_id, name, relationship, phone, email,
        priority, is_primary, location_sharing_enabled, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        contact.id,
        contact.user_id,
        contact.dependent_id || null,
        contact.name,
        contact.relationship,
        contact.phone,
        contact.email || null,
        contact.priority,
        contact.is_primary ? 1 : 0,
        contact.location_sharing_enabled ? 1 : 0,
        contact.active ? 1 : 0,
        contact.synced ? 1 : 0,
        contact.created_at,
        contact.updated_at,
      ]
    );
  }

  /**
   * Get emergency contacts for a user
   */
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM emergency_contacts WHERE user_id = ? AND active = 1 ORDER BY priority ASC',
      [userId]
    );

    return result.map((row) => this.mapEmergencyContactRow(row));
  }

  /**
   * Get emergency contacts for a dependent
   */
  async getEmergencyContactsForDependent(dependentId: string): Promise<EmergencyContact[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM emergency_contacts WHERE dependent_id = ? AND active = 1 ORDER BY priority ASC',
      [dependentId]
    );

    return result.map((row) => this.mapEmergencyContactRow(row));
  }

  /**
   * Update an emergency contact
   */
  async updateEmergencyContact(contact: EmergencyContact): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE emergency_contacts SET
        name = ?, relationship = ?, phone = ?, email = ?, priority = ?,
        is_primary = ?, location_sharing_enabled = ?, active = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        contact.name,
        contact.relationship,
        contact.phone,
        contact.email || null,
        contact.priority,
        contact.is_primary ? 1 : 0,
        contact.location_sharing_enabled ? 1 : 0,
        contact.active ? 1 : 0,
        contact.updated_at,
        contact.id,
      ]
    );
  }

  /**
   * Map database row to EmergencyContact object
   */
  private mapEmergencyContactRow(row: any): EmergencyContact {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      name: row.name,
      relationship: row.relationship,
      phone: row.phone,
      email: row.email,
      priority: row.priority,
      is_primary: row.is_primary === 1,
      location_sharing_enabled: row.location_sharing_enabled === 1,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== SOS EVENTS ====================

  /**
   * Insert an SOS event
   */
  async insertSOSEvent(event: SOSEvent): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO sos_events (
        id, user_id, dependent_id, location, emergency_type, severity, status,
        contacts_notified, caregivers_notified, notes, resolved_at, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.id,
        event.user_id,
        event.dependent_id || null,
        event.location ? JSON.stringify(event.location) : null,
        event.emergency_type,
        event.severity,
        event.status,
        JSON.stringify(event.contacts_notified),
        JSON.stringify(event.caregivers_notified),
        event.notes || null,
        event.resolved_at || null,
        event.synced ? 1 : 0,
        event.created_at,
        event.updated_at,
      ]
    );
  }

  /**
   * Get SOS events for a user
   */
  async getSOSEventsForUser(userId: string): Promise<SOSEvent[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM sos_events WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => this.mapSOSEventRow(row));
  }

  /**
   * Get active SOS events
   */
  async getActiveSOSEvents(): Promise<SOSEvent[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      "SELECT * FROM sos_events WHERE status IN ('active', 'responding') ORDER BY created_at DESC"
    );

    return result.map((row) => this.mapSOSEventRow(row));
  }

  /**
   * Update an SOS event
   */
  async updateSOSEvent(event: SOSEvent): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE sos_events SET
        status = ?, contacts_notified = ?, caregivers_notified = ?, notes = ?,
        resolved_at = ?, synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        event.status,
        JSON.stringify(event.contacts_notified),
        JSON.stringify(event.caregivers_notified),
        event.notes || null,
        event.resolved_at || null,
        event.updated_at,
        event.id,
      ]
    );
  }

  /**
   * Map database row to SOSEvent object
   */
  private mapSOSEventRow(row: any): SOSEvent {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      location: row.location ? JSON.parse(row.location) : undefined,
      emergency_type: row.emergency_type,
      severity: row.severity,
      status: row.status,
      contacts_notified: JSON.parse(row.contacts_notified),
      caregivers_notified: JSON.parse(row.caregivers_notified),
      notes: row.notes,
      resolved_at: row.resolved_at,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== ORGANIZATIONS ====================

  /**
   * Insert an organization
   */
  async insertOrganization(organization: Organization): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO organizations (
        id, name, type, address, phone, email, admin_user_id, active, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        organization.id,
        organization.name,
        organization.type,
        organization.address || null,
        organization.phone || null,
        organization.email || null,
        organization.admin_user_id,
        organization.active ? 1 : 0,
        organization.synced ? 1 : 0,
        organization.created_at,
        organization.updated_at,
      ]
    );
  }

  /**
   * Get an organization by ID
   */
  async getOrganizationById(organizationId: string): Promise<Organization | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM organizations WHERE id = ?',
      [organizationId]
    );

    return result ? this.mapOrganizationRow(result) : null;
  }

  /**
   * Map database row to Organization object
   */
  private mapOrganizationRow(row: any): Organization {
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      address: row.address,
      phone: row.phone,
      email: row.email,
      admin_user_id: row.admin_user_id,
      active: row.active === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== PRESCRIPTION OCR ====================

  /**
   * Insert a prescription OCR record
   */
  async insertPrescriptionOCR(ocr: PrescriptionOCR): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO prescription_ocr (
        id, user_id, image_uri, extracted_text, detected_medicines, status, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ocr.id,
        ocr.user_id,
        ocr.image_uri,
        ocr.extracted_text || null,
        JSON.stringify(ocr.detected_medicines),
        ocr.status,
        ocr.synced ? 1 : 0,
        ocr.created_at,
        ocr.updated_at,
      ]
    );
  }

  /**
   * Get prescription OCR records for a user
   */
  async getPrescriptionOCRForUser(userId: string): Promise<PrescriptionOCR[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM prescription_ocr WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => this.mapPrescriptionOCRRow(row));
  }

  /**
   * Update prescription OCR status
   */
  async updatePrescriptionOCRStatus(id: string, status: string, extractedText: string, detectedMedicines: any[]): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE prescription_ocr SET status = ?, extracted_text = ?, detected_medicines = ?, synced = 0, updated_at = ? WHERE id = ?`,
      [status, extractedText, JSON.stringify(detectedMedicines), new Date().toISOString(), id]
    );
  }

  /**
   * Map database row to PrescriptionOCR object
   */
  private mapPrescriptionOCRRow(row: any): PrescriptionOCR {
    return {
      id: row.id,
      user_id: row.user_id,
      image_uri: row.image_uri,
      extracted_text: row.extracted_text,
      detected_medicines: JSON.parse(row.detected_medicines || '[]'),
      status: row.status,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== MEDICINE IMAGES ====================

  /**
   * Insert a medicine image
   */
  async insertMedicineImage(image: MedicineImage): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO medicine_images (
        id, medication_id, image_type, image_uri, uploaded_by, verified_by_caregiver, synced, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        image.id,
        image.medication_id,
        image.image_type,
        image.image_uri,
        image.uploaded_by,
        image.verified_by_caregiver || null,
        image.synced ? 1 : 0,
        image.created_at,
      ]
    );
  }

  /**
   * Get medicine images for a medication
   */
  async getMedicineImagesForMedication(medicationId: string): Promise<MedicineImage[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM medicine_images WHERE medication_id = ? ORDER BY created_at DESC',
      [medicationId]
    );

    return result.map((row) => this.mapMedicineImageRow(row));
  }

  /**
   * Map database row to MedicineImage object
   */
  private mapMedicineImageRow(row: any): MedicineImage {
    return {
      id: row.id,
      medication_id: row.medication_id,
      image_type: row.image_type,
      image_uri: row.image_uri,
      uploaded_by: row.uploaded_by,
      verified_by_caregiver: row.verified_by_caregiver,
      created_at: row.created_at,
      synced: row.synced === 1,
    };
  }

  // ==================== CHAT SESSIONS ====================

  /**
   * Insert a chat session
   */
  async insertChatSession(session: ChatSession): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO chat_sessions (
        id, user_id, messages, created_at, updated_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.user_id,
        JSON.stringify(session.messages),
        session.created_at,
        session.updated_at,
        session.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get chat sessions for a user
   */
  async getChatSessionsForUser(userId: string): Promise<ChatSession[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM chat_sessions WHERE user_id = ? ORDER BY updated_at DESC',
      [userId]
    );

    return result.map((row) => this.mapChatSessionRow(row));
  }

  /**
   * Update chat session messages
   */
  async updateChatSessionMessages(sessionId: string, messages: ChatMessage[]): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE chat_sessions SET messages = ?, synced = 0, updated_at = ? WHERE id = ?`,
      [JSON.stringify(messages), new Date().toISOString(), sessionId]
    );
  }

  /**
   * Map database row to ChatSession object
   */
  private mapChatSessionRow(row: any): ChatSession {
    return {
      id: row.id,
      user_id: row.user_id,
      messages: JSON.parse(row.messages || '[]'),
      created_at: row.created_at,
      updated_at: row.updated_at,
      synced: row.synced === 1,
    };
  }

  // ==================== VOICE SETTINGS ====================

  /**
   * Insert voice settings
   */
  async insertVoiceSettings(settings: VoiceSettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO voice_settings (
        id, user_id, language, voice_gender, speech_rate, pitch, enabled,
        voice_confirmations, text_to_speech_reminders, voice_navigation, synced, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        settings.id,
        settings.user_id,
        settings.language,
        settings.voice_gender,
        settings.speech_rate,
        settings.pitch,
        settings.enabled ? 1 : 0,
        settings.voice_confirmations ? 1 : 0,
        settings.text_to_speech_reminders ? 1 : 0,
        settings.voice_navigation ? 1 : 0,
        settings.synced ? 1 : 0,
        settings.created_at,
        settings.updated_at,
      ]
    );
  }

  /**
   * Get voice settings for a user
   */
  async getVoiceSettingsForUser(userId: string): Promise<VoiceSettings | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM voice_settings WHERE user_id = ?',
      [userId]
    );

    return result ? this.mapVoiceSettingsRow(result) : null;
  }

  /**
   * Update voice settings
   */
  async updateVoiceSettings(settings: VoiceSettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE voice_settings SET
        language = ?, voice_gender = ?, speech_rate = ?, pitch = ?, enabled = ?,
        voice_confirmations = ?, text_to_speech_reminders = ?, voice_navigation = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        settings.language,
        settings.voice_gender,
        settings.speech_rate,
        settings.pitch,
        settings.enabled ? 1 : 0,
        settings.voice_confirmations ? 1 : 0,
        settings.text_to_speech_reminders ? 1 : 0,
        settings.voice_navigation ? 1 : 0,
        settings.updated_at,
        settings.id,
      ]
    );
  }

  /**
   * Map database row to VoiceSettings object
   */
  private mapVoiceSettingsRow(row: any): VoiceSettings {
    return {
      id: row.id,
      user_id: row.user_id,
      language: row.language,
      voice_gender: row.voice_gender,
      speech_rate: row.speech_rate,
      pitch: row.pitch,
      enabled: row.enabled === 1,
      voice_confirmations: row.voice_confirmations === 1,
      text_to_speech_reminders: row.text_to_speech_reminders === 1,
      voice_navigation: row.voice_navigation === 1,
      synced: row.synced === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  // ==================== AI INSIGHTS ====================

  /**
   * Insert an AI insight
   */
  async insertAIInsight(insight: AIInsight): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO ai_insights (
        id, user_id, dependent_id, type, severity, title, message, actionable,
        action_suggestion, data, created_at, expires_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        insight.id,
        insight.user_id,
        insight.dependent_id || null,
        insight.type,
        insight.severity,
        insight.title,
        insight.message,
        insight.actionable ? 1 : 0,
        insight.action_suggestion || null,
        insight.data ? JSON.stringify(insight.data) : null,
        insight.created_at,
        insight.expires_at || null,
        insight.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get AI insights for a user
   */
  async getAIInsightsForUser(userId: string): Promise<AIInsight[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      `SELECT * FROM ai_insights WHERE user_id = ? 
       AND (expires_at IS NULL OR expires_at > datetime('now'))
       ORDER BY created_at DESC`,
      [userId]
    );

    return result.map((row) => this.mapAIInsightRow(row));
  }

  /**
   * Map database row to AIInsight object
   */
  private mapAIInsightRow(row: any): AIInsight {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      type: row.type,
      severity: row.severity,
      title: row.title,
      message: row.message,
      actionable: row.actionable === 1,
      action_suggestion: row.action_suggestion,
      data: row.data ? JSON.parse(row.data) : undefined,
      created_at: row.created_at,
      expires_at: row.expires_at,
      synced: row.synced === 1,
    };
  }

  // ==================== BEHAVIOR EVENTS ====================

  /**
   * Insert a behavior event
   */
  async insertBehaviorEvent(event: BehaviorEvent): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO behavior_events (
        id, user_id, dependent_id, interaction_type, medication_reminder_id, timestamp, details, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.id,
        event.user_id,
        event.dependent_id || null,
        event.interaction_type,
        event.medication_reminder_id || null,
        event.timestamp,
        event.details ? JSON.stringify(event.details) : null,
        event.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get behavior events for a user
   */
  async getBehaviorEventsForUser(userId: string, limit?: number): Promise<BehaviorEvent[]> {
    if (!this.db) throw new Error('Database not initialized');

    const query = limit
      ? 'SELECT * FROM behavior_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?'
      : 'SELECT * FROM behavior_events WHERE user_id = ? ORDER BY timestamp DESC';
    
    const params = limit ? [userId, limit] : [userId];
    const result = await this.db.getAllAsync<any>(query, params);

    return result.map((row) => this.mapBehaviorEventRow(row));
  }

  /**
   * Map database row to BehaviorEvent object
   */
  private mapBehaviorEventRow(row: any): BehaviorEvent {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      interaction_type: row.interaction_type,
      medication_reminder_id: row.medication_reminder_id,
      timestamp: row.timestamp,
      details: row.details ? JSON.parse(row.details) : undefined,
      synced: row.synced === 1,
    };
  }

  // ==================== ADHERENCE ANALYTICS ====================

  /**
   * Insert adherence analytics
   */
  async insertAdherenceAnalytics(analytics: AdherenceAnalytics): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO adherence_analytics (
        id, user_id, dependent_id, period_start, period_end, adherence_percentage,
        total_medications, taken_count, missed_count, delayed_count, average_delay_minutes,
        consistency_score, confidence_level, created_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        analytics.id,
        analytics.user_id,
        analytics.dependent_id || null,
        analytics.period_start,
        analytics.period_end,
        analytics.adherence_percentage,
        analytics.total_medications,
        analytics.taken_count,
        analytics.missed_count,
        analytics.delayed_count,
        analytics.average_delay_minutes,
        analytics.consistency_score,
        analytics.confidence_level,
        analytics.created_at,
        analytics.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get adherence analytics for a user
   */
  async getAdherenceAnalyticsForUser(userId: string): Promise<AdherenceAnalytics[]> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getAllAsync<any>(
      'SELECT * FROM adherence_analytics WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return result.map((row) => this.mapAdherenceAnalyticsRow(row));
  }

  /**
   * Map database row to AdherenceAnalytics object
   */
  private mapAdherenceAnalyticsRow(row: any): AdherenceAnalytics {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      period_start: row.period_start,
      period_end: row.period_end,
      adherence_percentage: row.adherence_percentage,
      total_medications: row.total_medications,
      taken_count: row.taken_count,
      missed_count: row.missed_count,
      delayed_count: row.delayed_count,
      average_delay_minutes: row.average_delay_minutes,
      consistency_score: row.consistency_score,
      confidence_level: row.confidence_level,
      created_at: row.created_at,
      synced: row.synced === 1,
    };
  }

  // ==================== HEALTH RISK INDICATORS ====================

  /**
   * Insert health risk indicator
   */
  async insertHealthRiskIndicator(indicator: HealthRiskIndicator): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO health_risk_indicators (
        id, user_id, dependent_id, risk_level, risk_factors, missed_medicine_trend,
        routine_consistency, delayed_confirmation_rate, adherence_decline_rate,
        overall_score, generated_at, expires_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        indicator.id,
        indicator.user_id,
        indicator.dependent_id || null,
        indicator.risk_level,
        JSON.stringify(indicator.risk_factors),
        indicator.missed_medicine_trend,
        indicator.routine_consistency,
        indicator.delayed_confirmation_rate,
        indicator.adherence_decline_rate,
        indicator.overall_score,
        indicator.generated_at,
        indicator.expires_at,
        indicator.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get health risk indicator for a user
   */
  async getHealthRiskIndicatorForUser(userId: string): Promise<HealthRiskIndicator | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      `SELECT * FROM health_risk_indicators 
       WHERE user_id = ? AND expires_at > datetime('now')
       ORDER BY generated_at DESC LIMIT 1`,
      [userId]
    );

    return result ? this.mapHealthRiskIndicatorRow(result) : null;
  }

  /**
   * Map database row to HealthRiskIndicator object
   */
  private mapHealthRiskIndicatorRow(row: any): HealthRiskIndicator {
    return {
      id: row.id,
      user_id: row.user_id,
      dependent_id: row.dependent_id,
      risk_level: row.risk_level,
      risk_factors: JSON.parse(row.risk_factors || '[]'),
      missed_medicine_trend: row.missed_medicine_trend,
      routine_consistency: row.routine_consistency,
      delayed_confirmation_rate: row.delayed_confirmation_rate,
      adherence_decline_rate: row.adherence_decline_rate,
      overall_score: row.overall_score,
      generated_at: row.generated_at,
      expires_at: row.expires_at,
      synced: row.synced === 1,
    };
  }

  // ==================== ACCESSIBILITY SETTINGS ====================

  /**
   * Insert accessibility settings
   */
  async insertAccessibilitySettings(settings: AccessibilitySettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO accessibility_settings (
        id, user_id, mode, large_buttons, high_contrast, simplified_navigation,
        voice_first, reduced_complexity, font_size_scale, animation_speed,
        created_at, updated_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        settings.id,
        settings.user_id,
        settings.mode,
        settings.large_buttons ? 1 : 0,
        settings.high_contrast ? 1 : 0,
        settings.simplified_navigation ? 1 : 0,
        settings.voice_first ? 1 : 0,
        settings.reduced_complexity ? 1 : 0,
        settings.font_size_scale,
        settings.animation_speed,
        settings.created_at,
        settings.updated_at,
        settings.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get accessibility settings for a user
   */
  async getAccessibilitySettingsForUser(userId: string): Promise<AccessibilitySettings | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM accessibility_settings WHERE user_id = ?',
      [userId]
    );

    return result ? this.mapAccessibilitySettingsRow(result) : null;
  }

  /**
   * Update accessibility settings
   */
  async updateAccessibilitySettings(settings: AccessibilitySettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE accessibility_settings SET
        mode = ?, large_buttons = ?, high_contrast = ?, simplified_navigation = ?,
        voice_first = ?, reduced_complexity = ?, font_size_scale = ?, animation_speed = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        settings.mode,
        settings.large_buttons ? 1 : 0,
        settings.high_contrast ? 1 : 0,
        settings.simplified_navigation ? 1 : 0,
        settings.voice_first ? 1 : 0,
        settings.reduced_complexity ? 1 : 0,
        settings.font_size_scale,
        settings.animation_speed,
        settings.updated_at,
        settings.id,
      ]
    );
  }

  /**
   * Map database row to AccessibilitySettings object
   */
  private mapAccessibilitySettingsRow(row: any): AccessibilitySettings {
    return {
      id: row.id,
      user_id: row.user_id,
      mode: row.mode,
      large_buttons: row.large_buttons === 1,
      high_contrast: row.high_contrast === 1,
      simplified_navigation: row.simplified_navigation === 1,
      voice_first: row.voice_first === 1,
      reduced_complexity: row.reduced_complexity === 1,
      font_size_scale: row.font_size_scale,
      animation_speed: row.animation_speed,
      created_at: row.created_at,
      updated_at: row.updated_at,
      synced: row.synced === 1,
    };
  }

  // ==================== LANGUAGE SETTINGS ====================

  /**
   * Insert language settings
   */
  async insertLanguageSettings(settings: LanguageSettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT INTO language_settings (
        id, user_id, primary_language, secondary_language, auto_translate,
        created_at, updated_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        settings.id,
        settings.user_id,
        settings.primary_language,
        settings.secondary_language || null,
        settings.auto_translate ? 1 : 0,
        settings.created_at,
        settings.updated_at,
        settings.synced ? 1 : 0,
      ]
    );
  }

  /**
   * Get language settings for a user
   */
  async getLanguageSettingsForUser(userId: string): Promise<LanguageSettings | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<any>(
      'SELECT * FROM language_settings WHERE user_id = ?',
      [userId]
    );

    return result ? this.mapLanguageSettingsRow(result) : null;
  }

  /**
   * Update language settings
   */
  async updateLanguageSettings(settings: LanguageSettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `UPDATE language_settings SET
        primary_language = ?, secondary_language = ?, auto_translate = ?,
        synced = 0, updated_at = ?
      WHERE id = ?`,
      [
        settings.primary_language,
        settings.secondary_language || null,
        settings.auto_translate ? 1 : 0,
        settings.updated_at,
        settings.id,
      ]
    );
  }

  /**
   * Map database row to LanguageSettings object
   */
  private mapLanguageSettingsRow(row: any): LanguageSettings {
    return {
      id: row.id,
      user_id: row.user_id,
      primary_language: row.primary_language,
      secondary_language: row.secondary_language,
      auto_translate: row.auto_translate === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
      synced: row.synced === 1,
    };
  }
}

// Export singleton instance
export const sqliteService = new SQLiteService();
