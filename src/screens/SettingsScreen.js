import React from 'react';
import { View, Text, ScrollView, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const SETTING_ROWS = [
  {
    key: 'pushNotifications',
    title: 'Push Notifications',
    subtitle: 'Alerts for new high-paying ad campaigns',
    icon: 'notifications-outline',
  },
  {
    key: 'dailyReminder',
    title: 'Daily Streak Reminder',
    subtitle: 'Get reminded before your daily streak resets',
    icon: 'alarm-outline',
  },
  {
    key: 'autoPlayAds',
    title: 'Auto-Play Video Ads',
    subtitle: 'Automatically play video when viewing Reels',
    icon: 'play-circle-outline',
  },
  {
    key: 'wifiOnlyVideo',
    title: 'Stream HD on Wi-Fi Only',
    subtitle: 'Save mobile data while watching video ads',
    icon: 'wifi-outline',
  },
];

export default function SettingsScreen({ navigation }) {
  const { user, settings, updateUserSettings, backendConnected } = useApp();
  const { isDark, colors, type, setThemeMode } = useTheme();

  const initials = (user?.name || 'RS')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={[colors.topGlow, colors.bg]}
        style={styles.topGlow}
        pointerEvents="none"
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Standard Profile Summary Row */}
        <TouchableOpacity
          style={[
            styles.profileSummary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('EditProfile')}
        >
          <LinearGradient colors={colors.brandGradient} style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </LinearGradient>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={[type.h2, { fontSize: 15.5 }]} numberOfLines={1}>
              {user?.name || 'Rahul Sharma'}
            </Text>
            <Text style={type.caption} numberOfLines={1}>
              {user?.upiId || user?.email}
            </Text>
          </View>
          <Text style={[styles.editLink, { color: colors.primary }]}>Edit</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <Text style={[type.caption, styles.groupTitle]}>Appearance</Text>
        <View
          style={[
            styles.groupCard,
            { backgroundColor: colors.surface, borderColor: colors.border, padding: spacing.md },
          ]}
        >
          <View style={styles.themeRow}>
            <View style={{ flex: 1 }}>
              <Text style={[type.h2, { fontSize: 15 }]}>App Theme</Text>
              <Text style={[type.caption, { marginTop: 2 }]}>
                Choose Light or Dark appearance
              </Text>
            </View>
            <View
              style={[
                styles.themeSeg,
                { backgroundColor: colors.bg, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                style={[styles.segBtn, !isDark && { backgroundColor: colors.primary }]}
                onPress={() => setThemeMode('light')}
              >
                <Ionicons
                  name="sunny"
                  size={14}
                  color={!isDark ? colors.onAccent : colors.textMuted}
                />
                <Text
                  style={[
                    styles.segText,
                    { color: !isDark ? colors.onAccent : colors.textMuted },
                  ]}
                >
                  Light
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.segBtn, isDark && { backgroundColor: colors.primary }]}
                onPress={() => setThemeMode('dark')}
              >
                <Ionicons
                  name="moon"
                  size={14}
                  color={isDark ? colors.onAccent : colors.textMuted}
                />
                <Text
                  style={[
                    styles.segText,
                    { color: isDark ? colors.onAccent : colors.textMuted },
                  ]}
                >
                  Dark
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Text style={[type.caption, styles.groupTitle]}>Preferences</Text>
        <View
          style={[
            styles.groupCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {SETTING_ROWS.map((row, idx) => (
            <View
              key={row.key}
              style={[
                styles.row,
                idx < SETTING_ROWS.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name={row.icon} size={19} color={colors.primary} />
              </View>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <Text style={[type.h2, { fontSize: 15 }]}>{row.title}</Text>
                <Text style={[type.caption, { marginTop: 2 }]}>{row.subtitle}</Text>
              </View>
              <Switch
                value={!!settings?.[row.key]}
                onValueChange={(val) => updateUserSettings({ [row.key]: val })}
                trackColor={{ false: colors.border, true: colors.primarySoft }}
                thumbColor={settings?.[row.key] ? colors.primary : colors.textMuted}
              />
            </View>
          ))}
        </View>

        <Text style={[type.caption, styles.groupTitle]}>System & Security</Text>
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.infoRow,
              {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                paddingBottom: spacing.sm + 4,
              },
            ]}
          >
            <Text style={type.body}>Server Sync</Text>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: backendConnected ? colors.success + '1A' : colors.primarySoft },
              ]}
            >
              <Text
                style={{
                  color: backendConnected ? colors.success : colors.primary,
                  fontWeight: '700',
                  fontSize: 12,
                }}
              >
                {backendConnected ? 'Connected' : 'Offline Mode'}
              </Text>
            </View>
          </View>
          <View style={[styles.infoRow, { paddingTop: spacing.sm + 4 }]}>
            <Text style={type.body}>App Version</Text>
            <Text style={[type.h2, { fontSize: 14.5 }]}>1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  profileSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  editLink: { fontSize: 13, fontWeight: '700', marginRight: 2 },
  groupTitle: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  groupCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeSeg: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 3,
    marginLeft: spacing.sm,
  },
  segBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  segText: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  infoCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
