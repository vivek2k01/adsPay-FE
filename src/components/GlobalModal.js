import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTheme, radius, spacing } from '../constants/theme';

export default function GlobalModal({
  visible,
  theme,
  title,
  message,
  highlightText,
  tone = 'teal',
  icon,
  confirmText = 'OK',
  cancelText,
  onConfirm,
  onClose,
}) {
  const { colors, type } = theme || getTheme('dark');

  const toneMap = useMemo(
    () => ({
      teal: { accent: colors.teal, bg: colors.teal + '24', icon: 'information-circle-outline' },
      gold: { accent: colors.gold, bg: colors.gold + '24', icon: 'pricetag-outline' },
      danger: { accent: colors.danger, bg: colors.danger + '24', icon: 'alert-circle-outline' },
      success: { accent: colors.success, bg: colors.success + '24', icon: 'checkmark-circle-outline' },
    }),
    [colors]
  );

  if (!visible) return null;

  const themeTone = toneMap[tone] || toneMap.teal;
  const iconName = icon || themeTone.icon;

  const handleConfirm = () => {
    onClose?.();
    onConfirm?.();
  };

  return (
    <View style={styles.portalRoot} pointerEvents="box-none">
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.iconWrap, { backgroundColor: themeTone.bg }]}>
            <Ionicons name={iconName} size={28} color={themeTone.accent} />
          </View>

          {!!title && <Text style={[type.h1, { textAlign: 'center' }]}>{title}</Text>}
          {!!message && (
            <Text style={[type.body, styles.message]}>{message}</Text>
          )}

          {!!highlightText && (
            <View
              style={[
                styles.highlightBox,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.gold + '88' },
              ]}
            >
              <Text style={[styles.highlightText, { color: colors.gold }]}>{highlightText}</Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            {!!cancelText && (
              <TouchableOpacity
                style={[
                  styles.btn,
                  { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
                ]}
                activeOpacity={0.8}
                onPress={onClose}
              >
                <Text style={[styles.cancelText, { color: colors.textPrimary }]}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.btn,
                { backgroundColor: themeTone.accent },
                !cancelText && { flex: 1 },
              ]}
              activeOpacity={0.85}
              onPress={handleConfirm}
            >
              <Text style={[styles.confirmText, { color: colors.onAccent }]}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  portalRoot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.xs + 2,
    lineHeight: 20,
  },
  highlightBox: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  highlightText: {
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.8,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  btn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontWeight: '700',
    fontSize: 14,
  },
  confirmText: {
    fontWeight: '800',
    fontSize: 14,
  },
});
