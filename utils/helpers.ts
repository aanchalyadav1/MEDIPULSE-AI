/**
 * Utility helper functions for MediPulse AI
 */

import dayjs from 'dayjs';

/**
 * Format date to readable string
 */
export const formatDate = (date: string | Date, format: string = 'MMM DD, YYYY'): string => {
  return dayjs(date).format(format);
};

/**
 * Format time to readable string
 */
export const formatTime = (time: string, format: string = 'hh:mm A'): string => {
  return dayjs(time, 'HH:mm').format(format);
};

/**
 * Calculate age from date of birth
 */
export const calculateAge = (dateOfBirth: string): number => {
  return dayjs().diff(dayjs(dateOfBirth), 'year');
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const isStrongPassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }
  return phone;
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

/**
 * Capitalize first letter
 */
export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2);
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Throttle function
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Sleep/delay function
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Format medication frequency for display
 */
export const formatFrequency = (frequency: string): string => {
  return frequency.toLowerCase().replace('_', ' ');
};

/**
 * Get next reminder time
 */
export const getNextReminderTime = (time: string, daysOfWeek: number[]): Date | null => {
  const now = dayjs();
  const [hours, minutes] = time.split(':').map(Number);
  
  for (let i = 0; i < 7; i++) {
    const checkDate = now.add(i, 'day');
    const dayOfWeek = checkDate.day();
    
    if (daysOfWeek.includes(dayOfWeek)) {
      const reminderTime = checkDate.hour(hours).minute(minutes).second(0);
      if (reminderTime.isAfter(now)) {
        return reminderTime.toDate();
      }
    }
  }
  
  return null;
};

/**
 * Check if medication is due today
 */
export const isMedicationDueToday = (
  time: string,
  daysOfWeek: number[]
): boolean => {
  const today = dayjs().day();
  return daysOfWeek.includes(today);
};

/**
 * Calculate days until medication refill
 */
export const daysUntilRefill = (startDate: string, durationDays: number): number => {
  const start = dayjs(startDate);
  const endDate = start.add(durationDays, 'day');
  const today = dayjs();
  return endDate.diff(today, 'day');
};

/**
 * Format duration in human-readable format
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
};
