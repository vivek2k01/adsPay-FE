import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AutoBanner from '../components/AutoBanner';
import { useApp, useTheme } from '../context/AppContext';
import { getExpiryStatus } from '../utils/voucherExpiry';
import { radius, spacing } from '../constants/theme';

export default function SavedVouchersScreen({ navigation }) {
  const { accountBanners, savedVouchers, removeSavedVoucher, redeemVoucher, showModal } = useApp();
  const { colors, type } = useTheme();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const expiringSoonCount = savedVouchers.filter((v) => {
    const st = getExpiryStatus(v.expiresAt, nowMs);
    return !st.expired && st.urgent;
  }).length;

  const confirmRemove = (voucher) => {
    showModal({
      title: 'Remove Saved Voucher',
      message: `Remove ${voucher.brand || 'this voucher'} from your saved list?`,
      tone: 'danger',
      icon: 'trash-outline',
      cancelText: 'Keep',
      confirmText: 'Remove',
      onConfirm: () => removeSavedVoucher(voucher.id),
    });
  };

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={colors.brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            <Text style={styles.heroLabel}>SAVED VOUCHER VAULT</Text>
            <TouchableOpacity
              style={styles.moreChip}
              onPress={() => navigation.navigate('Vouchers')}
            >
              <Text style={styles.moreChipText}>Scratch More →</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heroCount}>
            {savedVouchers.length} Saved {savedVouchers.length === 1 ? 'Voucher' : 'Vouchers'}
          </Text>
          <Text style={styles.heroSub}>
            {expiringSoonCount > 0
              ? `${expiringSoonCount} voucher(s) expiring within 24 hours — redeem before timeout.`
              : 'All saved vouchers are tracked live with exact expiry timers.'}
          </Text>
        </LinearGradient>

        <View style={{ marginBottom: spacing.md }}>
          <AutoBanner screenKey="saved_vouchers" height={118} />
        </View>

        {savedVouchers.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.emptyIconCircle, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="bookmark-outline" size={28} color={colors.primary} />
            </View>
            <Text style={[type.h2, { marginTop: spacing.sm }]}>No Saved Vouchers Yet</Text>
            <Text style={[type.caption, { textAlign: 'center', marginTop: 4 }]}>
              Scratch hidden vouchers and tap Save to store them here with expiry alerts.
            </Text>
            <TouchableOpacity
              style={[styles.exploreBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Vouchers')}
            >
              <Ionicons name="sparkles" size={15} color="#FFFFFF" />
              <Text style={styles.exploreBtnText}>Open Scratch Vouchers</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedVouchers.map((v) => {
            const expiry = getExpiryStatus(v.expiresAt, nowMs);
            const timerColor = expiry.expired
              ? colors.danger
              : expiry.urgent
                ? colors.danger
                : colors.success;

            return (
              <View
                key={v.id}
                style={[
                  styles.voucherCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.brandRow}>
                    <View style={[styles.brandBadge, { backgroundColor: colors.primarySoft }]}>
                      <Ionicons name="pricetag" size={14} color={colors.primary} />
                    </View>
                    <View style={{ marginLeft: spacing.sm }}>
                      <Text style={[styles.brandName, { color: colors.primary }]}>
                        {v.brand}
                      </Text>
                      <Text style={type.caption}>{v.category}</Text>
                    </View>
                  </View>

                  <View style={[styles.discountPill, { backgroundColor: colors.success + '18' }]}>
                    <Text style={[styles.discountText, { color: colors.success }]}>
                      {v.discountBadge}
                    </Text>
                  </View>
                </View>

                <Text style={[type.h2, { marginTop: spacing.sm }]}>{v.title}</Text>
                <Text style={[type.caption, { marginTop: 3 }]}>{v.terms}</Text>

                {/* Promo Code + Live Expiry Row */}
                <View style={styles.metaBoxRow}>
                  <View
                    style={[
                      styles.codePill,
                      { backgroundColor: colors.bg, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[type.caption, { fontSize: 9.5 }]}>CODE</Text>
                    <Text style={[styles.codeVal, { color: colors.textPrimary }]} selectable>
                      {v.code}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.expiryBox,
                      {
                        backgroundColor: timerColor + '14',
                        borderColor: timerColor + '44',
                      },
                    ]}
                  >
                    <View style={styles.expiryTop}>
                      <Ionicons name="time" size={13} color={timerColor} />
                      <Text style={[styles.expiryCountdown, { color: timerColor }]}>
                        {expiry.remainingText}
                      </Text>
                    </View>
                    {expiry.exactText ? (
                      <Text style={[type.caption, { fontSize: 10, marginTop: 1 }]}>
                        Valid till {expiry.exactText}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.footerActions}>
                  <TouchableOpacity
                    style={[
                      styles.redeemBtn,
                      { backgroundColor: colors.primary },
                      expiry.expired && { opacity: 0.45 },
                    ]}
                    disabled={expiry.expired}
                    activeOpacity={0.85}
                    onPress={() => redeemVoucher(v)}
                  >
                    <Text style={styles.redeemBtnText}>
                      {expiry.expired ? 'Voucher Expired' : 'Redeem on Web'}
                    </Text>
                    {!expiry.expired && (
                      <Ionicons name="open-outline" size={15} color="#FFFFFF" style={{ marginLeft: 6 }} />
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.removeBtn,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => confirmRemove(v)}
                  >
                    <Ionicons name="trash-outline" size={17} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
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
  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabel: {
    color: '#CBD5E1',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  moreChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  moreChipText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  heroCount: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  heroSub: {
    color: '#DBEAFE',
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 4,
  },
  emptyCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    marginTop: spacing.md,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    marginLeft: 6,
  },
  voucherCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  discountPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '800',
  },
  metaBoxRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  codePill: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  codeVal: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  expiryBox: {
    flex: 1.25,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  expiryTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expiryCountdown: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 4,
  },
  footerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  redeemBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingVertical: 12,
  },
  redeemBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  removeBtn: {
    width: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
