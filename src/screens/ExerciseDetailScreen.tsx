import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { CustomButton } from '../components/CustomButton';
import { RestTimer } from '../components/RestTimer';
import { Exercise } from '../types';
import { formatDateString } from '../utils/dateUtils';

interface ExerciseDetailScreenProps {
  navigation: any;
  route: {
    params: {
      exercise: Exercise;
      isCompleted: boolean;
      workoutId: string;
    };
  };
}

const { width } = Dimensions.get('window');

export const ExerciseDetailScreen: React.FC<ExerciseDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { toggleExerciseCompleted, completionHistory } = useWorkout();
  const { exercise } = route.params;

  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  const todayDateStr = formatDateString(new Date());
  const todayProgress = completionHistory[todayDateStr];
  const isCompleted = todayProgress?.completedExerciseIds?.includes(exercise.id) || false;

  const [showTimer, setShowTimer] = useState(false);

  const handleToggle = async () => {
    await toggleExerciseCompleted(todayDateStr, exercise.id);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Large Exercise Image Header with Gradient Overlay */}
        <View style={styles.imageHeader}>
          <Image
            source={{ uri: exercise.imageUrl }}
            style={styles.heroImage}
            contentFit="cover"
            transition={300}
          />
          <LinearGradient
            colors={['rgba(13,15,20,0.2)', 'rgba(13,15,20,0.85)', colors.background]}
            style={styles.imageGradient}
          />

          {/* Top Navigation Bar */}
          <View style={[styles.topNav, { top: safeTopPadding + 8 }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.goBack()}
              style={[styles.backBtn, { backgroundColor: 'rgba(0,0,0,0.6)' }]}
            >
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowTimer(!showTimer)}
              style={[
                styles.timerHeaderBtn,
                { backgroundColor: showTimer ? colors.primary : 'rgba(0,0,0,0.6)' },
              ]}
            >
              <Ionicons
                name="stopwatch"
                size={18}
                color={showTimer ? '#0D0F14' : colors.primary}
              />
              <Text
                style={[
                  styles.timerHeaderBtnText,
                  { color: showTimer ? '#0D0F14' : '#FFFFFF' },
                ]}
              >
                {exercise.restTime}s Timer
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.body}>
          {/* Target Muscle & Name */}
          <View style={styles.titleSection}>
            <View style={styles.badgeRow}>
              <View style={[styles.musclePill, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="fitness" size={13} color={colors.primary} />
                <Text style={[styles.muscleText, { color: colors.primary }]}>
                  {exercise.targetMuscle}
                </Text>
              </View>

              <View style={[styles.equipmentPill, { backgroundColor: colors.surfaceSecondary }]}>
                <Ionicons name="barbell-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.equipmentText, { color: colors.textSecondary }]}>
                  {exercise.equipment}
                </Text>
              </View>
            </View>

            <Text style={[styles.exerciseTitle, { color: colors.text }]}>{exercise.name}</Text>
          </View>

          {/* Key Stats Bar (Sets, Reps, Rest) */}
          <View
            style={[
              styles.statsBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.statColumn}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{exercise.sets}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>SETS</Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: colors.surfaceBorder }]} />

            <View style={styles.statColumn}>
              <Text style={[styles.statValue, { color: colors.text }]}>{exercise.reps}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>REPS / DURATION</Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: colors.surfaceBorder }]} />

            <View style={styles.statColumn}>
              <Text style={[styles.statValue, { color: colors.warning }]}>{exercise.restTime}s</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>REST</Text>
            </View>
          </View>

          {/* Inline Rest Timer if enabled */}
          {showTimer && (
            <View style={{ marginHorizontal: -16 }}>
              <RestTimer
                initialSeconds={exercise.restTime}
                exerciseName={exercise.name}
                onClose={() => setShowTimer(false)}
              />
            </View>
          )}

          {/* Instructions */}
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="list" size={18} color={colors.primary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Step-by-Step Instructions</Text>
            </View>

            {exercise.instructions && exercise.instructions.length > 0 ? (
              exercise.instructions.map((step, idx) => (
                <View key={idx} style={styles.stepRow}>
                  <View style={[styles.stepNumber, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text style={[styles.stepNumText, { color: colors.primary }]}>{idx + 1}</Text>
                  </View>
                  <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step}</Text>
                </View>
              ))
            ) : (
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                Execute with strict form and full range of motion.
              </Text>
            )}
          </View>

          {/* Common Mistakes */}
          {exercise.commonMistakes && exercise.commonMistakes.length > 0 && (
            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardHeader}>
                <Ionicons name="warning-outline" size={18} color={colors.warning} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>Common Mistakes to Avoid</Text>
              </View>

              {exercise.commonMistakes.map((mistake, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Ionicons name="close-circle" size={16} color={colors.danger} style={{ marginTop: 2 }} />
                  <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{mistake}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Safety Tips */}
          {exercise.safetyTips && exercise.safetyTips.length > 0 && (
            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardHeader}>
                <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>Safety & Form Tips</Text>
              </View>

              {exercise.safetyTips.map((tip, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} style={{ marginTop: 2 }} />
                  <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{tip}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Bottom Complete Action Button */}
          <CustomButton
            title={isCompleted ? 'Mark as Incomplete' : 'Mark as Completed'}
            variant={isCompleted ? 'secondary' : 'primary'}
            onPress={handleToggle}
            icon={
              <Ionicons
                name={isCompleted ? 'close-circle' : 'checkmark-circle'}
                size={20}
                color={isCompleted ? colors.danger : '#0D0F14'}
              />
            }
            style={{ marginTop: 12, marginBottom: 24 }}
          />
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
  imageHeader: {
    width: width,
    height: 320,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    ...StyleSheet.absoluteFill,
  },
  topNav: {
    position: 'absolute',
    top: 10,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  timerHeaderBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    paddingHorizontal: 16,
    marginTop: -20,
  },
  titleSection: {
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  musclePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  muscleText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  equipmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  equipmentText: {
    fontSize: 11,
    fontWeight: '600',
  },
  exerciseTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  statColumn: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  infoCard: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});
