import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  DailyWorkout,
  DayOfWeek,
  DayProgress,
  Exercise,
  ReminderSettings,
  UserProfile,
  WeightEntry,
} from '../types';
import { DEFAULT_WORKOUT_SCHEDULE } from '../data/workoutData';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { formatDateString, getDayOfWeek, getWeekDates } from '../utils/dateUtils';

interface WorkoutContextType {
  workouts: DailyWorkout[];
  todayWorkout: DailyWorkout;
  currentDate: string;
  completionHistory: Record<string, DayProgress>;
  todayProgress: DayProgress;
  getDayProgress: (date: string, dayOfWeek?: DayOfWeek) => DayProgress;
  toggleExerciseCompleted: (date: string, exerciseId: string) => Promise<boolean>;
  resetDayWorkout: (date: string) => Promise<void>;
  updateExercise: (workoutId: string, exercise: Exercise) => Promise<void>;
  addExercise: (workoutId: string, exercise: Exercise) => Promise<void>;
  deleteExercise: (workoutId: string, exerciseId: string) => Promise<void>;
  // Profile
  profile: UserProfile;
  updateProfile: (profile: UserProfile) => Promise<void>;
  // Weight & Water
  weightHistory: WeightEntry[];
  addWeightEntry: (weight: number, date?: string) => Promise<void>;
  waterIntakeMl: number;
  addWaterIntake: (amountMl: number) => Promise<void>;
  resetWaterIntake: () => Promise<void>;
  // Reminders
  reminderSettings: ReminderSettings;
  updateReminderSettings: (settings: ReminderSettings) => Promise<void>;
  // Stats
  streak: number;
  totalCompletedWorkouts: number;
  totalCompletedExercises: number;
  weeklyCompletedWorkouts: number;
  weeklyCompletionPercentage: number;
  // Helpers
  isLoading: boolean;
  refreshData: () => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Hunter',
  age: 26,
  height: 178,
  weight: 76.5,
  targetWeight: 72.0,
  fitnessGoal: 'Build Muscle',
  experienceLevel: 'Intermediate',
  dailyWaterGoalMl: 2500,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
};

const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: true,
  timeHour: 7,
  timeMinute: 30,
  days: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

const WorkoutContext = createContext<WorkoutContextType | null>(null);

