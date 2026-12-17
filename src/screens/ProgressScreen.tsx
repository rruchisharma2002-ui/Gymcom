import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { getWeekDates } from '../utils/dateUtils';

const { width } = Dimensions.get('window');

export const ProgressScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const {
    streak,
    totalCompletedWorkouts,
    totalCompletedExercises,
    weeklyCompletedWorkouts,
    weeklyCompletionPercentage,
    completionHistory,
  } = useWorkout();

  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  const week = getWeekDates(new Date());

  const chartWidth = width - 64;
  const chartHeight = 160;
  const barWidth = 26;
  const maxExercises = 10;

  const weekDaysShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const chartData = week.map((w, idx) => {
    const dayProgress = completionHistory[w.date];
    const completed = dayProgress?.completedExercises || 0;
    const isDone = dayProgress?.isCompleted || false;
    return {
      dayLabel: weekDaysShort[idx],
      completed,
      isDone,
    };
  });

  const historyEntries = Object.values(completionHistory)
    .filter((item) => (item.completedExercises || 0) > 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: safeTopPadding }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Progress Analytics</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Consistency, stats & performance history
          </Text>
        </View>

        {/* 4 Stat Metric Cards */}
        <View style={styles.statsGrid}>
          {/* Streak Card */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIconBox, { backgroundColor: 'rgba(255, 149, 0, 0.15)' }]}>
              <Ionicons name="flame" size={20} color="#FF9500" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>{streak}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Day Streak</Text>
          </View>

          {/* Total Workouts */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIconBox, { backgroundColor: colors.primaryMuted }]}>
              <Ionicons name="barbell" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>{totalCompletedWorkouts}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Workouts Done</Text>
          </View>

          {/* Total Exercises */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIconBox, { backgroundColor: 'rgba(10, 132, 255, 0.15)' }]}>
              <Ionicons name="checkmark-done" size={20} color="#0A84FF" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>{totalCompletedExercises}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Exercises Crushed</Text>
          </View>

          {/* Weekly Rate */}
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statIconBox, { backgroundColor: 'rgba(52, 199, 89, 0.15)' }]}>
              <Ionicons name="pie-chart" size={20} color="#34C759" />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>{weeklyCompletionPercentage}%</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Weekly Target</Text>
          </View>
        </View>

        {/* Weekly Progress Bar Chart (React Native SVG) */}
        <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: colors.text }]}>Weekly Exercise Activity</Text>
              <Text style={[styles.chartSubtitle, { color: colors.textSecondary }]}>
                {weeklyCompletedWorkouts} of 5 routine workouts completed
              </Text>
            </View>
            <View style={[styles.badgeWeekly, { backgroundColor: colors.primaryMuted }]}>
              <Text style={[styles.badgeWeeklyText, { color: colors.primary }]}>THIS WEEK</Text>
            </View>
          </View>

          <View style={styles.svgWrapper}>
            <Svg width={chartWidth} height={chartHeight}>
              {chartData.map((d, i) => {
                const spacing = chartWidth / 7;
                const x = i * spacing + (spacing - barWidth) / 2;
                const barHeight = Math.max(8, (d.completed / maxExercises) * (chartHeight - 40));
                const y = chartHeight - 30 - barHeight;

                return (
                  <React.Fragment key={i}>
                    <Rect
                      x={x}
                      y={10}
                      width={barWidth}
                      height={chartHeight - 40}
                      rx={6}
                      fill={colors.surfaceSecondary}
                    />

                    <Rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={6}
                      fill={d.isDone ? colors.primary : d.completed > 0 ? colors.warning : colors.surfaceBorder}
                    />

                    {d.completed > 0 && (
                      <SvgText
                        x={x + barWidth / 2}
                        y={Math.max(22, y - 6)}
                        fontSize="10"
                        fontWeight="700"
                        fill={colors.text}
                        textAnchor="middle"
                      >
                        {d.completed}
                      </SvgText>
                    )}

                    <SvgText
                      x={x + barWidth / 2}
                      y={chartHeight - 10}
                      fontSize="11"
                      fontWeight="600"
                      fill={d.isDone ? colors.primary : colors.textSecondary}
                      textAnchor="middle"
                    >
                      {d.dayLabel}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        </View>

        {/* Workout History Log */}
        <View style={styles.historySection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Workout History Log</Text>

          {historyEntries.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="barbell-outline" size={36} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No completed workouts logged yet.
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
                Start and check off exercises in the Workout tab to build your log!
              </Text>
            </View>
          ) : (
            historyEntries.map((item, idx) => (
              <View
                key={idx}
                style={[
                  styles.historyCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.historyLeft}>
                  <View
                    style={[
                      styles.historyIcon,
                      { backgroundColor: item.isCompleted ? colors.primaryMuted : colors.surfaceSecondary },
                    ]}
                  >
                    <Ionicons
                      name={item.isCompleted ? 'trophy' : 'fitness'}
                      size={18}
                      color={item.isCompleted ? colors.primary : colors.warning}
                    />
                  </View>
                  <View>
                    <Text style={[styles.historyWorkoutName, { color: colors.text }]}>
                      {item.workoutTitle || item.dayOfWeek}
                    </Text>
                    <Text style={[styles.historyDate, { color: colors.textSecondary }]}>
                      {item.date} • {item.dayOfWeek}
                    </Text>
                  </View>
                </View>

                <View style={styles.historyRight}>
                  <Text style={[styles.historyExercisesCount, { color: colors.primary }]}>
                    {item.completedExercises}/{item.totalExercises}
                  </Text>
                  <Text style={[styles.historyStatus, { color: colors.textSecondary }]}>
                    {item.isCompleted ? 'Completed' : 'Partial'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: (width - 44) / 2,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  chartCard: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  chartSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  badgeWeekly: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeWeeklyText: {
    fontSize: 10,
    fontWeight: '800',
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySection: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  emptyBox: {
    padding: 30,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyWorkoutName: {
    fontSize: 15,
    fontWeight: '700',
  },
  historyDate: {
    fontSize: 12,
    marginTop: 2,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyExercisesCount: {
    fontSize: 15,
    fontWeight: '800',
  },
  historyStatus: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});
