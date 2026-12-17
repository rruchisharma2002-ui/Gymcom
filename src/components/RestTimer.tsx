import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/notificationService';

interface RestTimerProps {
  initialSeconds?: number;
  onClose?: () => void;
  exerciseName?: string;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  initialSeconds = 60,
  onClose,
  exerciseName,
}) => {
  const { colors } = useTheme();
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync when initialSeconds changes
  useEffect(() => {
    setTotalSeconds(initialSeconds);
    setSecondsLeft(initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  // Timer logic
  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            Vibration.vibrate([0, 500, 200, 500]);
            notificationService.sendImmediateNotification(
              "Rest Completed! ⏰",
              "Time for your next set! Keep the momentum going."
            );
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, secondsLeft]);

  const toggleStartPause = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(totalSeconds);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  };

  const adjustSeconds = (delta: number) => {
    const next = Math.max(5, secondsLeft + delta);
    setSecondsLeft(next);
    setTotalSeconds(Math.max(totalSeconds, next));
  };

  const setPreset = (sec: number) => {
    setIsRunning(false);
    setTotalSeconds(sec);
    setSecondsLeft(sec);
  };

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  const progress = totalSeconds > 0 ? (secondsLeft / totalSeconds) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* Top Header */}
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <Ionicons name="stopwatch" size={20} color={colors.primary} />
          <Text style={[styles.headerTitle, { color: colors.text }]}>Rest Timer</Text>
        </View>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {exerciseName && (
        <Text style={[styles.exerciseSubtitle, { color: colors.textSecondary }]}>
          For: <Text style={{ color: colors.primary, fontWeight: '700' }}>{exerciseName}</Text>
        </Text>
      )}

      {/* Big Digital Display */}
      <View style={styles.displayContainer}>
        <Text
          style={[
            styles.timerDigits,
            { color: secondsLeft === 0 ? colors.success : colors.text },
          ]}
        >
          {formatTime(secondsLeft)}
        </Text>

        {/* Progress line */}
        <View style={[styles.trackBar, { backgroundColor: colors.surfaceSecondary }]}>
          <View
            style={[
              styles.fillBar,
              {
                width: `${progress}%`,
                backgroundColor: secondsLeft <= 5 ? colors.warning : colors.primary,
              },
            ]}
          />
        </View>
      </View>

      {/* Adjust Buttons (+15s / -15s) */}
      <View style={styles.adjustRow}>
        <TouchableOpacity
          onPress={() => adjustSeconds(-15)}
          style={[styles.adjustBtn, { backgroundColor: colors.surfaceSecondary }]}
        >
          <Text style={[styles.adjustText, { color: colors.text }]}>-15s</Text>
        </TouchableOpacity>

        {/* Presets */}
        {[30, 60, 90].map((preset) => (
          <TouchableOpacity
            key={preset}
            onPress={() => setPreset(preset)}
            style={[
              styles.presetBtn,
              {
                backgroundColor:
                  totalSeconds === preset && !isRunning
                    ? colors.primaryMuted
                    : colors.surfaceSecondary,
                borderColor:
                  totalSeconds === preset && !isRunning ? colors.primary : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.presetText,
                {
                  color:
                    totalSeconds === preset && !isRunning ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {preset}s
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={() => adjustSeconds(15)}
          style={[styles.adjustBtn, { backgroundColor: colors.surfaceSecondary }]}
        >
          <Text style={[styles.adjustText, { color: colors.text }]}>+15s</Text>
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          onPress={resetTimer}
          style={[styles.controlSecondary, { backgroundColor: colors.surfaceSecondary }]}
        >
          <Ionicons name="refresh" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={toggleStartPause}
          style={[
            styles.playButton,
            { backgroundColor: isRunning ? colors.warning : colors.primary },
          ]}
        >
          <Ionicons
            name={isRunning ? 'pause' : 'play'}
            size={24}
            color="#0D0F14"
            style={{ marginLeft: isRunning ? 0 : 3 }}
          />
          <Text style={styles.playButtonText}>{isRunning ? 'Pause' : 'Start Rest'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  exerciseSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  closeBtn: {
    padding: 4,
  },
  displayContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  timerDigits: {
    fontSize: 46,
    fontWeight: '900',
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  trackBar: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  fillBar: {
    height: '100%',
    borderRadius: 3,
  },
  adjustRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 6,
  },
  adjustBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  adjustText: {
    fontSize: 12,
    fontWeight: '700',
  },
  presetBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  controlSecondary: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0D0F14',
  },
});
