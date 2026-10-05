import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, isSupported } from 'firebase/messaging';

export const firebaseConfig = {
  apiKey: "AIzaSyA_IMrzK8QiUMWNNEk5fEdXbCNPpiwbZws",
  authDomain: "pharmalinkr.firebaseapp.com",
  projectId: "pharmalinkr",
  storageBucket: "pharmalinkr.firebasestorage.app",
  messagingSenderId: "183628259745",
  appId: "1:183628259745:web:bfa39ef2885a0e604f2be0",
  measurementId: "G-S4LW6VGZHB"
};

// export const firebaseVapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId
    // firebaseVapidKey
);

export const firebaseApp = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const getFirebaseMessaging = async () => {
  if (!firebaseApp || !isFirebaseConfigured) {
    return null;
  }

  const supported = await isSupported();
  return supported ? getMessaging(firebaseApp) : null;
};



