export type MuscleGroup = 
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Core'
  | 'Full Body'
  | 'Cardio'
  | 'Recovery';

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: MuscleGroup;
  equipment: string;
  sets: number;
  reps: number | string; // e.g. 12 or "30 sec" or "15 min"
  restTime: number; // in seconds
  imageUrl: string;
  instructions: string[];
  commonMistakes: string[];
  safetyTips: string[];
  completed?: boolean;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface DailyWorkout {
  id: string;
  day: DayOfWeek;
  title: string;
  subtitle: string;
  focus: string;
  estimatedDuration: number; // in minutes
  exercises: Exercise[];
  isRestDay?: boolean;
}

export interface DayProgress {
  date: string; // YYYY-MM-DD
  dayOfWeek: DayOfWeek;
  workoutId: string;
  workoutTitle: string;
  totalExercises: number;
  completedExercises: number;
  completedExerciseIds: string[];
  isCompleted: boolean;
  durationMinutes?: number;
  completedAt?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  targetWeight: number; // kg
  fitnessGoal: 'Build Muscle' | 'Lose Weight' | 'Strength & Endurance' | 'Tone & Fitness';
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  dailyWaterGoalMl: number; // ml
  avatarUrl?: string;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // kg
}

export interface WaterLog {
  date: string; // YYYY-MM-DD
  amountMl: number;
}

export interface ReminderSettings {
  enabled: boolean;
  timeHour: number; // 0-23
  timeMinute: number; // 0-59
  days: DayOfWeek[];
}

export type ThemeMode = 'dark' | 'light';
