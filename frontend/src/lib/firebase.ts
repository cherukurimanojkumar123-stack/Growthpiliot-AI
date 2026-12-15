import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

/**
 * Use the native Firebase SDK inside the Android/iOS Capacitor shell.
 * The browser popup remains in place for the regular website.
 * Returns a Firebase ID token for the app's API session on native platforms.
 */
export const signInWithGoogle = async (): Promise<string | null> => {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signInWithGoogle({ useCredentialManager: false });
    const { token } = await FirebaseAuthentication.getIdToken();
    if (!token) throw new Error('Google sign-in succeeded but no Firebase ID token was returned.');
    return token;
  }

  await signInWithPopup(auth, googleAuthProvider);
  return null;
};

export const logOutFirebase = async () => {
  await signOut(auth);
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut();
  }
};
