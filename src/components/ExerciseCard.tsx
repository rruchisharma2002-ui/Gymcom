import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Exercise } from '../types';

interface ExerciseCardProps {
  exercise: Exercise;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onPress: () => void;
  onTimerPress?: () => void;
  index?: number;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  isCompleted,
  onToggleComplete,
  onPress,
  onTimerPress,
  index,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: isCompleted ? colors.card : colors.surface,
          borderColor: isCompleted ? colors.primaryMuted : colors.border,
        },
      ]}
    >
      {/* Exercise Image Thumbnail */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: exercise.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        {index !== undefined && (
          <View style={[styles.indexBadge, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
            <Text style={styles.indexText}>{index + 1}</Text>
          </View>
        )}
      </View>

      {/* Exercise Info */}
      <View style={styles.infoContainer}>
        <View style={styles.tagRow}>
          <View style={[styles.muscleBadge, { backgroundColor: colors.primaryMuted }]}>
            <Text style={[styles.muscleText, { color: colors.primary }]}>
              {exercise.targetMuscle}
            </Text>
          </View>
          <View style={[styles.restBadge, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="timer-outline" size={11} color={colors.textSecondary} />
            <Text style={[styles.restText, { color: colors.textSecondary }]}>
              {exercise.restTime}s rest
            </Text>
          </View>
        </View>

        <Text
          numberOfLines={1}
          style={[
            styles.name,
            { color: isCompleted ? colors.textSecondary : colors.text },
            isCompleted && styles.completedText,
          ]}
        >
          {exercise.name}
        </Text>

        <View style={styles.statsRow}>
          <Text style={[styles.statsText, { color: colors.textSecondary }]}>
            <Text style={[styles.boldStat, { color: colors.text }]}>{exercise.sets}</Text> sets ×{' '}
            <Text style={[styles.boldStat, { color: colors.text }]}>{exercise.reps}</Text> reps
          </Text>

          {onTimerPress && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation();
                onTimerPress();
              }}
              style={[styles.quickTimerBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="stopwatch-outline" size={14} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Completion Checkbox */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={(e) => {
          e.stopPropagation();
          onToggleComplete();
        }}
        style={[
          styles.checkbox,
          {
            backgroundColor: isCompleted ? colors.primary : 'transparent',
            borderColor: isCompleted ? colors.primary : colors.surfaceBorder,
          },
        ]}
      >
        {isCompleted && <Ionicons name="checkmark-sharp" size={18} color="#0D0F14" />}
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    marginVertical: 6,
    marginHorizontal: 16,
  },
  imageContainer: {
    width: 72,
    height: 72,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1C202B',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  indexBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indexText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  infoContainer: {
    flex: 1,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  muscleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  muscleText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  restBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  restText: {
    fontSize: 10,
    fontWeight: '600',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: 'line-through',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    fontSize: 12,
  },
  boldStat: {
    fontWeight: '700',
  },
  quickTimerBtn: {
    padding: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
});
