import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { ReminderSettings } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Could not request notification permissions:', e);
      return false;
    }
  },

  async scheduleWorkoutReminders(settings: ReminderSettings): Promise<boolean> {
    try {
      // First cancel existing scheduled workout notifications
      await Notifications.cancelAllScheduledNotificationsAsync();

      if (!settings.enabled) {
        return true;
      }

      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return false;
      }

      // Day mapping: 1 = Sunday, 2 = Monday, ..., 7 = Saturday
      const dayMap: Record<string, number> = {
        Sunday: 1,
        Monday: 2,
        Tuesday: 3,
        Wednesday: 4,
        Thursday: 5,
        Friday: 6,
        Saturday: 7,
      };

      for (const day of settings.days) {
        const weekday = dayMap[day];
        if (weekday) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Time to Hit the Gym! 🏋️‍♂️",
              body: `Your ${day} workout is waiting for you. Let's make today count!`,
              sound: true,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday,
              hour: settings.timeHour,
              minute: settings.timeMinute,
            },
          });
        }
      }

      return true;
    } catch (e) {
      console.error('Error scheduling workout reminders:', e);
      return false;
    }
  },

  async sendImmediateNotification(title: string, body: string): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
        },
        trigger: null, // immediate
      });
    } catch (e) {
      console.warn('Could not send immediate notification:', e);
    }
  },
};
