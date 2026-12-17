import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface StreakBadgeProps {
  streak: number;
}

export const StreakBadge: React.FC<StreakBadgeProps> = ({ streak }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.badge, { backgroundColor: colors.surfaceSecondary, borderColor: colors.surfaceBorder }]}>
      <Ionicons name="flame" size={18} color="#FF9500" />
      <Text style={[styles.text, { color: colors.text }]}>
        <Text style={{ fontWeight: '800', color: colors.primary }}>{streak}</Text> {streak === 1 ? 'day' : 'days'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
});
