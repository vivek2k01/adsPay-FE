import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Share,
  AppState,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AdSkeleton } from '../components/Skeleton';
import { useApp } from '../context/AppContext';
import { colors, radius, spacing, type } from '../constants/theme';

export default function AdScreen({ route, navigation }) {
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { loading, ads, reactions, startAdSession, creditAdReward, toggleAdReaction } = useApp();

  const selectedCategory = route?.params?.category || null;
  const displayAds = useMemo(() => {
    if (!selectedCategory) return ads;
    const matched = ads.filter(
      (a) => a.category.toLowerCase() === selectedCategory.toLowerCase()
    );
    return matched.length > 0 ? matched : ads;
  }, [ads, selectedCategory]);

  const listRef = useRef(null);
  const [containerHeight, setContainerHeight] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingById, setRemainingById] = useState({});
  const [creditedIds, setCreditedIds] = useState({});
  const [expandedMap, setExpandedMap] = useState({});
  const [imageReadyMap, setImageReadyMap] = useState({});
  const [imageErrorMap, setImageErrorMap] = useState({});
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  const creditedRef = useRef(new Set());
  const remainingRef = useRef({});
  const sessionIdRef = useRef(null);

  const currentAd = displayAds[currentIndex];
  const isCurrentLocked = currentAd ? !creditedIds[currentAd.id] : false;

  useEffect(() => {
    setCurrentIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [selectedCategory]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      setAppActive(next === 'active');
    });
    return () => sub.remove();
  }, []);

  // Initialize per-ad timer & server watch session when active ad changes
  useEffect(() => {
    if (!currentAd) return;
    const adId = currentAd.id;
    const alreadyCredited = creditedRef.current.has(adId);
    sessionIdRef.current = null;

    if (alreadyCredited) return;

    if (remainingRef.current[adId] === undefined) {
      remainingRef.current[adId] = currentAd.durationSec;
      setRemainingById((prev) =>
        prev[adId] === undefined ? { ...prev, [adId]: currentAd.durationSec } : prev
      );
    }

    let cancelled = false;
    startAdSession(adId).then((sid) => {
      if (!cancelled) sessionIdRef.current = sid;
    });

    return () => {
      cancelled = true;
    };
  }, [currentIndex, currentAd?.id, startAdSession]);

  // Countdown pauses when app is backgrounded or user switches to another tab
  useEffect(() => {
    if (!currentAd || !isFocused || !isCurrentLocked) return;
    const adId = currentAd.id;

    const interval = setInterval(() => {
      if (!appActive) return;
      const currentRemaining = remainingRef.current[adId] ?? currentAd.durationSec;
      const nextVal = Math.max(0, currentRemaining - 1);
      remainingRef.current[adId] = nextVal;
      setRemainingById({ ...remainingRef.current });

      if (nextVal <= 0) {
        clearInterval(interval);
        if (!creditedRef.current.has(adId)) {
          creditedRef.current.add(adId);
          setCreditedIds((c) => ({ ...c, [adId]: true }));
          creditAdReward(currentAd, sessionIdRef.current);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, currentAd?.id, isFocused, appActive, isCurrentLocked, creditAdReward]);

  const updateIndexFromOffset = useCallback(
    (offsetY) => {
      if (containerHeight <= 0) return;
      const idx = Math.round(offsetY / containerHeight);
      const clamped = Math.max(0, Math.min(idx, displayAds.length - 1));
      setCurrentIndex((prev) => (prev === clamped ? prev : clamped));
    },
    [containerHeight, displayAds.length]
  );

  const onScroll = useCallback(
    (e) => {
      updateIndexFromOffset(e.nativeEvent.contentOffset.y);
    },
    [updateIndexFromOffset]
  );

  const onMomentumEnd = useCallback(
    (e) => {
      updateIndexFromOffset(e.nativeEvent.contentOffset.y);
    },
    [updateIndexFromOffset]
  );

  const toggleExpand = (adId) => {
    setExpandedMap((prev) => ({ ...prev, [adId]: !prev[adId] }));
  };

  const onShare = async (ad) => {
    try {
      await Share.share({
        message: `Check out this ad: "${ad.title}" by ${ad.uploader} — on AdEarn.`,
      });
    } catch (_err) {
      // Share sheet dismissed
    }
  };

  return (
    <View
      style={styles.container}
      onLayout={(e) => {
        const h = Math.round(e.nativeEvent.layout.height);
        if (h > 0 && h !== containerHeight) {
          setContainerHeight(h);
        }
      }}
    >
      {loading ? (
        <AdSkeleton />
      ) : containerHeight > 0 && (
        <FlatList
          ref={listRef}
          data={displayAds}
          keyExtractor={(item) => item.id}
          extraData={{ currentIndex, creditedIds, remainingById, reactions, expandedMap }}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          snapToInterval={containerHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          scrollEnabled={!isCurrentLocked}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={onMomentumEnd}
          getItemLayout={(_, i) => ({
            length: containerHeight,
            offset: containerHeight * i,
            index: i,
          })}
          renderItem={({ item }) => {
            const isCurrent = item.id === currentAd?.id;
            const reaction = reactions[item.id];
            const isExpanded = !!expandedMap[item.id];
            const isImageReady = !!imageReadyMap[item.id];
            const hasImageError = !!imageErrorMap[item.id];
            const isCredited = !!creditedIds[item.id];
            const itemRemaining = remainingById[item.id] ?? item.durationSec;
            const brandColor = item.accentColor || colors.teal;

            return (
              <View style={[styles.reelSlide, { height: containerHeight }]}>
                {/* Immersive Reels Image Ad: blurred ambient backdrop + crisp centered image */}
                {item.imageUrl && !hasImageError ? (
                  <>
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={StyleSheet.absoluteFillObject}
                      resizeMode="cover"
                      blurRadius={20}
                    />
                    <View style={styles.backdropTint} />
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.heroImage}
                      resizeMode="contain"
                      onLoad={() =>
                        setImageReadyMap((prev) => ({ ...prev, [item.id]: true }))
                      }
                      onError={() =>
                        setImageErrorMap((prev) => ({ ...prev, [item.id]: true }))
                      }
                    />
                  </>
                ) : null}

                {(!isImageReady || hasImageError) && (
                  <View style={styles.fallbackBox}>
                    {!hasImageError && item.imageUrl ? (
                      <ActivityIndicator size="large" color={colors.teal} />
                    ) : (
                      <Ionicons name={item.uploaderIcon || 'image-outline'} size={64} color={brandColor} />
                    )}
                    <Text style={styles.fallbackTitle}>{item.title}</Text>
                    <Text style={styles.fallbackCategory}>{item.category}</Text>
                  </View>
                )}

                {/* Top gradient scrim */}
                <LinearGradient
                  colors={['rgba(7,14,26,0.86)', 'rgba(7,14,26,0)']}
                  style={[styles.topGradient, { height: insets.top + 84 }]}
                  pointerEvents="none"
                />

                {/* Bottom gradient scrim */}
                <LinearGradient
                  colors={['rgba(7,14,26,0)', 'rgba(7,14,26,0.94)']}
                  style={styles.bottomGradient}
                  pointerEvents="none"
                />

                {/* Top Bar: Category left, Timer right */}
                <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
                  <View style={styles.topLeft}>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryTag}>{item.category}</Text>
                    </View>
                    {selectedCategory && (
                      <TouchableOpacity
                        style={styles.clearFilterBtn}
                        onPress={() => navigation.setParams({ category: null })}
                      >
                        <Text style={styles.clearFilterText}>All Ads</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.topRight}>
                    {!isCredited ? (
                      <View style={styles.timerPill}>
                        <Ionicons name="time-outline" size={14} color={colors.gold} />
                        <Text style={styles.timerText}>{itemRemaining}s</Text>
                      </View>
                    ) : (
                      <View style={[styles.timerPill, styles.timerPillDone]}>
                        <Ionicons name="checkmark-circle" size={15} color={colors.bg} />
                        <Text style={styles.timerDoneText}>Earned</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Bottom Reels Overlay: Caption/Uploader Left + Action Rail Right */}
                <View
                  style={[
                    styles.bottomOverlay,
                    { bottom: 88 + Math.max(0, insets.bottom - 10) },
                  ]}
                >
                  {/* Left: Advertiser icon + name, title, expandable description */}
                  <View style={styles.captionCol}>
                    <View style={styles.uploaderRow}>
                      <View style={[styles.uploaderAvatar, { backgroundColor: brandColor }]}>
                        <Ionicons
                          name={item.uploaderIcon || 'megaphone'}
                          size={18}
                          color={colors.bg}
                        />
                      </View>
                      <View style={styles.uploaderMeta}>
                        <Text style={styles.uploaderName} numberOfLines={1}>
                          {item.uploader}
                        </Text>
                        <Text style={styles.sponsoredLabel}>Sponsored Ad</Text>
                      </View>
                    </View>

                    <Text style={styles.adTitle} numberOfLines={isExpanded ? 3 : 1}>
                      {item.title}
                    </Text>

                    {!!item.description && (
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => toggleExpand(item.id)}
                      >
                        <Text
                          style={styles.adDescription}
                          numberOfLines={isExpanded ? undefined : 2}
                        >
                          {item.description}
                        </Text>
                        <Text style={styles.viewMoreText}>
                          {isExpanded ? 'View less' : 'View more'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Right: Reward badge on top, then Like, Dislike, Share */}
                  <View style={styles.rightRail}>
                    <View
                      style={[
                        styles.rewardBadge,
                        isCredited && styles.rewardBadgeCredited,
                      ]}
                    >
                      <Ionicons
                        name={isCredited ? 'checkmark-done' : 'cash-outline'}
                        size={16}
                        color={isCredited ? colors.bg : colors.gold}
                      />
                      <Text
                        style={[
                          styles.rewardAmount,
                          isCredited && styles.rewardAmountCredited,
                        ]}
                      >
                        +₹{item.reward}
                      </Text>
                      <Text
                        style={[
                          styles.rewardSub,
                          isCredited && styles.rewardSubCredited,
                        ]}
                      >
                        {isCredited ? 'Earned' : 'Watch'}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.railBtn}
                      activeOpacity={0.75}
                      onPress={() => toggleAdReaction(item.id, 'like')}
                    >
                      <View
                        style={[
                          styles.railIconCircle,
                          reaction === 'like' && styles.railIconLikeActive,
                        ]}
                      >
                        <Ionicons
                          name={reaction === 'like' ? 'thumbs-up' : 'thumbs-up-outline'}
                          size={22}
                          color={reaction === 'like' ? colors.teal : colors.textPrimary}
                        />
                      </View>
                      <Text style={styles.railCount}>{item.likes ?? 0}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.railBtn}
                      activeOpacity={0.75}
                      onPress={() => toggleAdReaction(item.id, 'dislike')}
                    >
                      <View
                        style={[
                          styles.railIconCircle,
                          reaction === 'dislike' && styles.railIconDislikeActive,
                        ]}
                      >
                        <Ionicons
                          name={reaction === 'dislike' ? 'thumbs-down' : 'thumbs-down-outline'}
                          size={22}
                          color={reaction === 'dislike' ? colors.danger : colors.textPrimary}
                        />
                      </View>
                      <Text style={styles.railCount}>{item.dislikes ?? 'Dislike'}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.railBtn}
                      activeOpacity={0.75}
                      onPress={() => onShare(item)}
                    >
                      <View style={styles.railIconCircle}>
                        <Ionicons
                          name="paper-plane-outline"
                          size={21}
                          color={colors.textPrimary}
                        />
                      </View>
                      <Text style={styles.railCount}>Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070E1A',
  },
  reelSlide: {
    width: '100%',
    backgroundColor: '#070E1A',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  backdropTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7,14,26,0.45)',
  },
  heroImage: {
    width: '100%',
    height: '76%',
  },
  fallbackBox: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  fallbackTitle: {
    ...type.h2,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  fallbackCategory: {
    ...type.caption,
    color: colors.teal,
    marginTop: spacing.xs,
    textTransform: 'uppercase',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 300,
  },
  topBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryPill: {
    backgroundColor: 'rgba(11,21,38,0.72)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.teal + '66',
  },
  categoryTag: {
    ...type.caption,
    color: colors.teal,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  clearFilterBtn: {
    backgroundColor: 'rgba(11,21,38,0.72)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    marginLeft: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clearFilterText: {
    ...type.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11,21,38,0.82)',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  timerPillDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  timerText: {
    color: colors.gold,
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 4,
  },
  timerDoneText: {
    color: colors.bg,
    fontWeight: '800',
    fontSize: 12,
    marginLeft: 4,
  },
  bottomOverlay: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  captionCol: {
    flex: 1,
    marginRight: spacing.md,
  },
  uploaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  uploaderAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.textPrimary,
  },
  uploaderMeta: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  uploaderName: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  sponsoredLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
  },
  adTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  adDescription: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  viewMoreText: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  rightRail: {
    alignItems: 'center',
    width: 62,
  },
  rewardBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,21,38,0.88)',
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderRadius: radius.md,
    paddingHorizontal: 8,
    paddingVertical: 7,
    marginBottom: spacing.md,
    width: '100%',
  },
  rewardBadgeCredited: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  rewardAmount: {
    color: colors.gold,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  rewardAmountCredited: {
    color: colors.bg,
  },
  rewardSub: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  rewardSubCredited: {
    color: colors.bg,
  },
  railBtn: {
    alignItems: 'center',
    marginBottom: spacing.sm + 4,
  },
  railIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(11,21,38,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  railIconLikeActive: {
    borderColor: colors.teal,
    backgroundColor: 'rgba(47,217,196,0.18)',
  },
  railIconDislikeActive: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(255,107,107,0.18)',
  },
  railCount: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
});
