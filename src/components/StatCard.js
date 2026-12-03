import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

export default function StatCard({ icon, label, value, isMoney = false }) {
  const { colors, type } = useTheme();
  const accent = isMoney ? colors.success : colors.primary;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: accent + '18' }]}>
        <Ionicons name={icon} size={17} color={accent} />
      </View>
      <Text
        style={[type.h1, styles.value, isMoney && { color: colors.success }]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text style={[type.caption, styles.label, { color: colors.textSecondary }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 2,
    marginHorizontal: 4,
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: spacing.sm + 2,
  },
  label: {
    marginTop: 2,
    lineHeight: 15,
  },
});
