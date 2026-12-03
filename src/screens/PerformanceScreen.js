import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ListSkeleton } from '../components/Skeleton';
import { useApp, useTheme } from '../context/AppContext';
import { api } from '../utils/api';
import { radius, spacing } from '../constants/theme';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const CATEGORY_ICONS = {
  Finance: 'cash-outline',
  Tech: 'laptop-outline',
  'Skin Care': 'sparkles-outline',
  Education: 'school-outline',
  Other: 'apps-outline',
};

export default function PerformanceScreen() {
  const { totalHoursWatched, totalAdsWatched, todaysEarning, streakDays } = useApp();
  const { colors, type } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getPerformance()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summary = data?.summary || {
    totalHoursWatched,
    totalAdsWatched,
    todaysEarning,
    streakDays,
    avgRewardPerAd: 3,
  };
  const breakdown = data?.categoryBreakdown || [];
  const totalBreakdownAds = Math.max(1, breakdown.reduce((s, b) => s + b.adsWatched, 0));
  const maxAds = Math.max(1, ...breakdown.map((b) => b.adsWatched));

  const kpis = [
    {
      label: 'Hours Watched',
      value: `${Number(summary.totalHoursWatched).toFixed(1)}h`,
      icon: 'time-outline',
      isMoney: false,
    },
    {
      label: 'Ads Completed',
      value: String(summary.totalAdsWatched),
      icon: 'play-circle-outline',
      isMoney: false,
    },
    {
      label: "Today's Earning",
      value: `₹${summary.todaysEarning}`,
      icon: 'wallet-outline',
      isMoney: true,
    },
    {
      label: 'Avg Reward / Ad',
      value: `₹${summary.avgRewardPerAd}`,
      icon: 'trending-up-outline',
      isMoney: true,
    },
  ];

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
        {/* 7-Day Streak Hero Card */}
        <LinearGradient
          colors={colors.brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.streakBanner}
        >
          <View style={styles.streakTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.streakTag}>WEEKLY BONUS TRACKER</Text>
              <Text style={styles.streakTitle}>{summary.streakDays}-Day Watch Streak</Text>
              <Text style={styles.streakSub}>
                Complete {Math.max(0, 7 - summary.streakDays)} more days to unlock ₹100 bonus
              </Text>
            </View>
            <View style={styles.bonusPill}>
              <Text style={styles.bonusPillText}>₹100</Text>
            </View>
          </View>

          <View style={styles.weekRow}>
            {WEEK_DAYS.map((day, idx) => {
              const done = idx < summary.streakDays;
              return (
                <View key={idx} style={styles.dayItem}>
                  <View style={[styles.dayCircle, done && styles.dayCircleDone]}>
                    {done ? (
                      <Ionicons name="checkmark" size={14} color="#0F172A" />
                    ) : (
                      <Text style={styles.dayDotText}>{idx + 1}</Text>
                    )}
                  </View>
                  <Text style={styles.dayLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </LinearGradient>

        {/* Standard 2x2 KPI Cards with Icons */}
        <Text style={[type.h2, styles.sectionTitle]}>Key Metrics</Text>
        <View style={styles.grid}>
          {kpis.map((k) => {
            const accent = k.isMoney ? colors.success : colors.primary;
            return (
              <View
                key={k.label}
                style={[
                  styles.tile,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={[styles.kpiIcon, { backgroundColor: accent + '16' }]}>
                  <Ionicons name={k.icon} size={18} color={accent} />
                </View>
                <Text style={[type.numeric, { color: k.isMoney ? colors.success : colors.textPrimary, marginTop: 10 }]}>
                  {k.value}
                </Text>
                <Text style={[type.caption, { marginTop: 2 }]}>{k.label}</Text>
              </View>
            );
          })}
        </View>

        <Text style={[type.h2, styles.sectionTitle]}>Category Breakdown</Text>
        {loading && breakdown.length === 0 ? (
          <ListSkeleton rows={4} rowHeight={48} />
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {breakdown.map((item, idx) => {
              const pct = Math.round((item.adsWatched / maxAds) * 100);
              const share = Math.round((item.adsWatched / totalBreakdownAds) * 100);
              return (
                <View
                  key={item.category}
                  style={[
                    styles.barItem,
                    idx < breakdown.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                      paddingBottom: spacing.md,
                    },
                  ]}
                >
                  <View style={styles.barHeader}>
                    <View style={styles.catLeft}>
                      <View style={[styles.catIcon, { backgroundColor: colors.primarySoft }]}>
                        <Ionicons
                          name={CATEGORY_ICONS[item.category] || 'apps-outline'}
                          size={16}
                          color={colors.primary}
                        />
                      </View>
                      <View>
                        <Text style={[styles.barLabel, { color: colors.textPrimary }]}>
                          {item.category}
                        </Text>
                        <Text style={type.caption}>{item.adsWatched} ads ({share}%)</Text>
                      </View>
                    </View>
                    <Text style={[styles.earnedVal, { color: colors.success }]}>
                      +₹{item.earned}
                    </Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${pct}%`, backgroundColor: colors.primary },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
  streakBanner: {
    borderRadius: radius.lg,
    padding: spacing.md + 2,
  },
  streakTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  streakTag: {
    color: '#CBD5E1',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  streakTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 4,
  },
  streakSub: {
    color: '#DBEAFE',
    fontSize: 12.5,
    marginTop: 3,
  },
  bonusPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  bonusPillText: {
    color: '#1E40AF',
    fontWeight: '900',
    fontSize: 13,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dayItem: { alignItems: 'center' },
  dayCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleDone: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  dayDotText: { color: '#CBD5E1', fontSize: 11, fontWeight: '700' },
  dayLabel: { color: '#E2E8F0', fontSize: 10.5, fontWeight: '700', marginTop: 4 },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  tile: {
    width: '48%',
    margin: '1%',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  barItem: { marginBottom: spacing.md },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  catLeft: { flexDirection: 'row', alignItems: 'center' },
  catIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  barLabel: { fontWeight: '700', fontSize: 14 },
  earnedVal: { fontWeight: '800', fontSize: 14 },
  track: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4 },
});
