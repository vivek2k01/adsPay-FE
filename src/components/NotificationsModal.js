import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

function isMoneyNotification(item) {
  const txt = `${item.title || ''} ${item.body || ''}`.toLowerCase();
  return (
    txt.includes('payout') ||
    txt.includes('credited') ||
    txt.includes('streak') ||
    item.icon === 'checkmark-circle-outline'
  );
}

export default function NotificationsModal({
  visible,
  notifications = [],
  unreadCount = 0,
  onClose,
  onMarkRead,
  onReadAll,
  onClearAll,
}) {
  const { isDark, colors, type } = useTheme();
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  const displayed = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    return notifications;
  }, [notifications, filter]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.bg, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Fintech Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.headerBadge, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="notifications" size={18} color={colors.primary} />
              </View>
              <View style={{ marginLeft: spacing.sm + 2 }}>
                <View style={styles.titleRow}>
                  <Text style={type.h2}>Notifications</Text>
                  {unreadCount > 0 && (
                    <View style={[styles.unreadPill, { backgroundColor: colors.primary }]}>
                      <Text style={styles.unreadPillText}>{unreadCount} new</Text>
                    </View>
                  )}
                </View>
                <Text style={[type.caption, { marginTop: 1 }]}>
                  Payout alerts, streaks & brand updates
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.closeBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <Ionicons name="close" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Segmented Filter + Inline Actions Bar */}
          <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
            <View
              style={[
                styles.segmentWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  filter === 'all' && { backgroundColor: colors.primary },
                ]}
                onPress={() => setFilter('all')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: filter === 'all' ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  All ({notifications.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentBtn,
                  filter === 'unread' && { backgroundColor: colors.primary },
                ]}
                onPress={() => setFilter('unread')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: filter === 'unread' ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  Unread ({unreadCount})
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.quickActions}>
              <TouchableOpacity
                style={[styles.textAction, unreadCount === 0 && styles.actionDisabled]}
                disabled={unreadCount === 0}
                onPress={onReadAll}
              >
                <Ionicons
                  name="checkmark-done"
                  size={15}
                  color={unreadCount > 0 ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.textActionLabel,
                    { color: unreadCount > 0 ? colors.primary : colors.textMuted },
                  ]}
                >
                  Read all
                </Text>
              </TouchableOpacity>

              <View style={[styles.actionSep, { backgroundColor: colors.border }]} />

              <TouchableOpacity
                style={[styles.textAction, notifications.length === 0 && styles.actionDisabled]}
                disabled={notifications.length === 0}
                onPress={onClearAll}
              >
                <Text
                  style={[
                    styles.textActionLabel,
                    { color: notifications.length > 0 ? colors.danger : colors.textMuted },
                  ]}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Grouped Feed */}
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {displayed.length === 0 ? (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={[styles.emptyIconCircle, { backgroundColor: colors.primarySoft }]}>
                  <Ionicons
                    name={filter === 'unread' ? 'checkmark-done-circle-outline' : 'notifications-off-outline'}
                    size={28}
                    color={colors.primary}
                  />
                </View>
                <Text style={[type.h2, { marginTop: spacing.sm }]}>
                  {filter === 'unread' && notifications.length > 0
                    ? 'No unread alerts'
                    : 'All caught up!'}
                </Text>
                <Text style={[type.caption, { marginTop: 4, textAlign: 'center' }]}>
                  {filter === 'unread' && notifications.length > 0
                    ? 'You have read all recent notifications.'
                    : 'New rewards, payouts, and streak alerts will appear here.'}
                </Text>
                {filter === 'unread' && notifications.length > 0 && (
                  <TouchableOpacity
                    style={[styles.viewAllBtn, { backgroundColor: colors.primarySoft }]}
                    onPress={() => setFilter('all')}
                  >
                    <Text style={[styles.viewAllText, { color: colors.primary }]}>
                      Show all ({notifications.length})
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View
                style={[
                  styles.feedCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                {displayed.map((item, idx) => {
                  const isMoney = isMoneyNotification(item);
                  const accentColor = isMoney ? colors.success : colors.primary;
                  const iconBg = isMoney ? colors.success + '18' : colors.primarySoft;
                  const unreadTint = isDark
                    ? 'rgba(41, 151, 255, 0.08)'
                    : 'rgba(26, 86, 219, 0.045)';

                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.feedRow,
                        !item.read && { backgroundColor: unreadTint },
                        idx < displayed.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                      onPress={() => onMarkRead?.(item.id)}
                    >
                      {!item.read && (
                        <View style={[styles.unreadBar, { backgroundColor: colors.primary }]} />
                      )}

                      <View style={[styles.notifIcon, { backgroundColor: iconBg }]}>
                        <Ionicons
                          name={item.icon || 'notifications-outline'}
                          size={19}
                          color={accentColor}
                        />
                      </View>

                      <View style={styles.notifBodyCol}>
                        <View style={styles.notifTop}>
                          <Text
                            style={[
                              styles.notifTitle,
                              { color: colors.textPrimary },
                              !item.read && { fontWeight: '800' },
                            ]}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                          {!item.read && (
                            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                          )}
                        </View>

                        <Text
                          style={[
                            styles.notifDesc,
                            { color: colors.textSecondary },
                          ]}
                          numberOfLines={2}
                        >
                          {item.body}
                        </Text>

                        <View style={styles.metaRow}>
                          <Text
                            style={[
                              styles.metaTag,
                              { color: isMoney ? colors.success : colors.primary },
                            ]}
                          >
                            {isMoney ? 'Reward & Payout' : 'Campaign Alert'}
                          </Text>
                          {item.read ? (
                            <Text style={[type.caption, { fontSize: 10.5 }]}>Read</Text>
                          ) : (
                            <Text style={[type.caption, { fontSize: 10.5, color: colors.primary, fontWeight: '600' }]}>
                              Tap to mark read
                            </Text>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.xl,
    maxHeight: '82%',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: spacing.xs + 2,
  },
  unreadPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingBottom: spacing.sm + 2,
    borderBottomWidth: 1,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: 1,
    padding: 3,
  },
  segmentBtn: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  segmentText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  actionDisabled: {
    opacity: 0.4,
  },
  textActionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  actionSep: {
    width: 1,
    height: 14,
    marginHorizontal: 6,
  },
  list: {
    marginTop: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
  feedCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    position: 'relative',
  },
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  notifIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 1,
  },
  notifBodyCol: {
    flex: 1,
  },
  notifTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginLeft: spacing.sm,
  },
  notifDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  metaTag: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewAllBtn: {
    marginTop: spacing.md,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  viewAllText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
