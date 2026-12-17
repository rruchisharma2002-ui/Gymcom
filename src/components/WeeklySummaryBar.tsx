import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { getWeekDates, formatDateString } from '../utils/dateUtils';

interface WeeklySummaryBarProps {
  onSelectDate?: (date: string) => void;
  selectedDate?: string;
}

export const WeeklySummaryBar: React.FC<WeeklySummaryBarProps> = ({
  onSelectDate,
  selectedDate,
}) => {
  const { colors } = useTheme();
  const { completionHistory } = useWorkout();

  const week = getWeekDates(new Date());
  const todayStr = formatDateString(new Date());

  const dayLetters: Record<string, string> = {
    Monday: 'M',
    Tuesday: 'T',
    Wednesday: 'W',
    Thursday: 'T',
    Friday: 'F',
    Saturday: 'S',
    Sunday: 'S',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Weekly Routine</Text>
        <Text style={[styles.headerSubtitle, { color: colors.primary }]}>5-Day Goal</Text>
      </View>

      <View style={styles.daysRow}>
        {week.map((item) => {
          const isToday = item.date === todayStr;
          const isSelected = selectedDate === item.date;
          const dayProgress = completionHistory[item.date];
          const isCompleted = dayProgress?.isCompleted;
          const hasPartial = (dayProgress?.completedExercises || 0) > 0 && !isCompleted;

          return (
            <TouchableOpacity
              key={item.date}
              activeOpacity={0.7}
              onPress={() => onSelectDate && onSelectDate(item.date)}
              style={[
                styles.dayItem,
                {
                  backgroundColor: isSelected
                    ? colors.cardHighlight
                    : isToday
                    ? colors.surfaceSecondary
                    : 'transparent',
                  borderColor: isToday ? colors.primary : colors.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.dayLabel, { color: isToday ? colors.primary : colors.textSecondary }]}>
                {dayLetters[item.day]}
              </Text>

              <Text style={[styles.dateNumber, { color: colors.text }]}>{item.dayNumber}</Text>

              <View style={styles.indicatorContainer}>
                {isCompleted ? (
                  <View style={[styles.dotCompleted, { backgroundColor: colors.primary }]}>
                    <Ionicons name="checkmark" size={10} color="#0D0F14" />
                  </View>
                ) : hasPartial ? (
                  <View style={[styles.dotPartial, { backgroundColor: colors.warning }]} />
                ) : (
                  <View style={[styles.dotEmpty, { backgroundColor: colors.surfaceBorder }]} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginVertical: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 40,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateNumber: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  indicatorContainer: {
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotCompleted: {
    width: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotPartial: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotEmpty: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
