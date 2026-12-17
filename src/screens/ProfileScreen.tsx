import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  Alert,
  StatusBar as RNStatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { CustomButton } from '../components/CustomButton';
import { DayOfWeek, UserProfile } from '../types';
import { storageService } from '../services/storageService';

const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

const PRESET_AVATARS = [
  { id: '1', label: 'Male Athlete', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80' },
  { id: '2', label: 'Female Athlete', url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=500&q=80' },
  { id: '3', label: 'Bodybuilder', url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=500&q=80' },
  { id: '4', label: 'Powerlifter', url: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=500&q=80' },
  { id: '5', label: 'Runner', url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=500&q=80' },
  { id: '6', label: 'Gym Pro', url: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=500&q=80' },
];

export const ProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { mode, toggleTheme, colors } = useTheme();
  const {
    profile,
    updateProfile,
    weightHistory,
    addWeightEntry,
    waterIntakeMl,
    addWaterIntake,
    resetWaterIntake,
    reminderSettings,
    updateReminderSettings,
    refreshData,
  } = useWorkout();

  const safeTopPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? (RNStatusBar.currentHeight || 24) : 0
  );

  // Edit Profile Modal
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editAge, setEditAge] = useState(String(profile.age));
  const [editHeight, setEditHeight] = useState(String(profile.height));
  const [editWeight, setEditWeight] = useState(String(profile.weight));
  const [editTargetWeight, setEditTargetWeight] = useState(String(profile.targetWeight));
  const [editGoal, setEditGoal] = useState(profile.fitnessGoal);

  // Avatar Picker Modal
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  // Weight Log Modal
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState(String(profile.weight));

  const handlePickFromGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to select a profile picture.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        await updateProfile({ ...profile, avatarUrl: selectedUri });
        setAvatarModalVisible(false);
      }
    } catch (e) {
      console.warn('Error selecting image from gallery:', e);
    }
  };

  const handleSelectPresetAvatar = async (url: string) => {
    await updateProfile({ ...profile, avatarUrl: url });
    setAvatarModalVisible(false);
  };

  const handleSaveCustomAvatarUrl = async () => {
    if (customAvatarUrl.trim()) {
      await updateProfile({ ...profile, avatarUrl: customAvatarUrl.trim() });
      setCustomAvatarUrl('');
      setAvatarModalVisible(false);
    }
  };

  const handleSaveProfile = async () => {
    const updated: UserProfile = {
      ...profile,
      name: editName.trim() || profile.name,
      age: parseInt(editAge, 10) || profile.age,
      height: parseFloat(editHeight) || profile.height,
      weight: parseFloat(editWeight) || profile.weight,
      targetWeight: parseFloat(editTargetWeight) || profile.targetWeight,
      fitnessGoal: editGoal as any,
    };
    await updateProfile(updated);
    setProfileModalVisible(false);
  };

  const handleSaveWeight = async () => {
    const val = parseFloat(newWeightInput);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Invalid', 'Please enter a valid weight.');
      return;
    }
    await addWeightEntry(val);
    setWeightModalVisible(false);
  };

  const handleToggleReminderDay = async (day: DayOfWeek) => {
    const currentDays = new Set(reminderSettings.days);
    if (currentDays.has(day)) {
      currentDays.delete(day);
    } else {
      currentDays.add(day);
    }
    await updateReminderSettings({
      ...reminderSettings,
      days: Array.from(currentDays),
    });
  };

  const handleToggleReminderEnabled = async (val: boolean) => {
    await updateReminderSettings({
      ...reminderSettings,
      enabled: val,
    });
  };

  const handleResetAllData = () => {
    Alert.alert(
      'Reset All Gym Data?',
      'This will erase all workout completion logs, weight history and restore default settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            await storageService.clearAllData();
            await refreshData();
            Alert.alert('Reset Complete', 'App data has been reset to defaults.');
          },
        },
      ]
    );
  };

  const waterProgress = Math.min(
    100,
    Math.round((waterIntakeMl / profile.dailyWaterGoalMl) * 100)
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: safeTopPadding }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Profile & Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Personal fitness stats, hydration & preferences
          </Text>
        </View>

        {/* User Card with Avatar Tap */}
        <View style={[styles.userCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.userMainRow}>
            {/* Avatar with Camera badge */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setAvatarModalVisible(true)}
              style={styles.avatarContainer}
            >
              <Image
                source={{ uri: profile.avatarUrl || PRESET_AVATARS[0].url }}
                style={[styles.avatar, { borderColor: colors.primary }]}
              />
              <View style={[styles.cameraBadge, { backgroundColor: colors.primary }]}>
                <Ionicons name="camera" size={13} color="#0D0F14" />
              </View>
            </TouchableOpacity>

            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>{profile.name}</Text>
              <Text style={[styles.userGoal, { color: colors.primary }]}>{profile.fitnessGoal}</Text>
              <Text style={[styles.userLevel, { color: colors.textSecondary }]}>
                {profile.experienceLevel} • {profile.age} yrs
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                setEditName(profile.name);
                setEditAge(String(profile.age));
                setEditHeight(String(profile.height));
                setEditWeight(String(profile.weight));
                setEditTargetWeight(String(profile.targetWeight));
                setEditGoal(profile.fitnessGoal);
                setProfileModalVisible(true);
              }}
              style={[styles.editBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="pencil" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Quick Metrics (Height, Weight, Target) */}
          <View style={[styles.metricsRow, { borderTopColor: colors.surfaceBorder }]}>
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: colors.text }]}>{profile.height} cm</Text>
              <Text style={[styles.metricLbl, { color: colors.textSecondary }]}>HEIGHT</Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.surfaceBorder }]} />
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>{profile.weight} kg</Text>
              <Text style={[styles.metricLbl, { color: colors.textSecondary }]}>CURRENT</Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.surfaceBorder }]} />
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: colors.text }]}>{profile.targetWeight} kg</Text>
              <Text style={[styles.metricLbl, { color: colors.textSecondary }]}>TARGET</Text>
            </View>
          </View>
        </View>

        {/* Water Intake Tracker */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(10, 132, 255, 0.15)' }]}>
                <Ionicons name="water" size={18} color="#0A84FF" />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Water Intake</Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  {waterIntakeMl} ml of {profile.dailyWaterGoalMl} ml goal ({waterProgress}%)
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={resetWaterIntake} style={styles.resetSmallBtn}>
              <Ionicons name="refresh" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.waterTrack, { backgroundColor: colors.surfaceSecondary }]}>
            <View style={[styles.waterFill, { width: `${waterProgress}%`, backgroundColor: '#0A84FF' }]} />
          </View>

          <View style={styles.quickAddRow}>
            <TouchableOpacity
              onPress={() => addWaterIntake(250)}
              style={[styles.waterAddBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="add" size={14} color="#0A84FF" />
              <Text style={[styles.waterAddText, { color: colors.text }]}>+250 ml (1 glass)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => addWaterIntake(500)}
              style={[styles.waterAddBtn, { backgroundColor: colors.surfaceSecondary }]}
            >
              <Ionicons name="add" size={14} color="#0A84FF" />
              <Text style={[styles.waterAddText, { color: colors.text }]}>+500 ml (Bottle)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Weight Tracker Section */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.iconBox, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="speedometer" size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Weight Progress</Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Goal: {profile.targetWeight} kg • Current: {profile.weight} kg
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                setNewWeightInput(String(profile.weight));
                setWeightModalVisible(true);
              }}
              style={[styles.logWeightBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="add" size={16} color="#0D0F14" />
              <Text style={styles.logWeightBtnText}>Log Weight</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weightHistoryList}>
            {weightHistory.slice(-4).reverse().map((entry) => (
              <View key={entry.id} style={[styles.weightItem, { borderBottomColor: colors.surfaceBorder }]}>
                <Text style={[styles.weightDate, { color: colors.textSecondary }]}>{entry.date}</Text>
                <Text style={[styles.weightValue, { color: colors.text }]}>
                  {entry.weight} <Text style={{ fontSize: 11, color: colors.textSecondary }}>kg</Text>
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Workout Reminders Setting */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255, 149, 0, 0.15)' }]}>
                <Ionicons name="notifications" size={18} color="#FF9500" />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Workout Reminders</Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Local alarm at 07:30 AM
                </Text>
              </View>
            </View>

            <Switch
              value={reminderSettings.enabled}
              onValueChange={handleToggleReminderEnabled}
              trackColor={{ false: colors.surfaceBorder, true: colors.primary }}
              thumbColor={reminderSettings.enabled ? '#0D0F14' : '#FFFFFF'}
            />
          </View>

          {reminderSettings.enabled && (
            <View style={styles.reminderDaysRow}>
              {DAYS_OF_WEEK.map((d) => {
                const isActive = reminderSettings.days.includes(d);
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => handleToggleReminderDay(d)}
                    style={[
                      styles.reminderDayChip,
                      {
                        backgroundColor: isActive ? colors.primary : colors.surfaceSecondary,
                        borderColor: isActive ? colors.primary : colors.surfaceBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.reminderDayText,
                        { color: isActive ? '#0D0F14' : colors.textSecondary, fontWeight: isActive ? '800' : '600' },
                      ]}
                    >
                      {d.slice(0, 1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* App Appearance & Reset Settings */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingItemRow}>
            <View style={styles.settingItemLeft}>
              <Ionicons name={mode === 'dark' ? 'moon' : 'sunny'} size={20} color={colors.primary} />
              <Text style={[styles.settingItemText, { color: colors.text }]}>Dark Theme</Text>
            </View>
            <Switch
              value={mode === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.surfaceBorder, true: colors.primary }}
              thumbColor={mode === 'dark' ? '#0D0F14' : '#FFFFFF'}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleResetAllData}
            style={[styles.dangerRow, { borderTopColor: colors.surfaceBorder }]}
          >
            <View style={styles.settingItemLeft}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
              <Text style={[styles.settingItemText, { color: colors.danger }]}>Clear All App Data</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Profile Image / Avatar Picker Modal */}
      <Modal visible={avatarModalVisible} transparent animationType="slide" onRequestClose={() => setAvatarModalVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Change Profile Picture</Text>
              <TouchableOpacity onPress={() => setAvatarModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Choose from gallery button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handlePickFromGallery}
              style={[styles.galleryPickBtn, { backgroundColor: colors.surfaceSecondary, borderColor: colors.surfaceBorder }]}
            >
              <Ionicons name="images" size={20} color={colors.primary} />
              <Text style={[styles.galleryPickBtnText, { color: colors.text }]}>
                Choose from Device Photos
              </Text>
            </TouchableOpacity>

            <Text style={[styles.presetTitle, { color: colors.textSecondary }]}>
              Or select a Fitness Avatar:
            </Text>

            {/* Preset Avatars Grid */}
            <View style={styles.presetsGrid}>
              {PRESET_AVATARS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectPresetAvatar(item.url)}
                  style={[
                    styles.presetAvatarWrapper,
                    profile.avatarUrl === item.url && { borderColor: colors.primary, borderWidth: 2 },
                  ]}
                >
                  <Image source={{ uri: item.url }} style={styles.presetAvatarImage} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Custom URL Input */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary, marginTop: 14 }]}>
              Or Paste Image URL:
            </Text>
            <View style={styles.urlInputRow}>
              <TextInput
                style={[
                  styles.input,
                  { flex: 1, backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder, marginBottom: 0 },
                ]}
                placeholder="https://..."
                placeholderTextColor={colors.textMuted}
                value={customAvatarUrl}
                onChangeText={setCustomAvatarUrl}
              />
              <TouchableOpacity
                onPress={handleSaveCustomAvatarUrl}
                style={[styles.urlSaveBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ fontWeight: '800', color: '#0D0F14' }}>Set</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal visible={profileModalVisible} transparent animationType="slide" onRequestClose={() => setProfileModalVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Fitness Profile</Text>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Full Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
              value={editName}
              onChangeText={setEditName}
            />

            <View style={styles.inputsRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Age</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={editAge}
                  onChangeText={setEditAge}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Height (cm)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={editHeight}
                  onChangeText={setEditHeight}
                />
              </View>
            </View>

            <View style={styles.inputsRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Current Wt (kg)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={editWeight}
                  onChangeText={setEditWeight}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Target Wt (kg)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder }]}
                  keyboardType="numeric"
                  value={editTargetWeight}
                  onChangeText={setEditTargetWeight}
                />
              </View>
            </View>

            <View style={styles.modalBtnRow}>
              <CustomButton
                title="Cancel"
                variant="secondary"
                onPress={() => setProfileModalVisible(false)}
                style={{ flex: 1 }}
              />
              <CustomButton
                title="Save Changes"
                onPress={handleSaveProfile}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Log Weight Modal */}
      <Modal visible={weightModalVisible} transparent animationType="fade" onRequestClose={() => setWeightModalVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Today's Weight</Text>

            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Weight in kg</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.surfaceBorder, fontSize: 18, fontWeight: '700' }]}
              keyboardType="decimal-pad"
              value={newWeightInput}
              onChangeText={setNewWeightInput}
              autoFocus
            />

            <View style={styles.modalBtnRow}>
              <CustomButton
                title="Cancel"
                variant="secondary"
                onPress={() => setWeightModalVisible(false)}
                style={{ flex: 1 }}
              />
              <CustomButton
                title="Log Weight"
                onPress={handleSaveWeight}
                style={{ flex: 1 }}
              />
            </View>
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
  userCard: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
  },
  userMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#0D0F14',
  },
  userInfo: {
    flex: 1,
    paddingHorizontal: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
  },
  userGoal: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  userLevel: {
    fontSize: 12,
    marginTop: 2,
  },
  editBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  metricCol: {
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  metricLbl: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 24,
  },
  sectionCard: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  resetSmallBtn: {
    padding: 6,
  },
  waterTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 14,
    marginBottom: 12,
  },
  waterFill: {
    height: '100%',
    borderRadius: 4,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 10,
  },
  waterAddBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 12,
  },
  waterAddText: {
    fontSize: 12,
    fontWeight: '700',
  },
  logWeightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  logWeightBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0D0F14',
  },
  weightHistoryList: {
    marginTop: 12,
  },
  weightItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  weightDate: {
    fontSize: 13,
  },
  weightValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  reminderDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  reminderDayChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderDayText: {
    fontSize: 13,
  },
  settingItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
  dangerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  galleryPickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  galleryPickBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  presetTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  presetAvatarWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
  },
  presetAvatarImage: {
    width: '100%',
    height: '100%',
  },
  urlInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  urlSaveBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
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
  inputsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
});
