import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onMessage } from 'firebase/messaging';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import useAuthStore from '../store/auth.store';
import { getFirebaseMessaging, isFirebaseConfigured } from '../firebase';
import {
  getNotificationLink,
  getNotificationText,
  pushNotificationService,
} from '../services/pushNotification.service';

const NotificationContext = createContext(null);

const TOKEN_STORAGE_KEY = 'fcm-registration';

const getStoredRegistration = () => {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_STORAGE_KEY) || '{}');
  } catch (error) {
    return {};
  }
};

const storeRegistration = (value) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(value));
};

export const NotificationProvider = ({ children }) => {
  const navigate = useNavigate();
  const { token: authToken, tenantId, role, user, isInitialized } = useAuthStore();
  const [permission, setPermission] = useState(() => pushNotificationService.getPermission());
  const [fcmToken, setFcmToken] = useState(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState(null);
  const registrationPromiseRef = useRef(null);

  const authenticated = Boolean(authToken && user);

  const navigateToNotification = useCallback(
    (payload) => {
      const link = getNotificationLink(payload);

      if (/^https?:\/\//i.test(link)) {
        window.location.assign(link);
        return;
      }

      navigate(link);
    },
    [navigate]
  );

  const ensureServiceWorker = useCallback(async () => {
    if (!registrationPromiseRef.current) {
      registrationPromiseRef.current = pushNotificationService.registerServiceWorker();
    }

    return registrationPromiseRef.current;
  }, []);

  const registerToken = useCallback(async () => {
    if (!authenticated || !isFirebaseConfigured || !pushNotificationService.isAvailable()) {
      return null;
    }

    setIsRegistering(true);
    setError(null);

    try {
      const serviceWorkerRegistration = await ensureServiceWorker();
      const nextToken = await pushNotificationService.getToken(serviceWorkerRegistration);

      if (!nextToken) {
        setFcmToken(null);
        return null;
      }

      const stored = getStoredRegistration();
      const identity = `${tenantId || ''}:${role || user?.role || ''}`;

      if (stored.token !== nextToken || stored.identity !== identity) {
        await pushNotificationService.registerTokenWithApi(nextToken, {
          tenantId,
          role: role || user?.role,
        });

        storeRegistration({
          token: nextToken,
          identity,
          registeredAt: new Date().toISOString(),
        });
      }

      setFcmToken(nextToken);
      return nextToken;
    } catch (registrationError) {
      console.error('Failed to register push notification token:', registrationError);
      setError(registrationError);
      return null;
    } finally {
      setIsRegistering(false);
    }
  }, [authenticated, ensureServiceWorker, role, tenantId, user?.role]);

  const requestPermission = useCallback(async () => {
    const nextPermission = await pushNotificationService.requestPermission();
    setPermission(nextPermission);

    if (nextPermission === 'granted') {
      await registerToken();
    }

    return nextPermission;
  }, [registerToken]);

  useEffect(() => {
    setIsSupported(pushNotificationService.isAvailable());
  }, []);

  useEffect(() => {
    if (!authenticated || !isInitialized || permission !== 'default') {
      return;
    }

    requestPermission();
  }, [authenticated, isInitialized, permission, requestPermission]);

  useEffect(() => {
    if (!authenticated || permission !== 'granted') {
      setFcmToken(null);
      return;
    }

    registerToken();
  }, [authenticated, permission, registerToken]);

  useEffect(() => {
    if (!authenticated || !isFirebaseConfigured) {
      return undefined;
    }

    let unsubscribe;
    let cancelled = false;

    getFirebaseMessaging().then((messaging) => {
      if (!messaging || cancelled) {
        return;
      }

      unsubscribe = onMessage(messaging, (payload) => {
        const { title, body } = getNotificationText(payload);

        toast(title, {
          description: body,
          action: {
            label: 'Open',
            onClick: () => navigateToNotification(payload),
          },
        });
      });
    });

    return () => {
      cancelled = true;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [authenticated, navigateToNotification]);

  useEffect(() => {
    const handleServiceWorkerMessage = (event) => {
      if (event.data?.type === 'FCM_NOTIFICATION_CLICK') {
        navigateToNotification(event.data.payload || {});
      }
    };

    navigator.serviceWorker?.addEventListener('message', handleServiceWorkerMessage);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleServiceWorkerMessage);
    };
  }, [navigateToNotification]);

  const value = useMemo(
    () => ({
      error,
      fcmToken,
      isConfigured: isFirebaseConfigured,
      isRegistering,
      isSupported,
      permission,
      registerToken,
      requestPermission,
      navigateToNotification,
    }),
    [
      error,
      fcmToken,
      isRegistering,
      isSupported,
      navigateToNotification,
      permission,
      registerToken,
      requestPermission,
    ]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }

  return context;
};
