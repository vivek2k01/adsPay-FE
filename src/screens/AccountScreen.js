import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AutoBanner from '../components/AutoBanner';
import { AccountSkeleton } from '../components/Skeleton';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const MENU_ITEMS = [
  { id: 'vouchers', label: 'Gift Vouchers', subtitle: 'Scratch cards & brand rewards', icon: 'gift-outline', route: 'Vouchers' },
  { id: 'savedVouchers', label: 'Saved Vouchers', subtitle: 'Saved deals with expiry timer', icon: 'bookmark-outline', route: 'SavedVouchers' },
  { id: 'wallet', label: 'Wallet & Payouts', subtitle: 'UPI withdrawals & ledger', icon: 'wallet-outline', route: 'Wallet' },
  { id: 'performance', label: 'Performance', subtitle: 'Watch streak & analytics', icon: 'stats-chart-outline', route: 'Performance' },
  { id: 'settings', label: 'Settings', subtitle: 'Theme, alerts & playback', icon: 'settings-outline', route: 'Settings' },
  { id: 'support', label: 'Support & Help', subtitle: 'FAQs & help tickets', icon: 'help-circle-outline', route: 'Support' },
];

export default function AccountScreen({ navigation }) {
  const {
    loading,
    user,
    wallet,
    streakDays,
    vouchers,
    savedVouchers,
    accountBanners,
    logout,
    showModal,
    refreshFromBackend,
  } = useApp();
  const hiddenVoucherCount = vouchers.filter((v) => !v.scratched).length;
  const { isDark, colors, type, toggleTheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const initials = (user?.name || 'RS')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshFromBackend({ showSkeleton: true });
    setRefreshing(false);
  };

  const onLogout = () => {
    showModal({
      title: 'Log out',
      message: 'Are you sure you want to log out of your AdEarn account?',
      tone: 'danger',
      icon: 'log-out-outline',
      cancelText: 'Cancel',
      confirmText: 'Log out',
      onConfirm: logout,
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <LinearGradient
        colors={[colors.topGlow, colors.bg]}
        style={styles.topGlow}
        pointerEvents="none"
      />

      {loading ? (
        <AccountSkeleton />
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
          <View style={styles.headerRow}>
            <Text style={type.display}>Account</Text>

            <View style={styles.headerRight}>
              <TouchableOpacity
                style={[
                  styles.themeBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                onPress={toggleTheme}
              >
                <Ionicons
                  name={isDark ? 'sunny-outline' : 'moon-outline'}
                  size={17}
                  color={colors.primary}
                />
              </TouchableOpacity>

              <View
                style={[
                  styles.streakChip,
                  { backgroundColor: colors.primarySoft, borderColor: colors.primary + '44' },
                ]}
              >
                <Ionicons name="flame" size={14} color={colors.primary} />
                <Text style={[styles.streakText, { color: colors.primary }]}>{streakDays}d streak</Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.profileCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <LinearGradient
              colors={colors.brandGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initials}</Text>
            </LinearGradient>

            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <View style={styles.nameRow}>
                <Text style={type.h1} numberOfLines={1}>{user?.name || 'Rahul Sharma'}</Text>
                <Ionicons name="checkmark-circle" size={16} color={colors.primary} style={{ marginLeft: 5 }} />
              </View>
              <Text style={[type.body, { fontSize: 13 }]} numberOfLines={1}>
                {user?.email || 'rahul.sharma@email.com'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.editBtn,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary + '33' },
              ]}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Ionicons name="create-outline" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <LinearGradient
            colors={colors.brandGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.walletCard, { borderColor: colors.primary + '66' }]}
          >
            <View style={styles.walletTop}>
              <Text style={styles.walletLabel}>ADEARN WALLET BALANCE</Text>
              <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
            </View>

            <Text style={styles.walletAmount}>₹{wallet}</Text>

            <View style={styles.walletActions}>
              <TouchableOpacity
                style={styles.withdrawBtn}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Wallet')}
              >
                <Ionicons name="arrow-up-circle" size={16} color="#0F172A" />
                <Text style={styles.withdrawText}>Withdraw</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.historyBtn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Wallet')}
              >
                <Ionicons name="receipt-outline" size={15} color="#FFFFFF" />
                <Text style={styles.historyText}>Transactions</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          <View style={{ marginTop: spacing.md }}>
            <AutoBanner screenKey="account" height={126} />
          </View>

          <View
            style={[
              styles.menuCard,
              { backgroundColor: colors.surface, borderColor: colors.glassBorder },
            ]}
          >
            {MENU_ITEMS.map((item, idx) => {
              let badgeText = null;
              let badgeTone = colors.primary;
              if (item.id === 'vouchers' && hiddenVoucherCount > 0) {
                badgeText = `${hiddenVoucherCount} hidden`;
              } else if (item.id === 'savedVouchers') {
                badgeText = `${savedVouchers.length} saved`;
                badgeTone = savedVouchers.length > 0 ? colors.success : colors.textMuted;
              }

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.menuRow,
                    idx < MENU_ITEMS.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.glassBorder,
                    },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate(item.route)}
                >
                  <View style={[styles.menuIconWrap, { backgroundColor: colors.primarySoft }]}>
                    <Ionicons name={item.icon} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.h2, { fontSize: 15 }]}>{item.label}</Text>
                    <Text style={type.caption}>{item.subtitle}</Text>
                  </View>
                  {badgeText ? (
                    <View
                      style={[
                        styles.menuBadge,
                        { backgroundColor: badgeTone + '18' },
                      ]}
                    >
                      <Text style={[styles.menuBadgeText, { color: badgeTone }]}>
                        {badgeText}
                      </Text>
                    </View>
                  ) : null}
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.logoutBtn,
              {
                backgroundColor: colors.danger + '12',
                borderColor: colors.danger + '66',
              },
            ]}
            activeOpacity={0.8}
            onPress={onLogout}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>Log out</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs + 2,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 4,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    marginTop: spacing.md,
  },
  walletTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  walletAmount: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 4,
  },
  walletActions: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  withdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  withdrawText: {
    fontWeight: '800',
    color: '#0F172A',
    marginLeft: 6,
    fontSize: 13,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  historyText: {
    fontWeight: '700',
    color: '#F7F9FD',
    marginLeft: 6,
    fontSize: 13,
  },
  menuCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  menuBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginRight: spacing.xs + 2,
  },
  menuBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  logoutText: { fontWeight: '800', marginLeft: spacing.sm },
});
