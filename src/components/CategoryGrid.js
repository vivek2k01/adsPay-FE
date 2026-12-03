import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

export default function CategoryGrid({ data, onPress }) {
  const { colors, type } = useTheme();

  return (
    <View
      style={[
        styles.grid,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {data.map((cat) => (
        <TouchableOpacity
          key={cat.id}
          style={styles.item}
          activeOpacity={0.75}
          onPress={() => onPress?.(cat)}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primary + '26',
              },
            ]}
          >
            <Ionicons name={cat.icon} size={21} color={colors.primary} />
          </View>
          <Text style={[type.caption, styles.label, { color: colors.textPrimary }]} numberOfLines={1}>
            {cat.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  item: {
    width: '25%',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '600',
    textTransform: 'none',
  },
});
