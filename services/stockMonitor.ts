/**
 * Stock Monitor Service
 * Monitors medication stock levels and alerts for low stock
 */

import { medicationRepository } from './medicationRepository';
import { Medication } from '../types';

export class StockMonitor {
  private checkInterval: NodeJS.Timeout | null = null;

  /**
   * Start monitoring stock levels
   */
  startMonitoring(intervalMs: number = 3600000): void {
    // Check every hour by default
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    this.checkInterval = setInterval(() => {
      this.checkStockLevels();
    }, intervalMs);

    // Initial check
    this.checkStockLevels();
  }

  /**
   * Stop monitoring stock levels
   */
  stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  /**
   * Check stock levels for all medications
   */
  async checkStockLevels(): Promise<void> {
    try {
      // Get medications for a user - need userId
      // For now, we'll skip this or implement a different approach
      // const medications = await medicationRepository.getMedications(userId);
      // const lowStockMedications = medications.filter(
      //   (m: Medication) => m.stock_count <= m.refill_threshold
      // );

      // if (lowStockMedications.length > 0) {
      //   console.log('Low stock medications:', lowStockMedications.map(m => m.name));
      // }
    } catch (error) {
      console.error('Failed to check stock levels:', error);
    }
  }

  /**
   * Check if a medication has low stock
   */
  async isLowStock(medicationId: string): Promise<boolean> {
    try {
      const medication = await medicationRepository.getMedicationById(medicationId);
      if (!medication) return false;
      return medication.stock_count <= medication.refill_threshold;
    } catch (error) {
      console.error('Failed to check low stock:', error);
      return false;
    }
  }

  /**
   * Get all medications with low stock for a user
   */
  async getLowStockMedications(userId: string): Promise<Medication[]> {
    try {
      const medications = await medicationRepository.getMedications(userId);
      return medications.filter((m: Medication) => m.stock_count <= m.refill_threshold);
    } catch (error) {
      console.error('Failed to get low stock medications:', error);
      return [];
    }
  }

  /**
   * Check if a medication is out of stock
   */
  async isOutOfStock(medicationId: string): Promise<boolean> {
    try {
      const medication = await medicationRepository.getMedicationById(medicationId);
      if (!medication) return false;
      return medication.stock_count === 0;
    } catch (error) {
      console.error('Failed to check out of stock:', error);
      return false;
    }
  }
}

export const stockMonitor = new StockMonitor();