export const WorkoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workouts, setWorkouts] = useState<DailyWorkout[]>(DEFAULT_WORKOUT_SCHEDULE);
  const [completionHistory, setCompletionHistory] = useState<Record<string, DayProgress>>({});
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [waterLogs, setWaterLogs] = useState<Record<string, number>>({});
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDERS);
  const [isLoading, setIsLoading] = useState(true);

  const currentDate = useMemo(() => formatDateString(new Date()), []);
  const currentDayOfWeek = useMemo(() => getDayOfWeek(new Date()), []);

  // Load all initial data from local storage
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        savedWorkouts,
        savedHistory,
        savedProfile,
        savedWeights,
        savedWater,
        savedReminders,
      ] = await Promise.all([
        storageService.getWorkouts(),
        storageService.getCompletionHistory(),
        storageService.getProfile(),
        storageService.getWeightHistory(),
        storageService.getWaterLogs(),
        storageService.getReminderSettings(),
      ]);

      const isOldSchedule = savedWorkouts && savedWorkouts.some((w) => w.id === 'tuesday-back-biceps');
      if (savedWorkouts && savedWorkouts.length > 0 && !isOldSchedule) {
        setWorkouts(savedWorkouts);
      } else {
        // Save default workouts with new Tuesday & Sunday rest routine
        setWorkouts(DEFAULT_WORKOUT_SCHEDULE);
        await storageService.saveWorkouts(DEFAULT_WORKOUT_SCHEDULE);
      }

      if (savedHistory) setCompletionHistory(savedHistory);

      if (savedProfile) {
        setProfile(savedProfile);
      } else {
        await storageService.saveProfile(DEFAULT_PROFILE);
      }

      if (savedWeights && savedWeights.length > 0) {
        setWeightHistory(savedWeights);
      } else {
        // Initial sample weight data
        const initialWeights: WeightEntry[] = [
          { id: 'w1', date: '2026-11-01', weight: 78.5 },
          { id: 'w2', date: '2026-11-08', weight: 77.8 },
          { id: 'w3', date: '2026-11-15', weight: 77.2 },
          { id: 'w4', date: '2026-11-22', weight: 76.5 },
        ];
        for (const w of initialWeights) {
          await storageService.addWeightEntry(w);
        }
        setWeightHistory(initialWeights);
      }

      if (savedWater) setWaterLogs(savedWater);

      if (savedReminders) {
        setReminderSettings(savedReminders);
      } else {
        await storageService.saveReminderSettings(DEFAULT_REMINDERS);
      }
    } catch (e) {
      console.error('Failed to load initial data:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Today's workout
  const todayWorkout = useMemo(() => {
    const found = workouts.find((w) => w.day === currentDayOfWeek);
    return found || workouts[0];
  }, [workouts, currentDayOfWeek]);

  // Get or initialize DayProgress
  const getDayProgress = useCallback(
    (date: string, dayOfWeekParam?: DayOfWeek): DayProgress => {
      if (completionHistory[date]) {
        return completionHistory[date];
      }

      // Determine workout for that date
      const dateObj = new Date(date + 'T12:00:00');
      const day = dayOfWeekParam || getDayOfWeek(dateObj);
      const workout = workouts.find((w) => w.day === day) || workouts[0];

      return {
        date,
        dayOfWeek: day,
        workoutId: workout.id,
        workoutTitle: workout.title,
        totalExercises: workout.exercises.length,
        completedExercises: 0,
        completedExerciseIds: [],
        isCompleted: false,
      };
    },
    [completionHistory, workouts]
  );

  const todayProgress = useMemo(() => {
    return getDayProgress(currentDate, currentDayOfWeek);
  }, [getDayProgress, currentDate, currentDayOfWeek]);

  // Toggle Exercise completion
  const toggleExerciseCompleted = useCallback(
    async (date: string, exerciseId: string): Promise<boolean> => {
      const progress = getDayProgress(date);
      const currentCompletedIds = new Set(progress.completedExerciseIds || []);

      if (currentCompletedIds.has(exerciseId)) {
        currentCompletedIds.delete(exerciseId);
      } else {
        currentCompletedIds.add(exerciseId);
      }

      const completedExerciseIds = Array.from(currentCompletedIds);
      const completedExercises = completedExerciseIds.length;
      const isCompleted = completedExercises >= progress.totalExercises && progress.totalExercises > 0;

      const updatedProgress: DayProgress = {
        ...progress,
        completedExerciseIds,
        completedExercises,
        isCompleted,
        completedAt: isCompleted ? new Date().toISOString() : progress.completedAt,
      };

      const newHistory = { ...completionHistory, [date]: updatedProgress };
      setCompletionHistory(newHistory);
      await storageService.saveDayProgress(date, updatedProgress);

      return isCompleted;
    },
    [completionHistory, getDayProgress]
  );

  // Reset a day's workout checklist
  const resetDayWorkout = useCallback(
    async (date: string) => {
      const progress = getDayProgress(date);
      const updatedProgress: DayProgress = {
        ...progress,
        completedExerciseIds: [],
        completedExercises: 0,
        isCompleted: false,
        completedAt: undefined,
      };
      const newHistory = { ...completionHistory, [date]: updatedProgress };
      setCompletionHistory(newHistory);
      await storageService.saveDayProgress(date, updatedProgress);
    },
    [completionHistory, getDayProgress]
  );

  // Update an existing exercise
  const updateExercise = useCallback(
    async (workoutId: string, updatedEx: Exercise) => {
      const nextWorkouts = workouts.map((w) => {
        if (w.id !== workoutId) return w;
        return {
          ...w,
          exercises: w.exercises.map((ex) => (ex.id === updatedEx.id ? updatedEx : ex)),
        };
      });
      setWorkouts(nextWorkouts);
      await storageService.saveWorkouts(nextWorkouts);
    },
    [workouts]
  );

  // Add an exercise to a workout
  const addExercise = useCallback(
    async (workoutId: string, newEx: Exercise) => {
      const nextWorkouts = workouts.map((w) => {
        if (w.id !== workoutId) return w;
        return {
          ...w,
          exercises: [...w.exercises, newEx],
        };
      });
      setWorkouts(nextWorkouts);
      await storageService.saveWorkouts(nextWorkouts);
    },
    [workouts]
  );

  // Delete an exercise from a workout
  const deleteExercise = useCallback(
    async (workoutId: string, exerciseId: string) => {
      const nextWorkouts = workouts.map((w) => {
        if (w.id !== workoutId) return w;
        return {
          ...w,
          exercises: w.exercises.filter((ex) => ex.id !== exerciseId),
        };
      });
      setWorkouts(nextWorkouts);
      await storageService.saveWorkouts(nextWorkouts);
    },
    [workouts]
  );

  // Profile
  const updateProfile = useCallback(async (newProfile: UserProfile) => {
    setProfile(newProfile);
    await storageService.saveProfile(newProfile);
  }, []);

  // Weight History
  const addWeightEntry = useCallback(
    async (weight: number, date?: string) => {
      const entryDate = date || formatDateString(new Date());
      const newEntry: WeightEntry = {
        id: `w-${Date.now()}`,
        date: entryDate,
        weight,
      };
      const updated = await storageService.addWeightEntry(newEntry);
      setWeightHistory(updated);

      // Also update current profile weight
      if (profile) {
        const updatedProfile = { ...profile, weight };
        setProfile(updatedProfile);
        await storageService.saveProfile(updatedProfile);
      }
    },
    [profile]
  );

  // Water logs
  const waterIntakeMl = useMemo(() => {
    return waterLogs[currentDate] || 0;
  }, [waterLogs, currentDate]);

  const addWaterIntake = useCallback(
    async (amountMl: number) => {
      const current = waterLogs[currentDate] || 0;
      const updated = Math.max(0, current + amountMl);
      const newLogs = { ...waterLogs, [currentDate]: updated };
      setWaterLogs(newLogs);
      await storageService.saveWaterIntake(currentDate, updated);
    },
    [waterLogs, currentDate]
  );

  const resetWaterIntake = useCallback(async () => {
    const newLogs = { ...waterLogs, [currentDate]: 0 };
    setWaterLogs(newLogs);
    await storageService.saveWaterIntake(currentDate, 0);
  }, [waterLogs, currentDate]);

  // Reminders
  const updateReminderSettings = useCallback(
    async (settings: ReminderSettings) => {
      setReminderSettings(settings);
      await storageService.saveReminderSettings(settings);
      await notificationService.scheduleWorkoutReminders(settings);
    },
    []
  );

  // Stats Calculations
  const streak = useMemo(() => {
    let currentStreak = 0;
    const checkDate = new Date();

    // Check today, then yesterday, backwards
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(checkDate.getDate() - i);
      const dateStr = formatDateString(d);
      const dayName = getDayOfWeek(d);

      // If Sunday or Tuesday (Rest / Holiday), streak does not break if not worked out
      const isRestDay = dayName === 'Sunday' || dayName === 'Tuesday';
      const historyItem = completionHistory[dateStr];

      if (historyItem && historyItem.isCompleted) {
        currentStreak++;
      } else if (i === 0) {
        // If today is not completed yet, keep looking back without breaking
        continue;
      } else if (isRestDay) {
        // Rest day doesn't break streak
        continue;
      } else {
        break;
      }
    }
    return currentStreak;
  }, [completionHistory]);

  const totalCompletedWorkouts = useMemo(() => {
    return Object.values(completionHistory).filter((p) => p.isCompleted).length;
  }, [completionHistory]);

  const totalCompletedExercises = useMemo(() => {
    return Object.values(completionHistory).reduce(
      (sum, p) => sum + (p.completedExercises || 0),
      0
    );
  }, [completionHistory]);

  const weekData = useMemo(() => getWeekDates(new Date()), []);

  const weeklyCompletedWorkouts = useMemo(() => {
    let completed = 0;
    weekData.forEach((w) => {
      const progress = completionHistory[w.date];
      if (progress && progress.isCompleted) {
        completed++;
      }
    });
    return completed;
  }, [weekData, completionHistory]);

  const weeklyCompletionPercentage = useMemo(() => {
    // 5 workout days target per week
    const targetDays = 5;
    return Math.min(100, Math.round((weeklyCompletedWorkouts / targetDays) * 100));
  }, [weeklyCompletedWorkouts]);

  const refreshData = useCallback(async () => {
    await loadInitialData();
  }, [loadInitialData]);

  const contextValue = useMemo<WorkoutContextType>(
    () => ({
      workouts,
      todayWorkout,
      currentDate,
      completionHistory,
      todayProgress,
      getDayProgress,
      toggleExerciseCompleted,
      resetDayWorkout,
      updateExercise,
      addExercise,
      deleteExercise,
      profile,
      updateProfile,
      weightHistory,
      addWeightEntry,
      waterIntakeMl,
      addWaterIntake,
      resetWaterIntake,
      reminderSettings,
      updateReminderSettings,
      streak,
      totalCompletedWorkouts,
      totalCompletedExercises,
      weeklyCompletedWorkouts,
      weeklyCompletionPercentage,
      isLoading,
      refreshData,
    }),
    [
      workouts,
      todayWorkout,
      currentDate,
      completionHistory,
      todayProgress,
      getDayProgress,
      toggleExerciseCompleted,
      resetDayWorkout,
      updateExercise,
      addExercise,
      deleteExercise,
      profile,
      updateProfile,
      weightHistory,
      addWeightEntry,
      waterIntakeMl,
      addWaterIntake,
      resetWaterIntake,
      reminderSettings,
      updateReminderSettings,
      streak,
      totalCompletedWorkouts,
      totalCompletedExercises,
      weeklyCompletedWorkouts,
      weeklyCompletionPercentage,
      isLoading,
      refreshData,
    ]
  );

  return <WorkoutContext.Provider value={contextValue}>{children}</WorkoutContext.Provider>;
};

export const useWorkout = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkout must be used within a WorkoutProvider');
  }
  return context;
};
