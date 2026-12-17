import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { StreakBadge } from './StreakBadge';
import { getFormattedDisplayDate, getGreeting } from '../utils/dateUtils';

interface WorkoutHeaderProps {
  onProfilePress?: () => void;
}

export const WorkoutHeader: React.FC<WorkoutHeaderProps> = ({ onProfilePress }) => {
  const { colors } = useTheme();
  const { profile, streak } = useWorkout();

  const greeting = getGreeting();
  const displayDate = getFormattedDisplayDate(new Date());

  return (
    <View style={styles.headerContainer}>
      <View style={styles.leftCol}>
        <Text style={[styles.greeting, { color: colors.textSecondary }]}>
          {greeting}, <Text style={[styles.userName, { color: colors.text }]}>{profile.name.split(' ')[0]}</Text> 👋
        </Text>
        <Text style={[styles.dateText, { color: colors.textMuted }]}>{displayDate}</Text>
      </View>

      <View style={styles.rightCol}>
        <StreakBadge streak={streak} />
        {profile.avatarUrl ? (
          <TouchableOpacity activeOpacity={0.8} onPress={onProfilePress} style={styles.avatarWrapper}>
            <Image
              source={{ uri: profile.avatarUrl }}
              style={[styles.avatar, { borderColor: colors.primary }]}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  leftCol: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '500',
  },
  userName: {
    fontWeight: '800',
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarWrapper: {
    marginLeft: 4,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
  },
});
