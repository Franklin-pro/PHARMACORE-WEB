import { getToken } from 'firebase/messaging';
import api from './api';
import { firebaseConfig, firebaseVapidKey, getFirebaseMessaging, isFirebaseConfigured } from '../firebase';

const SW_PATH = '/firebase-messaging-sw.js';
const TOKEN_ENDPOINT = import.meta.env.VITE_FCM_TOKEN_ENDPOINT || '/notifications/fcm-token/';

const buildServiceWorkerUrl = () => {
  const params = new URLSearchParams();

  Object.entries({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
    measurementId: firebaseConfig.measurementId,
  }).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return query ? `${SW_PATH}?${query}` : SW_PATH;
};

export const getNotificationLink = (payload = {}) => {
  const data = payload.data || payload;
  const candidate =
    data.deep_link ||
    data.deepLink ||
    data.click_action ||
    data.clickAction ||
    data.link ||
    data.url ||
    data.path;

  if (!candidate || typeof candidate !== 'string') {
    return '/notifications';
  }

  try {
    const url = new URL(candidate, window.location.origin);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : candidate;
  } catch (error) {
    return candidate.startsWith('/') ? candidate : `/${candidate}`;
  }
};

export const getNotificationText = (payload = {}) => {
  const notification = payload.notification || {};
  const data = payload.data || {};

  return {
    title: notification.title || data.title || 'New notification',
    body: notification.body || data.body || data.message || 'Open Pharmalinkr to view details.',
    link: getNotificationLink(payload),
  };
};

export const pushNotificationService = {
  isAvailable: () =>
    isFirebaseConfigured &&
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator,

  getPermission: () => {
    if (!('Notification' in window)) {
      return 'unsupported';
    }

    return Notification.permission;
  },

  requestPermission: async () => {
    if (!pushNotificationService.isAvailable()) {
      return 'unsupported';
    }

    return Notification.requestPermission();
  },

  registerServiceWorker: async () => {
    if (!pushNotificationService.isAvailable()) {
      return null;
    }

    return navigator.serviceWorker.register(buildServiceWorkerUrl(), {
      scope: '/',
      updateViaCache: 'none',
    });
  },

  getToken: async (serviceWorkerRegistration) => {
    const messaging = await getFirebaseMessaging();

    if (!messaging || Notification.permission !== 'granted') {
      return null;
    }

    return getToken(messaging, {
      vapidKey: firebaseVapidKey,
      serviceWorkerRegistration,
    });
  },

  registerTokenWithApi: async (token, { tenantId, role } = {}) => {
    if (!token) {
      return null;
    }

    const response = await api.post(TOKEN_ENDPOINT, {
      token,
      tenant_id: tenantId || null,
      role: role || null,
      platform: 'web',
      provider: 'firebase',
      browser: navigator.userAgent,
      permission: Notification.permission,
    });

    return response.data;
  },
};
