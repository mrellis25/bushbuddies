import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { isAdmin, isApproved, isStaff } from '../lib/roles';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/** Creates users/{uid} for email sign-ups. Discord profiles are created by the Cloud Function. */
async function ensureProfile(user, name) {
  const userRef = doc(db, 'users', user.uid);
  await runTransaction(db, async (tx) => {
    if ((await tx.get(userRef)).exists()) return;
    const settings = await tx.get(doc(db, 'siteConfig', 'settings'));
    const fallback = user.email?.split('@')[0] ?? 'Survivor';
    const displayName = (name || fallback).trim().slice(0, 32).padEnd(2, '_');

    tx.set(userRef, {
      uid: user.uid,
      displayName,
      role: settings.data()?.requireApproval === false ? 'member' : 'pending',
      applicationStatus: 'open',
      photoURL: '',
      avatarSource: 'none',
      bio: '',
      steamId: '',
      favoriteDinos: [],
      preferredServers: [],
      skinCodes: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (user.email) tx.set(doc(db, 'users', user.uid, 'private', 'account'), { email: user.email });
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still resolving
  const [profile, setProfile] = useState(undefined);
  const [error, setError] = useState(null);
  const [authModal, setAuthModal] = useState(false);
  const pendingName = useRef('');

  useEffect(() => onAuthStateChanged(auth, (next) => {
    setUser(next);
    setProfile(next ? undefined : null);
    setError(null);
  }), []);

  useEffect(() => {
    if (!user) return undefined;
    return onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) setProfile(snap.data());
        else if (!snap.metadata.fromCache) ensureProfile(user, pendingName.current).catch(setError);
      },
      setError,
    );
  }, [user]);

  const register = useCallback(async (email, password, displayName) => {
    pendingName.current = displayName;
    await createUserWithEmailAndPassword(auth, email, password);
  }, []);

  const value = useMemo(() => ({
    user,
    profile,
    error,
    loading: user === undefined || (user && profile === undefined && !error),
    role: profile?.role,
    isApproved: isApproved(profile?.role),
    isStaff: isStaff(profile?.role),
    isAdmin: isAdmin(profile?.role),
    register,
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    logout: () => signOut(auth),
    authModal,
    openAuth: () => setAuthModal(true),
    closeAuth: () => setAuthModal(false),
  }), [user, profile, error, register, authModal]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
