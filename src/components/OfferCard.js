import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing, type } from '../constants/theme';

export default function OfferCard({ offer }) {
  return (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={type.h2}>{offer.title}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${offer.progress * 100}%` }]} />
        </View>
      </View>
      <Text style={styles.reward}>{offer.reward}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  track: {
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.teal,
    borderRadius: 3,
  },
  reward: {
    ...type.caption,
    color: colors.gold,
    fontWeight: '700',
    marginLeft: spacing.md,
  },
});
