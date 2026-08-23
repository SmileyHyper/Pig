import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  signInWithEmailAndPassword,
  type Auth,
} from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (firebaseConfig.databaseURL) {
  try {
    const databaseRoot = new URL(firebaseConfig.databaseURL);
    databaseRoot.pathname = '/';
    databaseRoot.search = '';
    databaseRoot.hash = '';
    firebaseConfig.databaseURL = databaseRoot.toString();
  } catch {
    // Firebase will report a clear configuration error if the URL is invalid.
  }
}

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

const app = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

let auth: Auth | null = null;
if (app) {
  try {
    auth = initializeAuth(app);
  } catch {
    auth = getAuth(app);
  }
}

export const firebaseAuth = auth;
export const farmDatabase = app ? getDatabase(app) : null;

export async function signInFarmUser() {
  if (!firebaseAuth) throw new Error('Firebase is not configured for this app.');
  const email = process.env.EXPO_PUBLIC_FIREBASE_FARM_USER_EMAIL;
  const password = process.env.EXPO_PUBLIC_FIREBASE_FARM_USER_PASSWORD;
  if (!email || !password) throw new Error('The farmer account is not configured.');
  return signInWithEmailAndPassword(firebaseAuth, email, password);
}