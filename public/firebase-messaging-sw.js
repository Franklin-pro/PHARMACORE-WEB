/* global firebase */
const params = new URL(self.location.href).searchParams;

const firebaseConfig = {
  apiKey: params.get('apiKey'),
  authDomain: params.get('authDomain'),
  projectId: params.get('projectId'),
  storageBucket: params.get('storageBucket'),
  messagingSenderId: params.get('messagingSenderId'),
  appId: params.get('appId'),
  measurementId: params.get('measurementId'),
};

const hasFirebaseConfig =
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId;

const getNotificationLink = (payload = {}) => {
  const data = payload.data || payload || {};
  return (
    data.deep_link ||
    data.deepLink ||
    data.click_action ||
    data.clickAction ||
    data.link ||
    data.url ||
    data.path ||
    '/notifications'
  );
};

const getNotificationText = (payload = {}) => {
  const notification = payload.notification || {};
  const data = payload.data || {};

  return {
    title: notification.title || data.title || 'New notification',
    body: notification.body || data.body || data.message || 'Open Pharmalinkr to view details.',
  };
};

if (hasFirebaseConfig) {
  importScripts('https://www.gstatic.com/firebasejs/12.14.0/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/12.14.0/firebase-messaging-compat.js');

  firebase.initializeApp(firebaseConfig);

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const { title, body } = getNotificationText(payload);
    const link = getNotificationLink(payload);

    self.registration.showNotification(title, {
      body,
      icon: '/vite.svg',
      badge: '/vite.svg',
      data: {
        ...payload.data,
        link,
      },
    });
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const link = event.notification.data?.link || '/notifications';
  const targetUrl = new URL(link, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const sameOriginClient = clientList.find((client) => {
        try {
          return new URL(client.url).origin === self.location.origin;
        } catch (error) {
          return false;
        }
      });

      if (sameOriginClient) {
        sameOriginClient.postMessage({
          type: 'FCM_NOTIFICATION_CLICK',
          payload: event.notification.data || {},
        });

        return sameOriginClient.focus();
      }

      return clients.openWindow(targetUrl);
    })
  );
});
