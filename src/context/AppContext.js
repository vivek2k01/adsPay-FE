import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { Linking } from 'react-native';
import {
  banners as fallbackBanners,
  accountBanners as fallbackAccountBanners,
  editProfileBanners as fallbackEditProfileBanners,
  bannersByScreen as fallbackBannersByScreen,
  offers as fallbackOffers,
  categories as fallbackCategories,
  adQueue as fallbackAds,
  notifications as fallbackNotifications,
  vouchers as fallbackVouchers,
  performance as mockPerformance,
} from '../constants/mockData';
import { getTheme } from '../constants/theme';
import { api } from '../utils/api';
import GlobalModal from '../components/GlobalModal';

const AppContext = createContext(null);

const DEFAULT_SETTINGS = {
  theme: 'dark',
  pushNotifications: true,
  dailyReminder: true,
  autoPlayAds: true,
  wifiOnlyVideo: false,
};

export function AppProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({
    name: 'Rahul Sharma',
    email: 'rahul.sharma@email.com',
    phone: '+91 98765 43210',
    upiId: 'rahul.sharma@okaxis',
  });
  const [wallet, setWallet] = useState(mockPerformance.walletBalance);
  const [todaysEarning, setTodaysEarning] = useState(mockPerformance.todaysEarning);
  const [totalAdsWatched, setTotalAdsWatched] = useState(mockPerformance.totalAdsWatched);
  const [totalHoursWatched, setTotalHoursWatched] = useState(mockPerformance.totalHoursWatched);
  const [streakDays, setStreakDays] = useState(5);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [transactions, setTransactions] = useState([]);

  const [banners, setBanners] = useState(fallbackBanners);
  const [accountBanners, setAccountBanners] = useState(fallbackAccountBanners);
  const [editProfileBanners, setEditProfileBanners] = useState(fallbackEditProfileBanners);
  const [bannersByScreen, setBannersByScreen] = useState(fallbackBannersByScreen);
  const [offers, setOffers] = useState(fallbackOffers);
  const [categories, setCategories] = useState(fallbackCategories);
  const [ads, setAds] = useState(fallbackAds);
  const [reactions, setReactions] = useState({});
  const [notifications, setNotifications] = useState(fallbackNotifications);
  const [vouchers, setVouchers] = useState(fallbackVouchers);
  const [backendConnected, setBackendConnected] = useState(false);

  const [modalState, setModalState] = useState({ visible: false });

  const theme = useMemo(
    () => getTheme(settings.theme || 'dark'),
    [settings.theme]
  );

  const showModal = useCallback((config) => {
    setModalState({ ...config, visible: true });
  }, []);

  const hideModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, visible: false }));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const applyUserPayload = useCallback((u) => {
    if (!u) return;
    setUser({
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      upiId: u.upiId || '',
    });
    if (typeof u.walletBalance === 'number') setWallet(u.walletBalance);
    if (typeof u.todaysEarning === 'number') setTodaysEarning(u.todaysEarning);
    if (typeof u.totalAdsWatched === 'number') setTotalAdsWatched(u.totalAdsWatched);
    if (typeof u.totalHoursWatched === 'number') setTotalHoursWatched(u.totalHoursWatched);
    if (typeof u.streakDays === 'number') setStreakDays(u.streakDays);
    if (u.settings) setSettings((prev) => ({ ...prev, ...u.settings }));
  }, []);

  const refreshFromBackend = useCallback(async ({ showSkeleton = false } = {}) => {
    if (!api.getAuthToken()) {
      setLoading(false);
      return;
    }
    if (showSkeleton) setLoading(true);
    try {
      const [homeData, adsData, accountData, notifData, voucherData] = await Promise.all([
        api.getHome(),
        api.getAds(),
        api.getAccount(),
        api.getNotifications(),
        api.getVouchers().catch(() => ({})),
      ]);

      if (homeData.bannersByScreen) setBannersByScreen((prev) => ({ ...prev, ...homeData.bannersByScreen }));
      if (homeData.banners?.length) setBanners(homeData.banners);
      if (homeData.accountBanners?.length) setAccountBanners(homeData.accountBanners);
      if (homeData.editProfileBanners?.length) setEditProfileBanners(homeData.editProfileBanners);
      if (homeData.offers?.length) setOffers(homeData.offers);
      if (homeData.categories?.length) setCategories(homeData.categories);
      if (homeData.stats) {
        setWallet(homeData.stats.walletBalance);
        setTodaysEarning(homeData.stats.todaysEarning);
        setTotalAdsWatched(homeData.stats.totalAdsWatched);
        setTotalHoursWatched(homeData.stats.totalHoursWatched);
        if (typeof homeData.stats.streakDays === 'number') {
          setStreakDays(homeData.stats.streakDays);
        }
      }
      if (adsData.ads?.length) setAds(adsData.ads);
      if (adsData.reactions) setReactions(adsData.reactions);
      if (accountData.user) applyUserPayload(accountData.user);
      if (Array.isArray(accountData.transactions)) setTransactions(accountData.transactions);
      if (Array.isArray(notifData.notifications)) setNotifications(notifData.notifications);
      if (Array.isArray(voucherData?.vouchers)) setVouchers(voucherData.vouchers);
      setBackendConnected(true);
    } catch (_err) {
      setBackendConnected(false);
    } finally {
      setLoading(false);
    }
  }, [applyUserPayload]);

  useEffect(() => {
    api.setUnauthorizedHandler(() => {
      api.setAuthToken(null);
      setIsAuthenticated(false);
      setBackendConnected(false);
    });
    if (api.getAuthToken()) {
      refreshFromBackend({ showSkeleton: true });
    }
    return () => api.setUnauthorizedHandler(null);
  }, [refreshFromBackend]);

  const claimOffer = useCallback(async (offerId) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, claimed: true } : o))
    );
    try {
      const res = await api.claimOffer(offerId);
      if (res.offer) {
        setOffers((prev) => prev.map((o) => (o.id === offerId ? res.offer : o)));
      }
    } catch (_err) {
      // Optimistic state kept
    }
  }, []);

  const markNotificationRead = useCallback(async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    try {
      const res = await api.markNotificationRead(id);
      if (Array.isArray(res.notifications)) setNotifications(res.notifications);
    } catch (_err) {
      // Optimistic state kept
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      const res = await api.markAllNotificationsRead();
      if (Array.isArray(res.notifications)) setNotifications(res.notifications);
    } catch (_err) {
      // Optimistic state kept
    }
  }, []);

  const clearAllNotifications = useCallback(async () => {
    setNotifications([]);
    try {
      await api.clearNotifications();
    } catch (_err) {
      // Optimistic state kept
    }
  }, []);

  const startAdSession = useCallback(async (adId) => {
    try {
      const res = await api.startAdSession(adId);
      return res.sessionId;
    } catch (_err) {
      return null;
    }
  }, []);

  const creditAdReward = useCallback(async (ad, sessionId) => {
    if (sessionId) {
      try {
        const res = await api.completeAdSession(ad.id, sessionId);
        if (res.stats) {
          setWallet(res.stats.walletBalance);
          setTodaysEarning(res.stats.todaysEarning);
          setTotalAdsWatched(res.stats.totalAdsWatched);
          setTotalHoursWatched(res.stats.totalHoursWatched);
          if (res.transaction) {
            setTransactions((prev) => [res.transaction, ...prev]);
          }
          setBackendConnected(true);
          return;
        }
      } catch (_err) {
        // Fallback below
      }
    }

    setWallet((w) => w + ad.reward);
    setTodaysEarning((e) => e + ad.reward);
    setTotalAdsWatched((n) => n + 1);
    setTotalHoursWatched((h) => h + ad.durationSec / 3600);
  }, []);

  const toggleAdReaction = useCallback(async (adId, kind) => {
    setReactions((prev) => {
      const current = prev[adId] || null;
      const next = current === kind ? null : kind;
      setAds((prevAds) =>
        prevAds.map((ad) => {
          if (ad.id !== adId) return ad;
          let likes = ad.likes ?? 0;
          let dislikes = ad.dislikes ?? 0;
          if (current === 'like') likes = Math.max(0, likes - 1);
          if (current === 'dislike') dislikes = Math.max(0, dislikes - 1);
          if (next === 'like') likes += 1;
          if (next === 'dislike') dislikes += 1;
          return { ...ad, likes, dislikes };
        })
      );
      return { ...prev, [adId]: next };
    });

    try {
      const res = await api.reactToAd(adId, kind);
      setReactions((prev) => ({
        ...prev,
        [adId]: res.reaction,
      }));
      setAds((prevAds) =>
        prevAds.map((ad) =>
          ad.id === adId
            ? { ...ad, likes: res.likes ?? ad.likes, dislikes: res.dislikes ?? ad.dislikes }
            : ad
        )
      );
    } catch (_err) {
      // Optimistic state kept
    }
  }, []);

  const updateUserProfile = useCallback(
    async (payload) => {
      const res = await api.updateProfile(payload);
      applyUserPayload(res.user);
      return res.user;
    },
    [applyUserPayload]
  );

  const updateUserSettings = useCallback(async (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    try {
      const res = await api.updateSettings(patch);
      if (res.settings) setSettings((prev) => ({ ...prev, ...res.settings }));
    } catch (_err) {
      // Optimistic toggle kept if offline
    }
  }, []);

  const setThemeMode = useCallback(
    (mode) => updateUserSettings({ theme: mode === 'light' ? 'light' : 'dark' }),
    [updateUserSettings]
  );

  const toggleTheme = useCallback(
    () => updateUserSettings({ theme: theme.isDark ? 'light' : 'dark' }),
    [theme.isDark, updateUserSettings]
  );

  const withdrawFromWallet = useCallback(
    async ({ amount, upiId, method = 'UPI' }) => {
      const res = await api.withdraw({ amount, upiId, method });
      setWallet(res.walletBalance);
      if (res.user) applyUserPayload(res.user);
      if (res.transaction) {
        setTransactions((prev) => [res.transaction, ...prev]);
      }
      return res;
    },
    [applyUserPayload]
  );

  const requestOtp = useCallback(async ({ mobile }) => {
    return api.requestOtp({ mobile });
  }, []);

  const verifyOtpLogin = useCallback(
    async ({ mobile, otp }) => {
      const res = await api.verifyOtp({ mobile, otp });
      if (res.token) api.setAuthToken(res.token);
      applyUserPayload(res.user);
      setIsAuthenticated(true);
      await refreshFromBackend({ showSkeleton: true });
      return res;
    },
    [applyUserPayload, refreshFromBackend]
  );

  const login = useCallback(
    async (payload) => verifyOtpLogin(payload),
    [verifyOtpLogin]
  );

  const register = useCallback(
    async (payload) => {
      const res = await api.register(payload);
      if (res.token) api.setAuthToken(res.token);
      applyUserPayload(res.user);
      setIsAuthenticated(true);
      await refreshFromBackend({ showSkeleton: true });
      return res;
    },
    [applyUserPayload, refreshFromBackend]
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch (_err) {
      // Proceed with local sign-out
    }
    api.setAuthToken(null);
    setBackendConnected(false);
    setIsAuthenticated(false);
  }, []);

  const savedVouchers = useMemo(
    () =>
      vouchers
        .filter((v) => v.saved)
        .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()),
    [vouchers]
  );

  const scratchVoucher = useCallback(async (id) => {
    const res = await api.scratchVoucher(id);
    if (res?.voucher) {
      setVouchers((prev) => prev.map((v) => (v.id === id ? res.voucher : v)));
      return res.voucher;
    }
    return null;
  }, []);

  const saveVoucher = useCallback(async (id) => {
    const res = await api.saveVoucher(id);
    if (res?.voucher) {
      setVouchers((prev) => prev.map((v) => (v.id === id ? res.voucher : v)));
      return res.voucher;
    }
    return null;
  }, []);

  const removeSavedVoucher = useCallback(async (id) => {
    const res = await api.unsaveVoucher(id);
    if (res?.voucher) {
      setVouchers((prev) => prev.map((v) => (v.id === id ? res.voucher : v)));
      return res.voucher;
    }
    return null;
  }, []);

  const redeemVoucher = useCallback(
    async (voucher) => {
      const url = voucher?.redeemUrl;
      if (!url) {
        showModal({
          title: 'Redeem Link Unavailable',
          message: 'Please scratch the voucher card first to unlock its redeem URL.',
          tone: 'danger',
        });
        return;
      }
      try {
        await Linking.openURL(url);
      } catch (_err) {
        showModal({
          title: 'Could Not Open Browser',
          message: `Unable to open ${url} on this device.`,
          tone: 'danger',
        });
      }
    },
    [showModal]
  );

  const value = {
    isAuthenticated,
    loading,
    theme,
    isDark: theme.isDark,
    themeMode: theme.mode,
    setThemeMode,
    toggleTheme,
    user,
    wallet,
    todaysEarning,
    totalAdsWatched,
    totalHoursWatched,
    streakDays,
    settings,
    transactions,
    banners,
    accountBanners,
    editProfileBanners,
    bannersByScreen,
    offers,
    categories,
    ads,
    reactions,
    notifications,
    unreadCount,
    vouchers,
    savedVouchers,
    backendConnected,
    showModal,
    hideModal,
    refreshFromBackend,
    claimOffer,
    markNotificationRead,
    markAllNotificationsRead,
    clearAllNotifications,
    scratchVoucher,
    saveVoucher,
    removeSavedVoucher,
    redeemVoucher,
    startAdSession,
    creditAdReward,
    toggleAdReaction,
    updateUserProfile,
    updateUserSettings,
    withdrawFromWallet,
    requestOtp,
    verifyOtpLogin,
    login,
    register,
    logout,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <GlobalModal {...modalState} theme={theme} onClose={hideModal} />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export function useTheme() {
  const { theme, toggleTheme, setThemeMode } = useApp();
  return { ...theme, toggleTheme, setThemeMode };
}
