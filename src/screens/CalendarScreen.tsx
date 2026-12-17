import React, { useState, useMemo } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { formatDateString, getDayOfWeek, getDaysInMonth } from '../utils/dateUtils';
import { ExerciseCard } from '../components/ExerciseCard';

export const CalendarScreen: React.FC<{ navigation: any; route?: any }> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { workouts, completionHistory, toggleExerciseCompleted } = useWorkout();

  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  const todayStr = useMemo(() => formatDateString(new Date()), []);

  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    route?.params?.selectedDate || todayStr
  );

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  const selectedDateObj = new Date(selectedDate + 'T12:00:00');
  const selectedDayName = getDayOfWeek(selectedDateObj);
  const selectedWorkout = workouts.find((w) => w.day === selectedDayName) || workouts[0];
  const selectedProgress = completionHistory[selectedDate];
  const completedIds = new Set(selectedProgress?.completedExerciseIds || []);

  const getDayStatus = (dateStr: string, dayOfWeek: string) => {
    const isRest = dayOfWeek === 'Sunday' || dayOfWeek === 'Tuesday';
    const progress = completionHistory[dateStr];

    if (progress?.isCompleted) return 'completed';
    if ((progress?.completedExercises || 0) > 0) return 'partial';
    if (dateStr > todayStr) return isRest ? 'rest' : 'upcoming';
    if (isRest) return 'rest';
    return 'missed';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: safeTopPadding }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Workout Calendar</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Monthly workout history & routine planner
          </Text>
        </View>

        {/* Month Selector Card */}
        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.monthNavRow}>
            <TouchableOpacity onPress={handlePrevMonth} style={[styles.monthNavBtn, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="chevron-back" size={18} color={colors.text} />
            </TouchableOpacity>

            <Text style={[styles.monthTitle, { color: colors.text }]}>
              {monthNames[month]} {year}
            </Text>

            <TouchableOpacity onPress={handleNextMonth} style={[styles.monthNavBtn, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="chevron-forward" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Weekday headers */}
          <View style={styles.weekHeaderRow}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
              <Text key={idx} style={[styles.weekdayLabel, { color: colors.textSecondary }]}>
                {day}
              </Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.grid}>
            {Array.from({ length: adjustedFirstDay }).map((_, idx) => (
              <View key={`empty-${idx}`} style={styles.daySlot} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayOfWeek = getDayOfWeek(new Date(year, month, dayNum));
              const status = getDayStatus(dateString, dayOfWeek);
              const isSelected = selectedDate === dateString;
              const isToday = todayStr === dateString;

              const getDotColor = () => {
                switch (status) {
                  case 'completed': return colors.primary;
                  case 'partial': return colors.warning;
                  case 'rest': return '#0A84FF';
                  case 'missed': return colors.surfaceBorder;
                  default: return 'transparent';
                }
              };

              return (
                <TouchableOpacity
                  key={dateString}
                  activeOpacity={0.7}
                  onPress={() => setSelectedDate(dateString)}
                  style={[
                    styles.daySlot,
                    isSelected && [styles.selectedDaySlot, { borderColor: colors.primary, backgroundColor: colors.cardHighlight }],
                    isToday && !isSelected && [styles.todaySlot, { borderColor: colors.surfaceBorder }],
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumberText,
                      {
                        color: isSelected
                          ? colors.primary
                          : isToday
                          ? colors.text
                          : colors.textSecondary,
                        fontWeight: isSelected || isToday ? '800' : '500',
                      },
                    ]}
                  >
                    {dayNum}
                  </Text>
                  <View style={[styles.statusDot, { backgroundColor: getDotColor() }]} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={[styles.legendRow, { borderTopColor: colors.surfaceBorder }]}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Completed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Partial</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#0A84FF' }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Rest</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.surfaceBorder }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Scheduled</Text>
            </View>
          </View>
        </View>

        {/* Selected Date Workout Detail */}
        <View style={styles.selectedSection}>
          <View style={styles.selectedHeaderRow}>
            <View>
              <Text style={[styles.selectedDateText, { color: colors.primary }]}>
                {selectedDayName.toUpperCase()} • {selectedDate}
              </Text>
              <Text style={[styles.selectedTitleText, { color: colors.text }]}>
                {selectedWorkout.title}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('Workout', { day: selectedDayName })}
              style={[styles.jumpToWorkoutBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Text style={[styles.jumpBtnText, { color: colors.primary }]}>Open Routine</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.selectedSubtitle, { color: colors.textSecondary }]}>
            {selectedWorkout.subtitle}
          </Text>

          {/* Exercise list for that day */}
          <View style={{ marginTop: 12 }}>
            {selectedWorkout.exercises.map((exercise, index) => {
              const isDone = completedIds.has(exercise.id);
              return (
                <ExerciseCard
                  key={exercise.id}
                  index={index}
                  exercise={exercise}
                  isCompleted={isDone}
                  onToggleComplete={() => toggleExerciseCompleted(selectedDate, exercise.id)}
                  onPress={() =>
                    navigation.navigate('ExerciseDetail', {
                      exercise,
                      isCompleted: isDone,
                      workoutId: selectedWorkout.id,
                    })
                  }
                />
              );
            })}
          </View>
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
  calendarCard: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 20,
  },
  monthNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  weekHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekdayLabel: {
    fontSize: 12,
    fontWeight: '700',
    width: 36,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  daySlot: {
    width: '14.28%',
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginVertical: 2,
  },
  selectedDaySlot: {
    borderWidth: 1.5,
  },
  todaySlot: {
    borderWidth: 1,
  },
  dayNumberText: {
    fontSize: 14,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 3,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  selectedSection: {
    paddingHorizontal: 16,
  },
  selectedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  selectedDateText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  selectedTitleText: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  jumpToWorkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  jumpBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  selectedSubtitle: {
    fontSize: 13,
    marginBottom: 10,
  },
});
