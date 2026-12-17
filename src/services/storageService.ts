import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyWorkout, DayProgress, ReminderSettings, ThemeMode, UserProfile, WaterLog, WeightEntry } from '../types';

const STORAGE_KEYS = {
  PROFILE: '@gymcom_user_profile',
  WORKOUT_SCHEDULE: '@gymcom_workout_schedule',
  COMPLETION_HISTORY: '@gymcom_completion_history',
  WEIGHT_HISTORY: '@gymcom_weight_history',
  WATER_LOGS: '@gymcom_water_logs',
  REMINDERS: '@gymcom_reminders',
  THEME: '@gymcom_theme',
};

export const storageService = {
  // Profile
  async getProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading profile from storage:', e);
      return null;
    }
  },

  async saveProfile(profile: UserProfile): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
      return true;
    } catch (e) {
      console.error('Error saving profile:', e);
      return false;
    }
  },

  // Workout schedule (editable)
  async getWorkouts(): Promise<DailyWorkout[] | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUT_SCHEDULE);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading workouts from storage:', e);
      return null;
    }
  },

  async saveWorkouts(workouts: DailyWorkout[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.WORKOUT_SCHEDULE, JSON.stringify(workouts));
      return true;
    } catch (e) {
      console.error('Error saving workouts:', e);
      return false;
    }
  },

  // Daily Progress and completion history
  async getCompletionHistory(): Promise<Record<string, DayProgress>> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.COMPLETION_HISTORY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error('Error reading completion history:', e);
      return {};
    }
  },

  async saveDayProgress(date: string, progress: DayProgress): Promise<boolean> {
    try {
      const history = await this.getCompletionHistory();
      history[date] = progress;
      await AsyncStorage.setItem(STORAGE_KEYS.COMPLETION_HISTORY, JSON.stringify(history));
      return true;
    } catch (e) {
      console.error('Error saving day progress:', e);
      return false;
    }
  },

  // Weight History
  async getWeightHistory(): Promise<WeightEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WEIGHT_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading weight history:', e);
      return [];
    }
  },

  async addWeightEntry(entry: WeightEntry): Promise<WeightEntry[]> {
    try {
      const history = await this.getWeightHistory();
      // Replace if same date or add new
      const filtered = history.filter((item) => item.date !== entry.date);
      const updated = [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date));
      await AsyncStorage.setItem(STORAGE_KEYS.WEIGHT_HISTORY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Error adding weight entry:', e);
      return [];
    }
  },

  // Water logs
  async getWaterLogs(): Promise<Record<string, number>> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WATER_LOGS);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error('Error reading water logs:', e);
      return {};
    }
  },

  async saveWaterIntake(date: string, amountMl: number): Promise<boolean> {
    try {
      const logs = await this.getWaterLogs();
      logs[date] = amountMl;
      await AsyncStorage.setItem(STORAGE_KEYS.WATER_LOGS, JSON.stringify(logs));
      return true;
    } catch (e) {
      console.error('Error saving water log:', e);
      return false;
    }
  },

  // Reminder settings
  async getReminderSettings(): Promise<ReminderSettings | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.REMINDERS);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading reminders:', e);
      return null;
    }
  },

  async saveReminderSettings(settings: ReminderSettings): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(settings));
      return true;
    } catch (e) {
      console.error('Error saving reminders:', e);
      return false;
    }
  },

  // Theme
  async getTheme(): Promise<ThemeMode> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      return (data as ThemeMode) || 'dark';
    } catch {
      return 'dark';
    }
  },

  async saveTheme(theme: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (e) {
      console.error('Error saving theme:', e);
    }
  },

  // Clear data (for reset feature)
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (e) {
      console.error('Error clearing data:', e);
    }
  },
};
