import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

export function SkeletonBlock({ width = '100%', height = 16, borderRadius = radius.sm, style }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surfaceAlt,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function HomeSkeleton() {
  return (
    <View style={styles.pad}>
      <View style={styles.rowBetween}>
        <View>
          <SkeletonBlock width={120} height={28} />
          <SkeletonBlock width={160} height={14} style={{ marginTop: 8 }} />
        </View>
        <SkeletonBlock width={42} height={42} borderRadius={21} />
      </View>

      <SkeletonBlock height={140} borderRadius={radius.lg} style={{ marginTop: spacing.md }} />

      <SkeletonBlock width={150} height={18} style={{ marginTop: spacing.lg, marginBottom: spacing.sm }} />
      <View style={styles.row}>
        <SkeletonBlock width="31%" height={98} borderRadius={radius.md} style={{ marginRight: '3.5%' }} />
        <SkeletonBlock width="31%" height={98} borderRadius={radius.md} style={{ marginRight: '3.5%' }} />
        <SkeletonBlock width="31%" height={98} borderRadius={radius.md} />
      </View>

      <SkeletonBlock width={150} height={18} style={{ marginTop: spacing.lg, marginBottom: spacing.sm }} />
      <SkeletonBlock height={148} borderRadius={radius.lg} />

      <SkeletonBlock width={110} height={18} style={{ marginTop: spacing.lg, marginBottom: spacing.sm }} />
      <View style={styles.grid}>
        {[...Array(8)].map((_, idx) => (
          <View key={idx} style={styles.catItem}>
            <SkeletonBlock width={52} height={52} borderRadius={radius.md} />
            <SkeletonBlock width={48} height={10} style={{ marginTop: 6 }} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function AdSkeleton() {
  return (
    <View style={styles.adContainer}>
      <View style={styles.rowBetween}>
        <SkeletonBlock width={90} height={28} borderRadius={radius.pill} />
        <SkeletonBlock width={66} height={28} borderRadius={radius.pill} />
      </View>

      <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <SkeletonBlock width={64} height={64} borderRadius={32} />
        <SkeletonBlock width={180} height={16} style={{ marginTop: spacing.md }} />
      </View>

      <View style={[styles.rowBetween, { alignItems: 'flex-end' }]}>
        <View style={{ flex: 1, marginRight: spacing.md }}>
          <View style={styles.row}>
            <SkeletonBlock width={38} height={38} borderRadius={19} />
            <View style={{ marginLeft: spacing.sm }}>
              <SkeletonBlock width={120} height={15} />
              <SkeletonBlock width={80} height={11} style={{ marginTop: 6 }} />
            </View>
          </View>
          <SkeletonBlock width="85%" height={15} style={{ marginTop: spacing.sm }} />
          <SkeletonBlock width="95%" height={12} style={{ marginTop: 8 }} />
          <SkeletonBlock width="60%" height={12} style={{ marginTop: 6 }} />
        </View>

        <View style={{ alignItems: 'center' }}>
          <SkeletonBlock width={60} height={58} borderRadius={radius.md} style={{ marginBottom: spacing.md }} />
          <SkeletonBlock width={44} height={44} borderRadius={22} style={{ marginBottom: spacing.md }} />
          <SkeletonBlock width={44} height={44} borderRadius={22} style={{ marginBottom: spacing.md }} />
          <SkeletonBlock width={44} height={44} borderRadius={22} />
        </View>
      </View>
    </View>
  );
}

export function AccountSkeleton() {
  return (
    <View style={styles.pad}>
      <SkeletonBlock width={130} height={28} />
      <SkeletonBlock height={80} borderRadius={radius.lg} style={{ marginTop: spacing.md }} />
      <SkeletonBlock height={135} borderRadius={radius.lg} style={{ marginTop: spacing.md }} />
      <SkeletonBlock height={126} borderRadius={radius.lg} style={{ marginTop: spacing.md }} />
      {[...Array(4)].map((_, idx) => (
        <SkeletonBlock
          key={idx}
          height={64}
          borderRadius={radius.md}
          style={{ marginTop: idx === 0 ? spacing.lg : spacing.sm }}
        />
      ))}
    </View>
  );
}

export function ListSkeleton({ rows = 4, rowHeight = 64 }) {
  return (
    <View>
      {[...Array(rows)].map((_, idx) => (
        <SkeletonBlock
          key={idx}
          height={rowHeight}
          borderRadius={radius.md}
          style={{ marginBottom: spacing.sm }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  catItem: { width: '25%', alignItems: 'center', marginBottom: spacing.md },
  adContainer: {
    flex: 1,
    padding: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: 96,
    justifyContent: 'space-between',
    backgroundColor: '#070E1A',
  },
});
