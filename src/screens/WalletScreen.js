import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AutoBanner from '../components/AutoBanner';
import { ListSkeleton } from '../components/Skeleton';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const QUICK_AMOUNTS = [100, 200, 500];
const TX_FILTERS = ['All', 'Credits', 'Withdrawals'];

function formatTxTime(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}

/**
 * Group wallet transactions into Today, Yesterday, and formatted calendar dates.
 */
function groupTransactionsByDate(items = []) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();

  const sorted = [...items].sort((a, b) => {
    const ta = new Date(a.createdAt).getTime() || 0;
    const tb = new Date(b.createdAt).getTime() || 0;
    return tb - ta;
  });

  const groups = new Map();
  for (const tx of sorted) {
    const d = new Date(tx.createdAt);
    let key = 'earlier';
    let label = 'Earlier';

    if (!Number.isNaN(d.getTime())) {
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      if (dayStart === todayStart) {
        key = 'today';
        label = 'Today';
      } else if (dayStart === yesterdayStart) {
        key = 'yesterday';
        label = 'Yesterday';
      } else {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate()
        ).padStart(2, '0')}`;
        label = d.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    }

    if (!groups.has(key)) {
      groups.set(key, { key, label, items: [], net: 0 });
    }
    const bucket = groups.get(key);
    bucket.items.push(tx);
    bucket.net += Number(tx.amount) || 0;
  }

  return Array.from(groups.values());
}

export default function WalletScreen({ navigation }) {
  const { loading, user, wallet, banners, transactions, withdrawFromWallet, showModal } = useApp();
  const { colors, type } = useTheme();
  const [activeTab, setActiveTab] = useState('withdraw'); // 'withdraw' | 'passbook'
  const [amount, setAmount] = useState('100');
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [txFilter, setTxFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(() => {
    let credited = 0;
    let withdrawn = 0;
    for (const tx of transactions) {
      if (tx.amount >= 0) credited += tx.amount;
      else withdrawn += Math.abs(tx.amount);
    }
    return { credited, withdrawn };
  }, [transactions]);

  const filteredTx = useMemo(() => {
    if (txFilter === 'Credits') return transactions.filter((t) => t.amount >= 0);
    if (txFilter === 'Withdrawals') return transactions.filter((t) => t.amount < 0);
    return transactions;
  }, [transactions, txFilter]);

  const onWithdraw = async () => {
    const num = Number(amount);
    if (!Number.isFinite(num) || num < 100) {
      showModal({
        title: 'Invalid Amount',
        message: 'Minimum withdrawal amount is ₹100.',
        tone: 'danger',
      });
      return;
    }
    if (num > wallet) {
      showModal({
        title: 'Insufficient Balance',
        message: `You only have ₹${wallet} available in your wallet.`,
        tone: 'danger',
      });
      return;
    }
    if (!upiId.trim()) {
      showModal({
        title: 'UPI ID Required',
        message: 'Please enter a valid UPI ID (e.g. name@okaxis).',
        tone: 'danger',
      });
      return;
    }

    setSubmitting(true);
    try {
      await withdrawFromWallet({ amount: num, upiId: upiId.trim(), method: 'UPI' });
      showModal({
        title: 'Payout Initiated',
        message: `Your withdrawal to ${upiId.trim()} has been processed.`,
        highlightText: `₹${num}`,
        tone: 'success',
      });
    } catch (err) {
      showModal({
        title: 'Withdrawal Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderTxList = (items) => {
    if (loading) return <ListSkeleton rows={4} rowHeight={62} />;
    if (items.length === 0) {
      return (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="receipt-outline" size={30} color={colors.textMuted} />
          <Text style={[type.body, { marginTop: spacing.xs }]}>No transactions found.</Text>
        </View>
      );
    }

    const sections = groupTransactionsByDate(items);

    return sections.map((section) => {
      const netPositive = section.net >= 0;
      const netLabel = netPositive ? `+₹${section.net}` : `-₹${Math.abs(section.net)}`;

      return (
        <View key={section.key} style={styles.dateGroup}>
          <View style={styles.dateHeaderRow}>
            <View style={styles.dateHeaderLeft}>
              <Text style={[styles.dateHeaderText, { color: colors.textSecondary }]}>
                {section.label}
              </Text>
              <View style={[styles.dateCountBadge, { backgroundColor: colors.surfaceAlt }]}>
                <Text style={[styles.dateCountText, { color: colors.textMuted }]}>
                  {section.items.length}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.dateNetText,
                { color: netPositive ? colors.success : colors.textPrimary },
              ]}
            >
              {netLabel}
            </Text>
          </View>

          <View
            style={[
              styles.txCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {section.items.map((tx, idx) => {
              const isReward = tx.amount >= 0;
              const timeStr = formatTxTime(tx.createdAt);
              return (
                <View
                  key={tx.id}
                  style={[
                    styles.txRow,
                    idx < section.items.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.txIcon,
                      { backgroundColor: isReward ? colors.success + '18' : colors.primarySoft },
                    ]}
                  >
                    <Ionicons
                      name={isReward ? 'arrow-down-outline' : 'arrow-up-outline'}
                      size={18}
                      color={isReward ? colors.success : colors.primary}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.txTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                      {tx.title}
                    </Text>
                    <Text style={[type.caption, { marginTop: 2 }]}>
                      {tx.method || 'AdEarn'}
                      {timeStr ? ` • ${timeStr}` : ''}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end', marginLeft: spacing.sm }}>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: isReward ? colors.success : colors.textPrimary },
                      ]}
                    >
                      {isReward ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                    </Text>
                    <Text style={[type.caption, { fontSize: 10, color: colors.success, marginTop: 2 }]}>
                      Success
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      );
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
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={colors.brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.cardTopRow}>
            <Text style={styles.cardLabel}>ADEARN WALLET</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={13} color="#FFFFFF" />
              <Text style={styles.verifiedText}>Instant UPI</Text>
            </View>
          </View>

          <Text style={styles.balanceValue}>₹{wallet}</Text>

          <View style={styles.walletSummaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Total Credited</Text>
              <Text style={styles.summaryVal}>+₹{totals.credited}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Withdrawn</Text>
              <Text style={styles.summaryVal}>₹{totals.withdrawn}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Min Payout</Text>
              <Text style={styles.summaryVal}>₹100</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Standard Paytm/PhonePe Segmented Switch */}
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeTab === 'withdraw' && { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveTab('withdraw')}
          >
            <Ionicons
              name="paper-plane-outline"
              size={15}
              color={activeTab === 'withdraw' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                { color: activeTab === 'withdraw' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Withdraw Money
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeTab === 'passbook' && { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveTab('passbook')}
          >
            <Ionicons
              name="book-outline"
              size={15}
              color={activeTab === 'passbook' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                { color: activeTab === 'passbook' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Passbook ({transactions.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'withdraw' ? (
          <>
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.formHeader}>
                <Text style={type.h2}>Send to UPI</Text>
                <Text
                  style={[styles.maxLink, { color: colors.primary }]}
                  onPress={() => setAmount(String(Math.max(100, wallet)))}
                >
                  Use Max (₹{wallet})
                </Text>
              </View>

              <View style={styles.quickRow}>
                {QUICK_AMOUNTS.map((val) => {
                  const active = Number(amount) === val;
                  return (
                    <TouchableOpacity
                      key={val}
                      style={[
                        styles.quickChip,
                        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                        active && { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                      ]}
                      activeOpacity={0.8}
                      onPress={() => setAmount(String(val))}
                    >
                      <Text
                        style={[
                          styles.quickText,
                          { color: active ? colors.primary : colors.textSecondary },
                        ]}
                      >
                        ₹{val}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  style={[
                    styles.quickChip,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    Number(amount) === wallet &&
                      wallet > 0 && { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setAmount(String(wallet))}
                >
                  <Text
                    style={[
                      styles.quickText,
                      {
                        color:
                          Number(amount) === wallet && wallet > 0
                            ? colors.primary
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    All
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[type.caption, styles.label]}>Amount (₹)</Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.bg, borderColor: colors.border },
                ]}
              >
                <Ionicons name="cash-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="Enter amount (min ₹100)"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <Text style={[type.caption, styles.label]}>UPI ID</Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.bg, borderColor: colors.border },
                ]}
              >
                <Ionicons name="at-outline" size={18} color={colors.primary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  value={upiId}
                  onChangeText={setUpiId}
                  autoCapitalize="none"
                  placeholder="yourname@okaxis"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={[styles.feeRow, { borderTopColor: colors.border }]}>
                <Text style={type.caption}>Platform Fee: ₹0</Text>
                <Text style={[type.caption, { color: colors.success, fontWeight: '700' }]}>
                  Instant Settlement
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.withdrawBtn, { backgroundColor: colors.primary }, submitting && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={onWithdraw}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.onAccent} />
                ) : (
                  <View style={styles.btnInner}>
                    <Text style={[styles.withdrawBtnText, { color: colors.onAccent }]}>
                      Withdraw ₹{amount || 0}
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.onAccent} style={{ marginLeft: 6 }} />
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.bannerWrap}>
              <AutoBanner screenKey="wallet" height={118} />
            </View>

            <View style={styles.txHeaderRow}>
              <Text style={type.h2}>Recent Activity</Text>
              <TouchableOpacity onPress={() => setActiveTab('passbook')}>
                <Text style={[type.caption, { color: colors.primary, fontWeight: '700' }]}>
                  Open Passbook →
                </Text>
              </TouchableOpacity>
            </View>
            {renderTxList(transactions.slice(0, 3))}
          </>
        ) : (
          <>
            <View style={styles.txHeaderRow}>
              <Text style={type.h2}>Passbook Ledger</Text>
              <View style={styles.filterPills}>
                {TX_FILTERS.map((f) => {
                  const active = txFilter === f;
                  return (
                    <TouchableOpacity
                      key={f}
                      style={[
                        styles.filterPill,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                        active && { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                      ]}
                      onPress={() => setTxFilter(f)}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          { color: active ? colors.primary : colors.textMuted },
                        ]}
                      >
                        {f}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
            {renderTxList(filteredTx)}
          </>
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
  balanceCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    marginTop: 6,
  },
  walletSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: spacing.md,
  },
  summaryCol: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, height: 24, backgroundColor: 'rgba(255,255,255,0.18)' },
  summaryLabel: { color: '#CBD5E1', fontSize: 10.5, fontWeight: '600' },
  summaryVal: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800', marginTop: 2 },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 4,
    marginTop: spacing.md,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  formCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  maxLink: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.pill,
    alignItems: 'center',
    borderWidth: 1,
  },
  quickText: { fontWeight: '700', fontSize: 13 },
  label: { marginBottom: 6, marginTop: spacing.xs },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  inputIcon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    fontWeight: '600',
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  withdrawBtn: {
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnInner: { flexDirection: 'row', alignItems: 'center' },
  withdrawBtnText: { fontWeight: '800', fontSize: 15 },
  bannerWrap: {
    marginTop: spacing.md,
  },
  txHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  filterPills: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  filterText: { fontSize: 11.5, fontWeight: '700' },
  emptyBox: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  dateGroup: {
    marginBottom: spacing.md,
  },
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginBottom: 6,
  },
  dateHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateHeaderText: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  dateCountBadge: {
    marginLeft: 6,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: radius.pill,
  },
  dateCountText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  dateNetText: {
    fontSize: 12,
    fontWeight: '800',
  },
  txCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  txIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  txTitle: { fontWeight: '600', fontSize: 13.5 },
  txAmount: { fontWeight: '800', fontSize: 15 },
});
