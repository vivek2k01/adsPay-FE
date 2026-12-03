import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  PanResponder,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/AppContext';
import { getExpiryStatus } from '../utils/voucherExpiry';
import { radius, spacing } from '../constants/theme';

const COLS = 6;
const ROWS = 4;
const TOTAL_CELLS = COLS * ROWS;
const REVEAL_THRESHOLD = 0.38;

export default function ScratchVoucherModal({
  visible,
  voucher,
  onClose,
  onScratchComplete,
  onSave,
  onRedeem,
}) {
  const { isDark, colors, type } = useTheme();
  const [scratchedCells, setScratchedCells] = useState(() => new Set());
  const [revealed, setRevealed] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [saving, setSaving] = useState(false);

  const cardSizeRef = useRef({ width: 300, height: 220 });
  const revealedRef = useRef(false);
  const foilOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible || !voucher) return;
    const already = Boolean(voucher.scratched);
    revealedRef.current = already;
    setRevealed(already);
    setUnlocking(false);
    setSaving(false);
    setScratchedCells(new Set());
    foilOpacity.setValue(already ? 0 : 1);
  }, [visible, voucher?.id, voucher?.scratched, foilOpacity]);

  const progressPct = Math.min(
    100,
    Math.round((scratchedCells.size / Math.ceil(TOTAL_CELLS * REVEAL_THRESHOLD)) * 100)
  );

  const triggerReveal = async () => {
    if (revealedRef.current || !voucher) return;
    revealedRef.current = true;
    setUnlocking(true);
    Animated.timing(foilOpacity, {
      toValue: 0,
      duration: 280,
      useNativeDriver: true,
    }).start();

    try {
      await onScratchComplete?.(voucher.id);
    } finally {
      setUnlocking(false);
      setRevealed(true);
    }
  };

  const eraseAtPoint = (x, y) => {
    if (revealedRef.current) return;
    const { width, height } = cardSizeRef.current;
    if (!width || !height) return;

    const col = Math.floor((x / width) * COLS);
    const row = Math.floor((y / height) * ROWS);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

    setScratchedCells((prev) => {
      const next = new Set(prev);
      for (let dc = -1; dc <= 1; dc++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (Math.abs(dc) + Math.abs(dr) <= 1) {
            const nc = col + dc;
            const nr = row + dr;
            if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS) {
              next.add(`${nr}-${nc}`);
            }
          }
        }
      }
      if (next.size >= Math.ceil(TOTAL_CELLS * REVEAL_THRESHOLD)) {
        setTimeout(triggerReveal, 0);
      }
      return next;
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !revealedRef.current,
        onMoveShouldSetPanResponder: () => !revealedRef.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          eraseAtPoint(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
        },
        onPanResponderMove: (evt) => {
          eraseAtPoint(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
        },
      }),
    [voucher?.id]
  );

  if (!visible || !voucher) return null;

  const expiry = getExpiryStatus(voucher.expiresAt);
  const foilPalette = isDark ? ['#1D4ED8', '#0F2557'] : ['#2563EB', '#0A2E78'];

  const handleSave = async () => {
    if (saving || voucher.saved) return;
    setSaving(true);
    try {
      await onSave?.(voucher.id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.portalOverlay} pointerEvents="box-none">
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable
          style={[
            styles.dialog,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.headerRow}>
            <View style={[styles.catBadge, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.catText, { color: colors.primary }]}>
                {(voucher.category || 'REWARD').toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}
              onPress={onClose}
            >
              <Ionicons name="close" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Interactive Scratch Canvas */}
          <View
            style={[
              styles.cardStage,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
            onLayout={(e) => {
              cardSizeRef.current = {
                width: e.nativeEvent.layout.width,
                height: e.nativeEvent.layout.height,
              };
            }}
          >
            {/* Revealed Prize Content Underneath */}
            <View style={styles.revealedLayer}>
              {unlocking ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator color={colors.primary} size="large" />
                  <Text style={[type.caption, { marginTop: spacing.sm }]}>
                    Unlocking voucher details...
                  </Text>
                </View>
              ) : revealed && voucher.scratched ? (
                <>
                  <View style={[styles.discountPill, { backgroundColor: colors.success + '18' }]}>
                    <Ionicons name="gift" size={14} color={colors.success} />
                    <Text style={[styles.discountPillText, { color: colors.success }]}>
                      {voucher.discountBadge}
                    </Text>
                  </View>

                  <Text style={[styles.brandTitle, { color: colors.primary }]}>
                    {voucher.brand}
                  </Text>
                  <Text style={[styles.offerTitle, { color: colors.textPrimary }]}>
                    {voucher.title}
                  </Text>

                  <View
                    style={[
                      styles.codeBox,
                      { backgroundColor: colors.surface, borderColor: colors.primary + '55' },
                    ]}
                  >
                    <Text style={[type.caption, { fontSize: 10 }]}>VOUCHER CODE</Text>
                    <Text style={[styles.codeText, { color: colors.textPrimary }]} selectable>
                      {voucher.code}
                    </Text>
                  </View>

                  <Text style={[type.caption, { textAlign: 'center', marginTop: 6 }]} numberOfLines={2}>
                    {voucher.terms}
                  </Text>

                  <View style={styles.expiryRow}>
                    <Ionicons
                      name="time-outline"
                      size={13}
                      color={expiry.urgent ? colors.danger : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.expiryText,
                        { color: expiry.urgent ? colors.danger : colors.textSecondary },
                      ]}
                    >
                      {expiry.remainingText} ({expiry.exactText})
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.centerBox}>
                  <Ionicons name="sparkles" size={32} color={colors.primary} />
                  <Text style={[type.h2, { marginTop: 8 }]}>Unlocking Reward...</Text>
                </View>
              )}
            </View>

            {/* Foil Scratch Overlay */}
            {!revealed && (
              <Animated.View
                style={[styles.foilOverlay, { opacity: foilOpacity }]}
                pointerEvents="box-only"
                {...panResponder.panHandlers}
              >
                <View style={styles.foilGrid}>
                  {Array.from({ length: ROWS }).map((_, r) => (
                    <View key={r} style={styles.foilRow}>
                      {Array.from({ length: COLS }).map((__, c) => {
                        const cleared = scratchedCells.has(`${r}-${c}`);
                        return (
                          <LinearGradient
                            key={c}
                            colors={
                              cleared
                                ? ['transparent', 'transparent']
                                : foilPalette
                            }
                            style={[styles.foilCell, cleared && { opacity: 0 }]}
                          />
                        );
                      })}
                    </View>
                  ))}
                </View>

                <View style={styles.foilLabelOverlay} pointerEvents="none">
                  <View style={styles.scratchIconCircle}>
                    <Ionicons name="hand-left-outline" size={26} color="#FFFFFF" />
                  </View>
                  <Text style={styles.foilHeadline}>Scratch Here to View</Text>
                  <Text style={styles.foilSub}>
                    Rub finger across card • {progressPct}% revealed
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>

          {/* Progress or Action Buttons */}
          {!revealed ? (
            <View style={styles.progressSection}>
              <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: colors.primary, width: `${progressPct}%` },
                  ]}
                />
              </View>
              <Text style={[type.caption, { textAlign: 'center', marginTop: 6 }]}>
                Swipe & rub the metallic card above to unlock code, Redeem & Save options
              </Text>
            </View>
          ) : (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: voucher.saved ? colors.success + '18' : colors.primarySoft,
                    borderColor: voucher.saved ? colors.success : colors.primary + '55',
                  },
                ]}
                activeOpacity={0.82}
                disabled={saving || voucher.saved || expiry.expired}
                onPress={handleSave}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <Ionicons
                      name={voucher.saved ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={voucher.saved ? colors.success : colors.primary}
                    />
                    <Text
                      style={[
                        styles.saveBtnText,
                        { color: voucher.saved ? colors.success : colors.primary },
                      ]}
                    >
                      {voucher.saved ? 'Saved' : 'Save'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.redeemBtn,
                  { backgroundColor: colors.primary },
                  expiry.expired && { opacity: 0.5 },
                ]}
                activeOpacity={0.85}
                disabled={expiry.expired}
                onPress={() => onRedeem?.(voucher)}
              >
                <Text style={styles.redeemBtnText}>Redeem Now</Text>
                <Ionicons name="open-outline" size={15} color="#FFFFFF" style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          )}

          {revealed && voucher.saved ? (
            <View
              style={[
                styles.savedBanner,
                { backgroundColor: colors.success + '14', borderColor: colors.success + '40' },
              ]}
            >
              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
              <Text style={[styles.savedBannerText, { color: colors.success }]}>
                Saved to Account → Saved Vouchers with expiry timer
              </Text>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  portalOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 500,
    elevation: 50,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: spacing.sm + 2,
  },
  savedBannerText: {
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 6,
    flex: 1,
  },
  dialog: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  catText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardStage: {
    height: 250,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  revealedLayer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  discountPillText: {
    fontSize: 11.5,
    fontWeight: '800',
    marginLeft: 5,
  },
  brandTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  offerTitle: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
  },
  codeBox: {
    marginTop: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  codeText: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  expiryText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  foilOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  foilGrid: {
    flex: 1,
  },
  foilRow: {
    flex: 1,
    flexDirection: 'row',
  },
  foilCell: {
    flex: 1,
  },
  foilLabelOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  scratchIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  foilHeadline: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  foilSub: {
    color: '#DBEAFE',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  progressSection: {
    marginTop: spacing.md,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  saveBtn: {
    flex: 0.9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 12,
  },
  saveBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    marginLeft: 6,
  },
  redeemBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingVertical: 12,
  },
  redeemBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
