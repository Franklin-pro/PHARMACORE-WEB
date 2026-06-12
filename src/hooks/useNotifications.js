import { useNotificationContext } from '../contexts/NotificationContext';

export const useNotifications = () => useNotificationContext();

export const useNotificationPermission = () => {
  const {
    isConfigured,
    isRegistering,
    isSupported,
    permission,
    requestPermission,
    registerToken,
    error,
  } = useNotificationContext();

  return {
    error,
    isConfigured,
    isRegistering,
    isSupported,
    permission,
    registerToken,
    requestPermission,
  };
};

export const useFcmToken = () => {
  const { fcmToken, registerToken, isRegistering, error } = useNotificationContext();

  return {
    error,
    fcmToken,
    isRegistering,
    registerToken,
  };
};
