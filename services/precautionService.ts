/**
 * Smart Precaution Engine Service
 * Detects and manages medication precautions
 */

import { Precaution, PrecautionType, PrecautionSeverity } from '../types';
import { aiInsightsRepository } from './aiInsightsRepository';

export class PrecautionService {
  // Common food-drug interactions
  private foodInteractions: Record<string, string[]> = {
    'antibiotics': ['dairy', 'alcohol'],
    'blood thinners': ['vitamin k rich foods', 'alcohol'],
    'statins': ['grapefruit'],
    'thyroid medication': ['soy', 'high fiber', 'calcium supplements'],
    'iron supplements': ['dairy', 'coffee', 'tea'],
  };

  // Common timing warnings
  private timingWarnings: Record<string, string> = {
    'empty stomach': 'Take on an empty stomach, at least 1 hour before or 2 hours after meals.',
    'with food': 'Take with food to reduce stomach upset.',
    'before meals': 'Take 30 minutes before eating.',
    'after meals': 'Take immediately after eating.',
    'bedtime': 'Take before going to bed.',
  };

  /**
   * Analyze medication for precautions
   */
  async analyzeMedicationPrecautions(
    userId: string,
    medicationId: string,
    medicationName: string,
    instructions?: string
  ): Promise<Precaution[]> {
    const precautions: Precaution[] = [];

    // Analyze instructions for timing warnings
    if (instructions) {
      const timingPrecautions = this.analyzeTimingInstructions(instructions);
      precautions.push(...timingPrecautions);
    }

    // Check for food interactions based on medication name
    const foodPrecautions = this.checkFoodInteractions(medicationName);
    precautions.push(...foodPrecautions);

    // Check for common allergy conflicts
    const allergyPrecautions = this.checkAllergyConflicts(medicationName);
    precautions.push(...allergyPrecautions);

    // Store precautions in database
    for (const precaution of precautions) {
      await this.storePrecaution(userId, medicationId, precaution);
    }

    return precautions;
  }

  /**
   * Analyze timing instructions
   */
  private analyzeTimingInstructions(instructions: string): Precaution[] {
    const precautions: Precaution[] = [];
    const lowerInstructions = instructions.toLowerCase();

    for (const [key, message] of Object.entries(this.timingWarnings)) {
      if (lowerInstructions.includes(key)) {
        precautions.push({
          id: this.generateId(),
          medication_id: '', // Will be set by caller
          type: 'timing_warning' as PrecautionType,
          severity: 'medium' as PrecautionSeverity,
          message: key.replace('_', ' ').toUpperCase(),
          description: message,
          actionable: true,
          created_at: new Date().toISOString(),
          synced: false,
        });
      }
    }

    return precautions;
  }

  /**
   * Check for food interactions
   */
  private checkFoodInteractions(medicationName: string): Precaution[] {
    const precautions: Precaution[] = [];
    const lowerName = medicationName.toLowerCase();

    for (const [category, foods] of Object.entries(this.foodInteractions)) {
      if (lowerName.includes(category) || this.isMedicationInCategory(medicationName, category)) {
        precautions.push({
          id: this.generateId(),
          medication_id: '',
          type: 'food_restriction' as PrecautionType,
          severity: 'medium' as PrecautionSeverity,
          message: 'FOOD INTERACTION',
          description: `Avoid: ${foods.join(', ')}`,
          actionable: true,
          created_at: new Date().toISOString(),
          synced: false,
        });
      }
    }

    return precautions;
  }

  /**
   * Check for allergy conflicts
   */
  private checkAllergyConflicts(medicationName: string): Precaution[] {
    const precautions: Precaution[] = [];
    const lowerName = medicationName.toLowerCase();

    // Common allergens in medications
    const allergens = ['penicillin', 'sulfa', 'aspirin', 'latex'];

    for (const allergen of allergens) {
      if (lowerName.includes(allergen)) {
        precautions.push({
          id: this.generateId(),
          medication_id: '',
          type: 'allergy_conflict' as PrecautionType,
          severity: 'high' as PrecautionSeverity,
          message: 'ALLERGY WARNING',
          description: `Contains ${allergen}. Check for allergies.`,
          actionable: true,
          created_at: new Date().toISOString(),
          synced: false,
        });
      }
    }

    return precautions;
  }

  /**
   * Check if medication belongs to a category
   */
  private isMedicationInCategory(medicationName: string, category: string): boolean {
    // This would typically use a more sophisticated drug database
    // For now, using simple keyword matching
    const categoryKeywords: Record<string, string[]> = {
      antibiotics: ['cillin', 'mycin', 'floxacin', 'azole'],
      'blood thinners': ['warfarin', 'coumadin', 'heparin'],
      statins: ['statin', 'atorvastatin', 'simvastatin'],
      'thyroid medication': ['thyroxine', 'levothyroxine', 'synthroid'],
      'iron supplements': ['ferrous', 'iron', 'sulfate'],
    };

    const keywords = categoryKeywords[category] || [];
    const lowerName = medicationName.toLowerCase();

    return keywords.some(keyword => lowerName.includes(keyword));
  }

  /**
   * Store precaution
   */
  private async storePrecaution(
    userId: string,
    medicationId: string,
    precaution: Precaution
  ): Promise<void> {
    precaution.medication_id = medicationId;
    // TODO: Store in database when precaution repository is implemented
    console.log('Storing precaution:', precaution);
  }

  /**
   * Get precautions for a medication
   */
  async getPrecautionsForMedication(medicationId: string): Promise<Precaution[]> {
    // TODO: Implement retrieval from database
    return [];
  }

  /**
   * Create precaution alert for user
   */
  async createPrecautionAlert(userId: string, precautionId: string): Promise<void> {
    // TODO: Implement alert creation
    console.log(`Creating precaution alert for user ${userId}, precaution ${precautionId}`);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const precautionService = new PrecautionService();
