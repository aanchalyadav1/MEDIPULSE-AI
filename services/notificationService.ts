/**
 * Notification Service - Handles local notifications for medication reminders
 * Uses Expo Notifications for scheduling and managing reminders
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { MedicationReminder, Medication } from '../types';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  private scheduledNotifications = new Map<string, string>();

  /**
   * Initialize notification service
   */
  async initialize(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('medication-reminders', {
        name: 'Medication Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1E3A8A',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get notification permissions');
    }
  }

  /**
   * Schedule a medication reminder
   */
  async scheduleReminder(
    reminder: MedicationReminder,
    medication: Medication
  ): Promise<string> {
    const [hours, minutes] = reminder.time.split(':').map(Number);
    
    // Calculate next trigger time based on days of week
    const now = new Date();
    const triggerDate = new Date();
    triggerDate.setHours(hours, minutes, 0, 0);

    // If time has passed today, move to next valid day
    if (triggerDate <= now) {
      triggerDate.setDate(triggerDate.getDate() + 1);
    }

    // Find next valid day of week
    const currentDay = triggerDate.getDay();
    const daysUntilNext = this.getDaysUntilNextValidDay(currentDay, reminder.days_of_week);
    triggerDate.setDate(triggerDate.getDate() + daysUntilNext);

    const trigger = new Date(triggerDate);
    trigger.setSeconds(0);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to take ${medication.name}`,
        body: `${medication.dosage} - ${medication.instructions || 'Take as prescribed'}`,
        data: {
          medicationId: medication.id,
          reminderId: reminder.id,
          type: 'medication_reminder',
        },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trigger,
      },
    });

    this.scheduledNotifications.set(reminder.id, notificationId);
    
    // Update notification ID in database
    // await sqliteService.updateReminderNotificationId(reminder.id, notificationId);
    
    return notificationId;
  }

  /**
   * Cancel a reminder
   */
  async cancelReminder(reminderId: string): Promise<void> {
    const notificationId = this.scheduledNotifications.get(reminderId);
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      this.scheduledNotifications.delete(reminderId);
    }
  }

  /**
   * Cancel all reminders for a medication
   */
  async cancelMedicationReminders(medicationId: string): Promise<void> {
    for (const [reminderId, notificationId] of this.scheduledNotifications.entries()) {
      if (reminderId.startsWith(medicationId)) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
        this.scheduledNotifications.delete(reminderId);
      }
    }
  }

  /**
   * Cancel all notifications
   */
  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
    this.scheduledNotifications.clear();
  }

  /**
   * Get days until next valid day
   */
  private getDaysUntilNextValidDay(currentDay: number, validDays: number[]): number {
    for (let i = 1; i <= 7; i++) {
      const nextDay = (currentDay + i) % 7;
      if (validDays.includes(nextDay)) {
        return i;
      }
    }
    return 1; // Default to tomorrow if no valid days
  }

  /**
   * Schedule snooze reminder
   */
  async scheduleSnooze(medicationName: string, minutes: number = 15): Promise<string> {
    const triggerDate = new Date();
    triggerDate.setMinutes(triggerDate.getMinutes() + minutes);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Snooze: ${medicationName}`,
        body: `Time to take your medication now`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });

    return notificationId;
  }
}

export const notificationService = new NotificationService();
