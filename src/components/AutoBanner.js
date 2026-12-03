import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp, useTheme } from '../context/AppContext';
import { radius, spacing } from '../constants/theme';

const AUTO_INTERVAL = 3800;

/**
 * Global non-clickable display ad banner slider keyed by `screenKey`.
 * Each screen receives dedicated backend-driven ads via `bannersByScreen[screenKey]`.
 */
export default function AutoBanner({ screenKey, data = [], height = 136 }) {
  const { bannersByScreen } = useApp();
  const { isDark, colors } = useTheme();
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor(Math.max(200, width - spacing.md * 2));
  const listRef = useRef(null);
  const indexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(() => {
    const raw = screenKey ? bannersByScreen?.[screenKey] || data : data;
    return (raw || []).filter((item) => item && item.active !== false);
  }, [screenKey, bannersByScreen, data]);

  useEffect(() => {
    indexRef.current = 0;
    setActiveIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [screenKey, slides.length]);

  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const timer = setInterval(() => {
      if (isDraggingRef.current) return;
      indexRef.current = (indexRef.current + 1) % slides.length;
      listRef.current?.scrollToOffset({
        offset: indexRef.current * cardWidth,
        animated: true,
      });
      setActiveIndex(indexRef.current);
    }, AUTO_INTERVAL);
    return () => clearInterval(timer);
  }, [slides, cardWidth]);

  const onMomentumEnd = (e) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    const clamped = Math.max(0, Math.min(idx, slides.length - 1));
    indexRef.current = clamped;
    setActiveIndex(clamped);
  };

  if (!slides || slides.length === 0) return null;

  const visualWidth = Math.round(height * 0.92);
  const compact = height < 135;

  return (
    <View>
      <View style={[styles.sliderFrame, { width: cardWidth, height }]}>
        <FlatList
          ref={listRef}
          data={slides}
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
          getItemLayout={(_, i) => ({
            length: cardWidth,
            offset: cardWidth * i,
            index: i,
          })}
          renderItem={({ item }) => {
            const fadeColors = isDark
              ? [colors.surface, 'rgba(18,31,56,0.28)', 'transparent']
              : [colors.surface, 'rgba(255,255,255,0.35)', 'transparent'];

            return (
              <View
                style={[
                  styles.card,
                  {
                    width: cardWidth,
                    height,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.leftCol, compact && { paddingVertical: 8 }]}>
                  <View
                    style={[
                      styles.tagPill,
                      { backgroundColor: colors.primarySoft, marginBottom: compact ? 4 : 6 },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: colors.primary }]}>
                      {item.tag || 'SPONSORED AD'}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.title,
                      { color: colors.textPrimary },
                      compact && { fontSize: 14.5, lineHeight: 18 },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.subtitle,
                      { color: colors.textSecondary },
                      compact && { fontSize: 11.5, marginTop: 2 },
                    ]}
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>

                  <View style={[styles.adMetaRow, compact && { marginTop: 5 }]}>
                    <Ionicons name="megaphone-outline" size={11} color={colors.textMuted} />
                    <Text style={[styles.adMetaText, { color: colors.textMuted }]}>
                      Sponsored • Brand Ad
                    </Text>
                  </View>
                </View>

                {!!item.imageUrl && (
                  <View style={[styles.visualWrap, { width: visualWidth }]}>
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.visualImg}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={fadeColors}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={styles.visualFade}
                    />
                  </View>
                )}
              </View>
            );
          }}
        />
      </View>

      {slides.length > 1 && (
        <View style={styles.dots}>
          {slides.map((item, i) => (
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sliderFrame: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  leftCol: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 8,
    justifyContent: 'center',
  },
  tagPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  adMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  adMetaText: {
    fontSize: 10.5,
    fontWeight: '600',
    marginLeft: 4,
  },
  visualWrap: {
    height: '100%',
    position: 'relative',
  },
  visualImg: {
    width: '100%',
    height: '100%',
  },
  visualFade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 36,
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
