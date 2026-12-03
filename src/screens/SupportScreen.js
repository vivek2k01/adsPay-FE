import React, { useEffect, useState } from 'react';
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
import { ListSkeleton } from '../components/Skeleton';
import { useApp, useTheme } from '../context/AppContext';
import { api } from '../utils/api';
import { radius, spacing } from '../constants/theme';

const QUICK_ISSUES = [
  { key: 'Payout', label: 'Payout Issue', icon: 'wallet-outline' },
  { key: 'Ads', label: 'Ad Not Credited', icon: 'play-circle-outline' },
  { key: 'Account', label: 'Account & UPI', icon: 'person-outline' },
  { key: 'Other', label: 'Other Query', icon: 'chatbox-ellipses-outline' },
];

export default function SupportScreen() {
  const { showModal } = useApp();
  const { colors, type } = useTheme();
  const [faqs, setFaqs] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Payout');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getSupport()
      .then((res) => {
        if (res.faqs) setFaqs(res.faqs);
        if (res.tickets) setTickets(res.tickets);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async () => {
    if (!subject.trim() || !message.trim()) {
      showModal({
        title: 'Missing Details',
        message: 'Please enter both a subject and a message.',
        tone: 'danger',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createSupportTicket({
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      if (res.ticket) setTickets((prev) => [res.ticket, ...prev]);
      setSubject('');
      setMessage('');
      showModal({
        title: 'Ticket Submitted',
        message: 'Our support team has received your request.',
        highlightText: res.ticket?.id || 'OPEN',
        tone: 'success',
      });
    } catch (err) {
      showModal({
        title: 'Submission Failed',
        message: err.message,
        tone: 'danger',
      });
    } finally {
      setSubmitting(false);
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
        showsVerticalScrollIndicator={false}
      >
        {/* Standard 24x7 Help Center Hero */}
        <LinearGradient
          colors={colors.brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.helpHero}
        >
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTag}>24x7 HELP CENTER</Text>
              <Text style={styles.heroTitle}>How can we help you?</Text>
              <Text style={styles.heroSub}>Typical response time: under 2 hours</Text>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons name="headset-outline" size={24} color="#FFFFFF" />
            </View>
          </View>
        </LinearGradient>

        {/* Quick Issue Selector Grid */}
        <Text style={[type.h2, styles.sectionTitle]}>Select Issue Topic</Text>
        <View style={styles.quickGrid}>
          {QUICK_ISSUES.map((item) => {
            const active = category === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.quickTile,
                  {
                    backgroundColor: colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                  active && { backgroundColor: colors.primarySoft },
                ]}
                activeOpacity={0.8}
                onPress={() => setCategory(item.key)}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.quickLabel,
                    { color: active ? colors.primary : colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[type.h2, styles.sectionTitle]}>Raise a Support Ticket</Text>
        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.selectedTopicRow}>
            <Text style={type.caption}>Topic:</Text>
            <View style={[styles.topicBadge, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.topicText, { color: colors.primary }]}>{category}</Text>
            </View>
          </View>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.bg,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            value={subject}
            onChangeText={setSubject}
            placeholder="Subject (e.g. UPI payout query)"
            placeholderTextColor={colors.textMuted}
          />

          <TextInput
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.bg,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            value={message}
            onChangeText={setMessage}
            placeholder="Describe your issue..."
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={onSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.onAccent} />
            ) : (
              <Text style={[styles.submitText, { color: colors.onAccent }]}>Submit Ticket</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={[type.h2, styles.sectionTitle]}>Frequently Asked Questions</Text>
        {loading ? (
          <ListSkeleton rows={3} rowHeight={58} />
        ) : (
          <View
            style={[
              styles.groupCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {faqs.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              return (
                <TouchableOpacity
                  key={faq.id}
                  style={[
                    styles.faqRow,
                    idx < faqs.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setOpenFaqId(isOpen ? null : faq.id)}
                >
                  <View style={styles.faqHeader}>
                    <Ionicons
                      name="help-circle-outline"
                      size={18}
                      color={colors.primary}
                      style={{ marginRight: spacing.sm }}
                    />
                    <Text style={[type.h2, { flex: 1, fontSize: 14 }]}>{faq.question}</Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={colors.textMuted}
                    />
                  </View>
                  {isOpen && (
                    <Text style={[type.body, { marginTop: spacing.sm, marginLeft: 26 }]}>
                      {faq.answer}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {tickets.length > 0 && (
          <>
            <Text style={[type.h2, styles.sectionTitle]}>Your Tickets</Text>
            <View
              style={[
                styles.groupCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {tickets.map((t, idx) => (
                <View
                  key={t.id}
                  style={[
                    styles.ticketRow,
                    idx < tickets.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[type.h2, { fontSize: 14.5 }]}>{t.subject}</Text>
                    <Text style={type.caption}>
                      {t.id} • {t.category}
                    </Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: colors.primarySoft }]}>
                    <Text style={[styles.statusText, { color: colors.primary }]}>{t.status}</Text>
                  </View>
                </View>
              ))}
            </View>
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
  helpHero: {
    borderRadius: radius.lg,
    padding: spacing.md + 2,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  heroTag: { color: '#CBD5E1', fontSize: 10.5, fontWeight: '700', letterSpacing: 0.8 },
  heroTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 4 },
  heroSub: { color: '#DBEAFE', fontSize: 12.5, marginTop: 2 },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  quickTile: {
    width: '48%',
    margin: '1%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md - 2,
  },
  quickLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: spacing.sm,
    flex: 1,
  },
  groupCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  faqRow: { padding: spacing.md },
  faqHeader: { flexDirection: 'row', alignItems: 'center' },
  formCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  selectedTopicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  topicBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginLeft: spacing.xs + 2,
  },
  topicText: { fontSize: 11.5, fontWeight: '800' },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.sm,
  },
  textArea: { height: 92 },
  submitBtn: {
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitText: { fontWeight: '800', fontSize: 15 },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
});
