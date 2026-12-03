import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AutoBanner from '../components/AutoBanner';
import ScratchVoucherModal from '../components/ScratchVoucherModal';
import { useApp, useTheme } from '../context/AppContext';
import { getExpiryStatus } from '../utils/voucherExpiry';
import { radius, spacing } from '../constants/theme';

const FILTERS = ['All', 'Hidden', 'Unlocked'];

export default function VouchersScreen({ navigation }) {
  const {
    banners,
    vouchers,
    savedVouchers,
    scratchVoucher,
    saveVoucher,
    redeemVoucher,
    showModal,
  } = useApp();
  const { isDark, colors, type } = useTheme();

  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [activeVoucherId, setActiveVoucherId] = useState(null);

  const counts = useMemo(() => {
    const unlocked = vouchers.filter((v) => v.scratched).length;
    return {
      total: vouchers.length,
      hidden: vouchers.length - unlocked,
      unlocked,
      saved: savedVouchers.length,
    };
  }, [vouchers, savedVouchers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (filter === 'Hidden' && v.scratched) return false;
      if (filter === 'Unlocked' && !v.scratched) return false;
      if (!q) return true;
      const haystack = `${v.category || ''} ${v.brand || ''} ${v.title || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [vouchers, filter, query]);

  const activeVoucher = useMemo(
    () => vouchers.find((v) => v.id === activeVoucherId) || null,
    [vouchers, activeVoucherId]
  );

  const handleSave = async (id, showFeedback = true) => {
    try {
      await saveVoucher(id);
      if (showFeedback) {
        showModal({
          title: 'Voucher Saved',
          message: 'Saved to Account -> Saved Vouchers with its expiry timer.',
          tone: 'success',
          icon: 'bookmark',
        });
      }
    } catch (err) {
      if (showFeedback) {
        showModal({
          title: 'Could Not Save',
          message: err.message,
          tone: 'danger',
        });
      }
    }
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
        {/* Hero Card */}
        <LinearGradient
          colors={colors.brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>REWARDS & SCRATCH CARDS</Text>
            <TouchableOpacity
              style={styles.savedChip}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('SavedVouchers')}
            >
              <Ionicons name="bookmark" size={12} color="#FFFFFF" />
              <Text style={styles.savedChipText}>Saved ({counts.saved}) →</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heroTitle}>{counts.hidden} Mystery Cards Waiting</Text>
          <Text style={styles.heroSub}>
            Scratch any sealed card to reveal brand offers, Redeem on web, or Save with expiry tracking.
          </Text>

          <View style={styles.statsBar}>
            <View style={styles.statCol}>
              <Text style={styles.statVal}>{counts.hidden}</Text>
              <Text style={styles.statLabel}>Hidden</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.statCol}>
              <Text style={styles.statVal}>{counts.unlocked}</Text>
              <Text style={styles.statLabel}>Scratched</Text>
            </View>
            <View style={styles.statDiv} />
            <View style={styles.statCol}>
              <Text style={styles.statVal}>{counts.saved}</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginTop: spacing.md }}>
          <AutoBanner screenKey="vouchers" height={118} />
        </View>

        {/* Search + Filter */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            value={query}
            onChangeText={setQuery}
            placeholder="Search category or unlocked brand..."
            placeholderTextColor={colors.textMuted}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={17} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterPill,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  active && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setFilter(f)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 2-Column Scratch Cards Grid */}
        {filtered.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="gift-outline" size={32} color={colors.textMuted} />
            <Text style={[type.h2, { marginTop: spacing.xs }]}>No vouchers match</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              Try clearing your filter or search query.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map((v) => {
              if (!v.scratched) {
                return (
                  <TouchableOpacity
                    key={v.id}
                    activeOpacity={0.86}
                    style={[styles.gridItem, styles.sealedCardWrap]}
                    onPress={() => setActiveVoucherId(v.id)}
                  >
                    <LinearGradient
                      colors={isDark ? ['#1D4ED8', '#0F2557'] : ['#2563EB', '#0A2E78']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.sealedCard}
                    >
                      <View style={styles.sealedTopRow}>
                        <View style={styles.sealedCatPill}>
                          <Text style={styles.sealedCatText}>
                            {(v.category || 'OFFER').toUpperCase()}
                          </Text>
                        </View>
                        <Ionicons name="lock-closed" size={14} color="#DBEAFE" />
                      </View>

                      <View style={styles.sealedCenter}>
                        <View style={styles.sealedIconCircle}>
                          <Ionicons name="sparkles" size={24} color="#FFFFFF" />
                        </View>
                        <Text style={styles.sealedTitle}>Hidden Voucher</Text>
                        <Text style={styles.sealedHint}>Tap & scratch to view</Text>
                      </View>

                      <View style={styles.scratchPill}>
                        <Ionicons name="hand-left-outline" size={12} color="#0A2E78" />
                        <Text style={styles.scratchPillText}>Scratch Card</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              }

              const expiry = getExpiryStatus(v.expiresAt);
              return (
                <View
                  key={v.id}
                  style={[
                    styles.gridItem,
                    styles.revealedCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setActiveVoucherId(v.id)}
                  >
                    <View style={styles.cardHead}>
                      <View style={[styles.badgePill, { backgroundColor: colors.success + '18' }]}>
                        <Text style={[styles.badgeText, { color: colors.success }]} numberOfLines={1}>
                          {v.discountBadge}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.brandName, { color: colors.primary }]} numberOfLines={1}>
                      {v.brand}
                    </Text>
                    <Text style={[styles.voucherTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                      {v.title}
                    </Text>

                    <View
                      style={[
                        styles.codeChip,
                        { backgroundColor: colors.bg, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.codeChipText, { color: colors.textPrimary }]} numberOfLines={1}>
                        {v.code}
                      </Text>
                    </View>

                    <View style={styles.expiryLine}>
                      <Ionicons
                        name="time-outline"
                        size={11}
                        color={expiry.urgent ? colors.danger : colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.expiryLineText,
                          { color: expiry.urgent ? colors.danger : colors.textMuted },
                        ]}
                        numberOfLines={1}
                      >
                        {expiry.remainingText}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[
                        styles.miniSaveBtn,
                        {
                          backgroundColor: v.saved ? colors.success + '18' : colors.primarySoft,
                        },
                      ]}
                      disabled={v.saved || expiry.expired}
                      onPress={() => handleSave(v.id)}
                    >
                      <Ionicons
                        name={v.saved ? 'bookmark' : 'bookmark-outline'}
                        size={13}
                        color={v.saved ? colors.success : colors.primary}
                      />
                      <Text
                        style={[
                          styles.miniSaveText,
                          { color: v.saved ? colors.success : colors.primary },
                        ]}
                      >
                        {v.saved ? 'Saved' : 'Save'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.miniRedeemBtn,
                        { backgroundColor: colors.primary },
                        expiry.expired && { opacity: 0.5 },
                      ]}
                      disabled={expiry.expired}
                      onPress={() => redeemVoucher(v)}
                    >
                      <Text style={styles.miniRedeemText}>Redeem</Text>
                      <Ionicons name="open-outline" size={11} color="#FFFFFF" style={{ marginLeft: 3 }} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {activeVoucher ? (
        <ScratchVoucherModal
          visible
          voucher={activeVoucher}
          onClose={() => setActiveVoucherId(null)}
          onScratchComplete={scratchVoucher}
          onSave={(id) => handleSave(id, false)}
          onRedeem={redeemVoucher}
        />
      ) : null}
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
  },
  heroTop: {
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
  savedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  savedChipText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    marginLeft: 4,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  heroSub: {
    color: '#DBEAFE',
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 4,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.md,
    paddingVertical: 9,
    marginTop: spacing.md,
  },
  statCol: { flex: 1, alignItems: 'center' },
  statDiv: { width: 1, height: 22, backgroundColor: 'rgba(255,255,255,0.2)' },
  statVal: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  statLabel: { color: '#CBD5E1', fontSize: 10.5, fontWeight: '600', marginTop: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: spacing.sm,
    fontSize: 13.5,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  emptyBox: {
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48.3%',
    marginBottom: spacing.sm + 4,
  },
  sealedCardWrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  sealedCard: {
    height: 214,
    borderRadius: radius.lg,
    padding: spacing.sm + 4,
    justifyContent: 'space-between',
  },
  sealedTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sealedCatPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  sealedCatText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  sealedCenter: {
    alignItems: 'center',
  },
  sealedIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  sealedTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  sealedHint: {
    color: '#DBEAFE',
    fontSize: 11,
    marginTop: 2,
  },
  scratchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingVertical: 7,
  },
  scratchPillText: {
    color: '#0A2E78',
    fontSize: 11.5,
    fontWeight: '800',
    marginLeft: 5,
  },
  revealedCard: {
    minHeight: 214,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm + 4,
    justifyContent: 'space-between',
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  brandName: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
  },
  voucherTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 2,
    lineHeight: 18,
  },
  codeChip: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
    alignItems: 'center',
  },
  codeChipText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  expiryLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  expiryLineText: {
    fontSize: 10.5,
    fontWeight: '600',
    marginLeft: 4,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  miniSaveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingVertical: 7,
  },
  miniSaveText: {
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 3,
  },
  miniRedeemBtn: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingVertical: 7,
  },
  miniRedeemText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
