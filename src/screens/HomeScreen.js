import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AutoBanner from '../components/AutoBanner';
import StatCard from '../components/StatCard';
import CategoryGrid from '../components/CategoryGrid';
import OfferSlider from '../components/OfferSlider';
import NotificationsModal from '../components/NotificationsModal';
import { HomeSkeleton } from '../components/Skeleton';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const {
    loading,
    wallet,
    banners,
    offers,
    categories,
    todaysEarning,
    totalAdsWatched,
    totalHoursWatched,
    notifications,
    unreadCount,
    refreshFromBackend,
    markNotificationRead,
    markAllNotificationsRead,
    clearAllNotifications,
  } = useApp();
  const { isDark, colors, type, toggleTheme } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshFromBackend({ showSkeleton: true });
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <LinearGradient
        colors={[colors.topGlow, colors.bg]}
        style={styles.topGlow}
        pointerEvents="none"
      />

      {loading ? (
        <HomeSkeleton />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.teal}
            />
          }
        >
          <View style={styles.header}>
            <View style={styles.brandLeft}>
              <LinearGradient
                colors={colors.brandGradient}
                style={styles.logoMark}
              >
                <Ionicons name="play" size={16} color="#FFFFFF" />
              </LinearGradient>
              <View style={{ marginLeft: spacing.sm + 2 }}>
                <Text style={type.h1}>AdEarn</Text>
                <Text style={[type.caption, { color: colors.textSecondary, marginTop: 1 }]}>
                  Watch & Earn Rewards
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <TouchableOpacity
                style={[
                  styles.walletChip,
                  {
                    backgroundColor: colors.success + '18',
                    borderColor: colors.success + '44',
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Wallet')}
              >
                <Ionicons name="wallet" size={14} color={colors.success} />
                <Text style={[styles.walletChipText, { color: colors.success }]}>₹{wallet}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.iconBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                activeOpacity={0.8}
                onPress={toggleTheme}
              >
                <Ionicons
                  name={isDark ? 'sunny-outline' : 'moon-outline'}
                  size={18}
                  color={colors.primary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    marginLeft: spacing.xs + 2,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => setNotifOpen(true)}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
                {unreadCount > 0 && (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: colors.danger, borderColor: colors.bg },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <AutoBanner screenKey="home" />

          <View style={styles.sectionHeader}>
            <Text style={type.h2}>Your performance</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Performance')}>
              <Text style={[type.caption, { color: colors.primary, fontWeight: '700' }]}>
                Details →
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statsRow}>
            <StatCard icon="time-outline" label="Hours watched" value={totalHoursWatched.toFixed(1)} />
            <StatCard icon="play-circle-outline" label="Total ads" value={totalAdsWatched} />
            <StatCard icon="wallet-outline" label="Today's earn" value={`₹${todaysEarning}`} isMoney />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={type.h2}>Upcoming offers</Text>
            <Text style={[type.caption, { color: colors.teal }]}>Swipe →</Text>
          </View>
          <OfferSlider data={offers} />

          <Text style={[type.h2, styles.sectionTitle]}>Explore categories</Text>
          <CategoryGrid
            data={categories}
            onPress={(cat) => navigation.navigate('Ads', { category: cat.name })}
          />
        </ScrollView>
      )}

      <NotificationsModal
        visible={notifOpen}
        notifications={notifications}
        unreadCount={unreadCount}
        onClose={() => setNotifOpen(false)}
        onMarkRead={markNotificationRead}
        onReadAll={markAllNotificationsRead}
        onClearAll={clearAllNotifications}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  content: { padding: spacing.md, paddingBottom: 112 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: spacing.xs + 2,
  },
  walletChipText: {
    fontWeight: '800',
    fontSize: 12.5,
    marginLeft: 4,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  statsRow: { flexDirection: 'row', marginHorizontal: -4 },
});
