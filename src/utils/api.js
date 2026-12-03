import { NativeModules, Platform } from 'react-native';

function getDevHost() {
  const scriptURL = NativeModules?.SourceCode?.scriptURL;
  if (typeof scriptURL === 'string') {
    const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
    if (match?.[1]) return match[1];
  }
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || `http://${getDevHost()}:4000/api`;

let authToken = null;
let onUnauthorized = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = typeof handler === 'function' ? handler : null;
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && !path.startsWith('/auth/')) {
      onUnauthorized?.();
    }
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  setAuthToken,
  getAuthToken,
  setUnauthorizedHandler,

  // Auth (Mobile + OTP + HMAC Token)
  requestOtp: ({ mobile }) =>
    request('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    }),
  verifyOtp: ({ mobile, otp }) =>
    request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile, otp }),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  // Home, Keyed Screen Banners & Offers
  getHome: () => request('/home'),
  getBanners: (screenKey) =>
    request(screenKey ? `/banners?screenKey=${encodeURIComponent(screenKey)}` : '/banners'),
  claimOffer: (offerId) =>
    request(`/offers/${encodeURIComponent(offerId)}/claim`, {
      method: 'POST',
    }),

  // Ads
  getAds: (category) =>
    request(category ? `/ads?category=${encodeURIComponent(category)}` : '/ads'),
  startAdSession: (adId) =>
    request(`/ads/${encodeURIComponent(adId)}/start`, { method: 'POST' }),
  completeAdSession: (adId, sessionId) =>
    request(`/ads/${encodeURIComponent(adId)}/complete`, {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    }),
  reactToAd: (adId, reaction) =>
    request(`/ads/${encodeURIComponent(adId)}/react`, {
      method: 'POST',
      body: JSON.stringify({ reaction }),
    }),

  // Account, Wallet, Performance, Settings
  getAccount: () => request('/account'),
  updateProfile: (payload) =>
    request('/account/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateSettings: (payload) =>
    request('/account/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getPerformance: () => request('/account/performance'),
  withdraw: (payload) =>
    request('/account/withdraw', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Support
  getSupport: () => request('/support'),
  createSupportTicket: (payload) =>
    request('/support/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) =>
    request(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
  markAllNotificationsRead: () =>
    request('/notifications/read-all', { method: 'POST' }),
  clearNotifications: () =>
    request('/notifications', { method: 'DELETE' }),

  // Vouchers & Scratch Cards
  getVouchers: () => request('/vouchers'),
  getSavedVouchers: () => request('/vouchers/saved'),
  scratchVoucher: (id) =>
    request(`/vouchers/${encodeURIComponent(id)}/scratch`, { method: 'POST' }),
  saveVoucher: (id) =>
    request(`/vouchers/${encodeURIComponent(id)}/save`, { method: 'POST' }),
  unsaveVoucher: (id) =>
    request(`/vouchers/${encodeURIComponent(id)}/save`, { method: 'DELETE' }),
};
