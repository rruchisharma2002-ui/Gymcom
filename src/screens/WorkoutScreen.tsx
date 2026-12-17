import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { ExerciseCard } from '../components/ExerciseCard';
import { RestTimer } from '../components/RestTimer';
import { CustomButton } from '../components/CustomButton';
import { DayOfWeek, Exercise, MuscleGroup } from '../types';
import { getDayOfWeek, formatDateString } from '../utils/dateUtils';

interface WorkoutScreenProps {
  navigation: any;
  route?: any;
}

const DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const WorkoutScreen: React.FC<WorkoutScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const {
    workouts,
    getDayProgress,
    toggleExerciseCompleted,
    resetDayWorkout,
    addExercise,
  } = useWorkout();

  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  const todayDay = useMemo(() => getDayOfWeek(new Date()), []);
  const todayDateStr = useMemo(() => formatDateString(new Date()), []);

  // Selected Day tab
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(
    route?.params?.day || todayDay
  );

  useEffect(() => {
    if (route?.params?.day) {
      setSelectedDay(route?.params?.day);
    }
  }, [route?.params?.day]);

  // Active workout for the selected day
  const currentWorkout = useMemo(() => {
    return workouts.find((w) => w.day === selectedDay) || workouts[0];
  }, [workouts, selectedDay]);

  const progress = getDayProgress(todayDateStr, selectedDay);
  const completedIds = useMemo(
    () => new Set(progress.completedExerciseIds || []),
    [progress.completedExerciseIds]
  );

  const totalCount = currentWorkout.exercises.length;
  const completedCount = currentWorkout.exercises.filter((ex) => completedIds.has(ex.id)).length;
  const remainingCount = totalCount - completedCount;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllDone = totalCount > 0 && completedCount >= totalCount;

  // Rest Timer Modal state
  const [timerVisible, setTimerVisible] = useState(false);
  const [activeTimerExercise, setActiveTimerExercise] = useState<Exercise | null>(null);

  // Add Exercise Modal state
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState<MuscleGroup>('Chest');
  const [newExSets, setNewExSets] = useState('3');
  const [newExReps, setNewExReps] = useState('12');
  const [newExRest, setNewExRest] = useState('60');

  const handleOpenTimer = (exercise?: Exercise) => {
    if (exercise) {
      setActiveTimerExercise(exercise);
    } else if (currentWorkout.exercises.length > 0) {
      setActiveTimerExercise(currentWorkout.exercises[0]);
    }
    setTimerVisible(true);
  };

  const handleToggle = async (exerciseId: string) => {
    const wasCompleted = await toggleExerciseCompleted(todayDateStr, exerciseId);
    if (wasCompleted) {
      Alert.alert(
        'Workout Completed! 🏆',
        `Congratulations! You finished all exercises for ${selectedDay}. Keep up the incredible consistency!`,
        [{ text: 'Awesome!', style: 'default' }]
      );
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Workout?',
      `Are you sure you want to reset your checklist progress for ${selectedDay}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetDayWorkout(todayDateStr),
        },
      ]
    );
  };

  const handleSaveNewExercise = async () => {
    if (!newExName.trim()) {
      Alert.alert('Required', 'Please enter an exercise name.');
      return;
    }

    const newEx: Exercise = {
      id: `custom-ex-${Date.now()}`,
      name: newExName.trim(),
      targetMuscle: newExMuscle,
      equipment: 'Gym Equipment',
      sets: parseInt(newExSets, 10) || 3,
      reps: parseInt(newExReps, 10) || 12,
      restTime: parseInt(newExRest, 10) || 60,
      imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      instructions: [
        'Perform the exercise with controlled cadence and strict posture.',
        'Breathe out during the concentric phase, breathe in on the eccentric return.',
      ],
      commonMistakes: ['Rushing the negative phase.'],
      safetyTips: ['Keep core braced throughout.'],
    };

    await addExercise(currentWorkout.id, newEx);
    setNewExName('');
    setAddModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: safeTopPadding }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View>
          <Text style={[styles.screenTitle, { color: colors.text }]}>Workout Plan</Text>
          <Text style={[styles.screenSubtitle, { color: colors.textSecondary }]}>
            5-Day Routine • 1.5 Hours / Day
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => handleOpenTimer()}
          style={[styles.timerButton, { backgroundColor: colors.surfaceSecondary, borderColor: colors.surfaceBorder }]}
        >
          <Ionicons name="stopwatch-outline" size={20} color={colors.primary} />
          <Text style={[styles.timerButtonText, { color: colors.text }]}>Rest Timer</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal Day Selector */}
      <View style={styles.daysContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysScroll}>
          {DAYS.map((day) => {
            const isSelected = selectedDay === day;
            const isToday = todayDay === day;
            return (
              <TouchableOpacity
                key={day}
                activeOpacity={0.7}
                onPress={() => setSelectedDay(day)}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : isToday
                      ? colors.surfaceSecondary
                      : colors.surface,
                    borderColor: isSelected
                      ? colors.primary
                      : isToday
                      ? colors.primaryMuted
                      : colors.surfaceBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayChipText,
                    {
                      color: isSelected ? '#0D0F14' : isToday ? colors.primary : colors.textSecondary,
                      fontWeight: isSelected || isToday ? '800' : '600',
                    },
                  ]}
                >
                  {day.slice(0, 3)}
                </Text>
                {isToday && (
                  <View
                    style={[
                      styles.todayIndicator,
                      { backgroundColor: isSelected ? '#0D0F14' : colors.primary },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* Workout Info Card */}
        <View style={[styles.workoutHero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={[styles.heroDayTag, { color: colors.primary }]}>{currentWorkout.day.toUpperCase()}</Text>
              <Text style={[styles.heroTitle, { color: colors.text }]}>{currentWorkout.title}</Text>
            </View>

            <View style={[styles.durationBadge, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="time" size={14} color={colors.primary} />
              <Text style={[styles.durationBadgeText, { color: colors.text }]}>
                {currentWorkout.estimatedDuration > 0 ? `${currentWorkout.estimatedDuration} min` : 'Rest Day'}
              </Text>
            </View>
          </View>

          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>{currentWorkout.subtitle}</Text>

          {/* Progress Overview */}
          <View style={[styles.progressBox, { backgroundColor: colors.surfaceSecondary }]}>
            <View style={styles.statsRow}>
              <Text style={[styles.progressStatText, { color: colors.text }]}>
                <Text style={{ fontWeight: '800', color: colors.primary }}>{completedCount}</Text> of {totalCount} completed
              </Text>
              <Text style={[styles.remainingText, { color: colors.textSecondary }]}>
                {remainingCount} remaining • {progressPercent}%
              </Text>
            </View>

            <View style={[styles.progressBarTrack, { backgroundColor: colors.surfaceBorder }]}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
          </View>

          {/* Completion celebratory banner */}
          {isAllDone && (
            <View style={[styles.congratsBanner, { backgroundColor: colors.primaryMuted, borderColor: colors.primary }]}>
              <Ionicons name="trophy" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.congratsTitle, { color: colors.primary }]}>Workout Completed!</Text>
                <Text style={[styles.congratsSubtitle, { color: colors.text }]}>
                  All {totalCount} exercises crushed. Great work staying disciplined!
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Exercises Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Exercises ({totalCount})</Text>

          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              onPress={() => setAddModalVisible(true)}
              style={[styles.smallActionBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="add" size={16} color={colors.primary} />
              <Text style={[styles.smallActionText, { color: colors.primary }]}>Add</Text>
            </TouchableOpacity>

            {completedCount > 0 && (
              <TouchableOpacity
                onPress={handleReset}
                style={[styles.smallActionBtn, { backgroundColor: colors.surfaceSecondary }]}
              >
                <Ionicons name="refresh" size={14} color={colors.textSecondary} />
                <Text style={[styles.smallActionText, { color: colors.textSecondary }]}>Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Exercise Cards */}
        {currentWorkout.exercises.map((exercise, index) => {
          const isCompleted = completedIds.has(exercise.id);
          return (
            <ExerciseCard
              key={exercise.id}
              index={index}
              exercise={exercise}
              isCompleted={isCompleted}
              onToggleComplete={() => handleToggle(exercise.id)}
              onPress={() =>
                navigation.navigate('ExerciseDetail', {
                  exercise,
                  isCompleted,
                  workoutId: currentWorkout.id,
                })
              }
              onTimerPress={() => handleOpenTimer(exercise)}
            />
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Rest Timer Modal */}
      <Modal visible={timerVisible} transparent animationType="slide" onRequestClose={() => setTimerVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={styles.timerModalContainer}>
            <RestTimer
              initialSeconds={activeTimerExercise?.restTime || 60}
              exerciseName={activeTimerExercise?.name}
              onClose={() => setTimerVisible(false)}
            />
          </View>
        </View>
      </Modal>

      {/* Add Custom Exercise Modal */}
      <Modal visible={addModalVisible} transparent animationType="fade" onRequestClose={() => setAddModalVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.addModalContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.addModalHeader}>
              <Text style={[styles.addModalTitle, { color: colors.text }]}>Add New Exercise</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Exercise Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
              placeholder="e.g. Incline Dumbbell Curl"
              placeholderTextColor={colors.textMuted}
              value={newExName}
              onChangeText={setNewExName}
            />

            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Sets</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={newExSets}
                  onChangeText={setNewExSets}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Reps</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  value={newExReps}
                  onChangeText={setNewExReps}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Rest (sec)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={newExRest}
                  onChangeText={setNewExRest}
                />
              </View>
            </View>

            <CustomButton
              title="Add to Workout"
              onPress={handleSaveNewExercise}
              style={{ marginTop: 20 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  timerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  timerButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  daysContainer: {
    paddingVertical: 8,
  },
  daysScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
  },
  dayChipText: {
    fontSize: 13,
  },
  todayIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  workoutHero: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroDayTag: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  heroSubtitle: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  progressBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressStatText: {
    fontSize: 12,
    fontWeight: '600',
  },
  remainingText: {
    fontSize: 12,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  congratsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  congratsTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  congratsSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  smallActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  smallActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  timerModalContainer: {
    width: '100%',
  },
  addModalContainer: {
    width: '100%',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
  addModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addModalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
