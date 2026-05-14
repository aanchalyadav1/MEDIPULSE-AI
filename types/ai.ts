/**
 * AI, OCR, Voice, and Smart Assistance Types
 */

// ==================== OCR TYPES ====================

export type OCRStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface PrescriptionOCR {
  id: string;
  user_id: string;
  image_uri: string;
  extracted_text: string;
  detected_medicines: DetectedMedicine[];
  status: OCRStatus;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface DetectedMedicine {
  name: string;
  dosage: string;
  frequency: string;
  timing: string;
  instructions?: string;
  confidence: number;
}

export interface MedicineImage {
  id: string;
  medication_id: string;
  image_type: 'strip' | 'bottle' | 'pill';
  image_uri: string;
  uploaded_by: string;
  verified_by_caregiver?: string;
  created_at: string;
  synced: boolean;
}

// ==================== AI CHATBOT TYPES ====================

export type ChatMessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  timestamp: string;
  context?: ChatContext;
}

export interface ChatContext {
  medication_id?: string;
  dependent_id?: string;
  topic?: 'reminder' | 'motivation' | 'precaution' | 'wellness' | 'general';
}

export interface ChatSession {
  id: string;
  user_id: string;
  messages: ChatMessage[];
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export type ChatbotPersona = 'friendly' | 'professional' | 'motivational' | 'caring';

// ==================== VOICE TYPES ====================

export type Language = 'english' | 'hindi' | 'spanish' | 'french' | 'german';

export type VoiceGender = 'male' | 'female';

export interface VoiceSettings {
  id: string;
  user_id: string;
  language: Language;
  voice_gender: VoiceGender;
  speech_rate: number;
  pitch: number;
  enabled: boolean;
  voice_confirmations: boolean;
  text_to_speech_reminders: boolean;
  voice_navigation: boolean;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface VoiceReminder {
  id: string;
  medication_reminder_id: string;
  text: string;
  language: Language;
  played_at?: string;
  acknowledged: boolean;
}

// ==================== PRECAUTION TYPES ====================

export type PrecautionSeverity = 'low' | 'medium' | 'high' | 'critical';

export type PrecautionType = 
  | 'food_restriction'
  | 'timing_warning'
  | 'allergy_conflict'
  | 'drug_interaction'
  | 'side_effect_warning'
  | 'pregnancy_warning'
  | 'age_restriction';

export interface Precaution {
  id: string;
  medication_id: string;
  type: PrecautionType;
  severity: PrecautionSeverity;
  message: string;
  description: string;
  actionable: boolean;
  created_at: string;
  synced: boolean;
}

export interface PrecautionAlert {
  id: string;
  user_id: string;
  precaution_id: string;
  acknowledged: boolean;
  acknowledged_at?: string;
  created_at: string;
}

// ==================== AI INSIGHTS TYPES ====================

export type InsightType = 
  | 'adherence_pattern'
  | 'behavioral_indicator'
  | 'risk_warning'
  | 'improvement_recognition'
  | 'motivational'
  | 'precaution_summary';

export type InsightSeverity = 'info' | 'warning' | 'critical';

export interface AIInsight {
  id: string;
  user_id: string;
  dependent_id?: string;
  type: InsightType;
  severity: InsightSeverity;
  title: string;
  message: string;
  actionable: boolean;
  action_suggestion?: string;
  data?: Record<string, any>;
  created_at: string;
  expires_at?: string;
  synced: boolean;
}

// ==================== BEHAVIORAL TRACKING TYPES ====================

export type InteractionType = 
  | 'rapid_confirmation'
  | 'delayed_confirmation'
  | 'missed_reminder'
  | 'suspicious_pattern'
  | 'normal_interaction';

export interface BehaviorEvent {
  id: string;
  user_id: string;
  dependent_id?: string;
  interaction_type: InteractionType;
  medication_reminder_id?: string;
  timestamp: string;
  details: Record<string, any>;
  synced: boolean;
}

export interface BehaviorPattern {
  pattern_type: InteractionType;
  frequency: number;
  time_of_day: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  confidence: number;
}

// ==================== AI DASHBOARD WIDGET TYPES ====================

export interface DashboardWidget {
  id: string;
  widget_type: 'adherence_insight' | 'precaution_warning' | 'behavioral_indicator' | 'motivational_summary';
  title: string;
  data: any;
  priority: number;
  visible: boolean;
}

// ==================== AI SERVICE CONFIGURATION ====================

export interface OpenAIConfig {
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

export interface OCRConfig {
  tesseractLanguage: string;
  preprocessing: boolean;
  confidenceThreshold: number;
}

export interface VoiceConfig {
  defaultLanguage: Language;
  defaultVoiceGender: VoiceGender;
  defaultSpeechRate: number;
}
