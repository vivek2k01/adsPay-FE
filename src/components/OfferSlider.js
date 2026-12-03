import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const AUTO_INTERVAL = 4200;

export default function OfferSlider({ data = [] }) {
  const { claimOffer, showModal } = useApp();
  const { colors, type } = useTheme();
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor(Math.max(200, width - spacing.md * 2));
  const listRef = useRef(null);
  const indexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!data || data.length <= 1) return;
    const timer = setInterval(() => {
      if (isDraggingRef.current) return;
      indexRef.current = (indexRef.current + 1) % data.length;
      listRef.current?.scrollToOffset({
        offset: indexRef.current * cardWidth,
        animated: true,
      });
      setActiveIndex(indexRef.current);
    }, AUTO_INTERVAL);
    return () => clearInterval(timer);
  }, [data, cardWidth]);

  const onMomentumEnd = (e) => {
    if (cardWidth <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    const clamped = Math.max(0, Math.min(idx, data.length - 1));
    indexRef.current = clamped;
    setActiveIndex(clamped);
  };

  const onClaim = (offer) => {
    claimOffer(offer.id);
    showModal({
      title: offer.title,
      message: `${offer.subtitle}\n\nApply this promo code on ${offer.brand}.`,
      highlightText: offer.code,
      tone: 'teal',
      icon: 'pricetag-outline',
      confirmText: 'Got it',
    });
  };

  if (!data || data.length === 0) return null;

  return (
    <View>
      <View style={[styles.sliderFrame, { width: cardWidth }]}>
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(item) => item.id}
          horizontal
          snapToInterval={cardWidth}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={() => {
            isDraggingRef.current = true;
          }}
          onScrollEndDrag={() => {
            isDraggingRef.current = false;
          }}
          onMomentumScrollEnd={onMomentumEnd}
          onScrollToIndexFailed={() => {}}
          getItemLayout={(_, i) => ({ length: cardWidth, offset: cardWidth * i, index: i })}
          renderItem={({ item }) => {
            const isClaimed = !!item.claimed;
            return (
              <View
                style={[
                  styles.card,
                  {
                    width: cardWidth,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.topRow}>
                  <View style={styles.brandRow}>
                    <View style={[styles.tagPill, { backgroundColor: colors.primarySoft }]}>
                      <Text style={[styles.tagText, { color: colors.primary }]}>
                        {item.tag || 'Offer'}
                      </Text>
                    </View>
                    <Text style={[type.caption, { color: colors.textSecondary, fontWeight: '600' }]}>
                      {item.brand}
                    </Text>
                  </View>

                  <View style={[styles.badgePill, { backgroundColor: colors.success + '1A' }]}>
                    <Text style={[styles.badgeText, { color: colors.success }]}>{item.badge}</Text>
                  </View>
                </View>

                <View style={styles.bodyRow}>
                  {!!item.imageUrl && (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={[styles.offerThumb, { borderColor: colors.border }]}
                      resizeMode="cover"
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[type.h1, styles.title]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[type.body, styles.subtitle]} numberOfLines={2}>
                      {item.subtitle}
                    </Text>
                  </View>
                </View>

                <View style={styles.footerRow}>
                  <View
                    style={[
                      styles.codeBox,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: colors.primary + '55',
                      },
                    ]}
                  >
                    <Ionicons name="pricetag-outline" size={14} color={colors.primary} />
                    <Text style={[styles.codeText, { color: colors.primary }]}>{item.code}</Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.claimBtn,
                      { backgroundColor: colors.primary },
                      isClaimed && {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primary,
                        borderWidth: 1,
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() => onClaim(item)}
                  >
                    <Text
                      style={[
                        styles.claimText,
                        { color: isClaimed ? colors.primary : colors.onAccent },
                      ]}
                    >
                      {isClaimed ? 'Unlocked ✓' : 'View Offer'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </View>

      <View style={styles.dots}>
        {data.map((item, i) => (
          <View
            key={item.id}
            style={[
              styles.dot,
              { backgroundColor: colors.border },
              i === activeIndex && [styles.dotActive, { backgroundColor: colors.primary }],
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sliderFrame: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm + 2,
  },
  offerThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    marginRight: spacing.md,
  },
  title: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
    minHeight: 36,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 7,
  },
  codeText: {
    fontWeight: '800',
    fontSize: 12,
    marginLeft: 6,
    letterSpacing: 0.7,
  },
  claimBtn: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  claimText: {
    fontSize: 12,
    fontWeight: '800',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
  },
});
