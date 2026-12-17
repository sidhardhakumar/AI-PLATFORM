import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { setEncryptedItem, getEncryptedItem } from '../utils/encryption';
import {
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginAttempts,
} from '../utils/security';

const SESSION_KEY = 'ai_showcase_session';
const USERS_KEY = 'ai_showcase_demo_users';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24h

function hashDemoPassword(password) {
  // Simple deterministic hash for demo mode only (never store plain text)
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `demo_h_${Math.abs(hash).toString(16)}`;
}

export function getStoredSession() {
  const session = getEncryptedItem(SESSION_KEY);
  if (!session) return null;
  if (session.expiresAt && Date.now() > session.expiresAt) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return session;
}

export function saveSession(user) {
  const sessionData = {
    uid: user.uid,
    fullName: user.fullName,
    email: user.email,
    role: user.role, // 'CLIENT' | 'PUBLISHER'
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  setEncryptedItem(SESSION_KEY, sessionData);
  return sessionData;
}

export async function signUpUser({ fullName, email, password, role }) {
  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const userDoc = {
      uid: cred.user.uid,
      fullName,
      email,
      role,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), userDoc);
    return saveSession(userDoc);
  }

  // Demo Mode with encrypted localStorage
  const users = getEncryptedItem(USERS_KEY) || [];
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }
  const newUser = {
    uid: `usr_${Date.now()}`,
    fullName,
    email,
    passwordHash: hashDemoPassword(password),
    role,
  };
  setEncryptedItem(USERS_KEY, [...users, newUser]);
  clearLoginAttempts();
  return saveSession(newUser);
}

export async function loginUser({ email, password }) {
  const rate = checkLoginRateLimit();
  if (!rate.allowed) {
    const mins = Math.ceil(rate.remainingMs / 60000);
    throw new Error(`Too many failed attempts. Try again in ${mins} minute(s).`);
  }

  if (isFirebaseConfigured && auth && db) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      const profile = snap.exists()
        ? snap.data()
        : { uid: cred.user.uid, fullName: email.split('@')[0], email, role: 'CLIENT' };
      clearLoginAttempts();
      return saveSession(profile);
    } catch (err) {
      recordFailedLogin();
      throw err;
    }
  }

  // Demo Mode
  const users = getEncryptedItem(USERS_KEY) || [];
  const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!found || found.passwordHash !== hashDemoPassword(password)) {
    recordFailedLogin();
    throw new Error('Invalid email or password.');
  }
  clearLoginAttempts();
  return saveSession(found);
}

export async function loginWithGoogle(preferredRole = 'CLIENT') {
  if (isFirebaseConfigured && auth && db) {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const ref = doc(db, 'users', cred.user.uid);
    const snap = await getDoc(ref);
    let profile;
    if (snap.exists()) {
      profile = snap.data();
    } else {
      profile = {
        uid: cred.user.uid,
        fullName: cred.user.displayName || 'Google User',
        email: cred.user.email,
        role: preferredRole,
        createdAt: new Date().toISOString(),
      };
      await setDoc(ref, profile);
    }
    return saveSession(profile);
  }

  // Demo Mode Google Sign-In
  const demoGoogleUser = {
    uid: `google_${preferredRole.toLowerCase()}`,
    fullName: preferredRole === 'PUBLISHER' ? 'Aarav Sharma (Builder)' : 'Priya Client',
    email: preferredRole === 'PUBLISHER' ? 'builder@aishowcase.in' : 'client@aishowcase.in',
    role: preferredRole,
  };
  return saveSession(demoGoogleUser);
}

export async function resetPassword(email) {
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email);
    return true;
  }
  return true;
}

export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  localStorage.removeItem(SESSION_KEY);
}
