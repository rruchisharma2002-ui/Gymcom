import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { WorkoutHeader } from '../components/WorkoutHeader';
import { CircularProgress } from '../components/CircularProgress';
import { CustomButton } from '../components/CustomButton';
import { WeeklySummaryBar } from '../components/WeeklySummaryBar';
import { getDailyQuote } from '../data/quotesData';
import { getDayOfWeek } from '../utils/dateUtils';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const {
    todayWorkout,
    todayProgress,
    workouts,
    weeklyCompletedWorkouts,
    weeklyCompletionPercentage,
    waterIntakeMl,
    profile,
    addWaterIntake,
  } = useWorkout();

  const quote = getDailyQuote();

  // Calculate safe top padding for all Android and iOS devices
  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  const totalEx = todayProgress.totalExercises || todayWorkout.exercises.length;
  const completedEx = todayProgress.completedExercises || 0;
  const percent = totalEx > 0 ? Math.round((completedEx / totalEx) * 100) : 0;
  const isAllCompleted = completedEx >= totalEx && totalEx > 0;

  // Next workout calculation (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDay = getDayOfWeek(tomorrow);
  const nextWorkout = workouts.find((w) => w.day === tomorrowDay) || workouts[1];

  const handleStartWorkout = () => {
    navigation.navigate('Workout', { day: todayWorkout.day });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: safeTopPadding }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <WorkoutHeader onProfilePress={() => navigation.navigate('Profile')} />

        {/* Motivational Quote Banner */}
        <View
          style={[
            styles.quoteCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.quoteIconBadge}>
            <Ionicons name="chatbubble-ellipses" size={16} color={colors.primary} />
          </View>
          <View style={styles.quoteTextContainer}>
            <Text style={[styles.quoteText, { color: colors.text }]}>"{quote.text}"</Text>
            <Text style={[styles.quoteAuthor, { color: colors.primary }]}>— {quote.author}</Text>
          </View>
        </View>

        {/* Main Workout Today Card */}
        <View style={styles.cardWrapper}>
          <LinearGradient
            colors={colors.cardGradient}
            style={[
              styles.todayCard,
              { borderColor: isAllCompleted ? colors.primary : colors.surfaceBorder },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <View style={[styles.badgePill, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="barbell" size={14} color={colors.primary} />
                <Text style={[styles.badgeText, { color: colors.primary }]}>TODAY'S WORKOUT</Text>
              </View>

              <View style={styles.durationPill}>
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.durationText, { color: colors.textSecondary }]}>
                  {todayWorkout.estimatedDuration > 0
                    ? `${todayWorkout.estimatedDuration} min`
                    : 'Rest'}
                </Text>
              </View>
            </View>

            <View style={styles.workoutMainRow}>
              <View style={styles.workoutInfoCol}>
                <Text style={[styles.workoutTitle, { color: colors.text }]}>
                  {todayWorkout.title}
                </Text>
                <Text style={[styles.workoutSubtitle, { color: colors.textSecondary }]}>
                  {todayWorkout.subtitle}
                </Text>

                <View style={styles.exerciseCounterRow}>
                  <Text style={[styles.counterText, { color: colors.text }]}>
                    <Text style={{ fontWeight: '800', color: colors.primary }}>
                      {completedEx}
                    </Text>
                    /{totalEx} Exercises Completed
                  </Text>
                </View>
              </View>

              {/* Circular Progress Ring */}
              <View style={styles.progressRingWrapper}>
                <CircularProgress
                  size={110}
                  strokeWidth={10}
                  progress={percent}
                  title={isAllCompleted ? 'DONE' : 'COMPLETED'}
                />
              </View>
            </View>

            {/* Action Button */}
            <View style={styles.btnRow}>
              <CustomButton
                title={
                  todayWorkout.isRestDay
                    ? 'Rest & Recover Today 🧘'
                    : isAllCompleted
                    ? 'Workout Completed 🎉'
                    : completedEx > 0
                    ? 'Continue Workout'
                    : 'Start Workout'
                }
                onPress={handleStartWorkout}
                icon={
                  <Ionicons
                    name={
                      todayWorkout.isRestDay
                        ? 'bed'
                        : isAllCompleted
                        ? 'checkmark-circle'
                        : 'play'
                    }
                    size={18}
                    color="#0D0F14"
                  />
                }
                style={{ flex: 1 }}
              />
            </View>
          </LinearGradient>
        </View>

        {/* Weekly Summary Bar (M-T-W-T-F-S-S) */}
        <WeeklySummaryBar
          onSelectDate={(date) => {
            navigation.navigate('Calendar', { selectedDate: date });
          }}
        />

        {/* Quick Dashboard Metric Widgets */}
        <View style={styles.metricsGrid}>
          {/* Weekly Target Widget */}
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.metricIconRow}>
              <View style={[styles.metricIconBox, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="trending-up" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.metricTag, { color: colors.textSecondary }]}>Weekly Target</Text>
            </View>
            <Text style={[styles.metricValue, { color: colors.text }]}>
              {weeklyCompletedWorkouts} / 5 <Text style={styles.metricUnit}>days</Text>
            </Text>
            <View style={[styles.linearProgressTrack, { backgroundColor: colors.surfaceSecondary }]}>
              <View
                style={[
                  styles.linearProgressFill,
                  { width: `${weeklyCompletionPercentage}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
          </View>

          {/* Water Intake Quick Widget */}
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.metricIconRow}>
              <View style={[styles.metricIconBox, { backgroundColor: 'rgba(10, 132, 255, 0.15)' }]}>
                <Ionicons name="water" size={18} color="#0A84FF" />
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => addWaterIntake(250)}
                style={[styles.addWaterBtn, { backgroundColor: 'rgba(10, 132, 255, 0.2)' }]}
              >
                <Ionicons name="add" size={14} color="#0A84FF" />
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#0A84FF' }}>250ml</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.metricValue, { color: colors.text }]}>
              {waterIntakeMl} <Text style={styles.metricUnit}>/ {profile.dailyWaterGoalMl} ml</Text>
            </Text>
            <View style={[styles.linearProgressTrack, { backgroundColor: colors.surfaceSecondary }]}>
              <View
                style={[
                  styles.linearProgressFill,
                  {
                    width: `${Math.min(100, Math.round((waterIntakeMl / profile.dailyWaterGoalMl) * 100))}%`,
                    backgroundColor: '#0A84FF',
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Next Workout Preview */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Workout', { day: nextWorkout.day })}
          style={[
            styles.nextWorkoutCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.nextLeft}>
            <View style={[styles.calendarIconBox, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <View>
              <Text style={[styles.nextLabel, { color: colors.textSecondary }]}>
                NEXT WORKOUT ({nextWorkout.day.toUpperCase()})
              </Text>
              <Text style={[styles.nextTitle, { color: colors.text }]}>{nextWorkout.title}</Text>
              <Text style={[styles.nextSubtitle, { color: colors.textMuted }]}>
                {nextWorkout.exercises.length} exercises • {nextWorkout.estimatedDuration} mins
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  quoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  quoteIconBadge: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(208, 253, 62, 0.1)',
  },
  quoteTextContainer: {
    flex: 1,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  quoteAuthor: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  todayCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
  },
  workoutMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  workoutInfoCol: {
    flex: 1,
    paddingRight: 12,
  },
  workoutTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  workoutSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  exerciseCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressRingWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnRow: {
    flexDirection: 'row',
  },
  metricsGrid: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 12,
    marginVertical: 6,
  },
  metricCard: {
    flex: 1,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  metricIconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricTag: {
    fontSize: 11,
    fontWeight: '600',
  },
  addWaterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 2,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  metricUnit: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8E99A8',
  },
  linearProgressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  linearProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  nextWorkoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  nextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  calendarIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  nextTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  nextSubtitle: {
    fontSize: 12,
  },
});
