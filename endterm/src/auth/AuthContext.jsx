import { useEffect, useState } from 'react';
import {
  getAuthErrorMessage,
  setLocalPersistence,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthState,
} from './authService';
import { AuthContext } from './authContext';
import { isFirebaseConfigured } from './firebase';

const GUEST_STORAGE_KEY = 'kairo-local-guest-v1';

function readGuest() {
  try {
    const saved = JSON.parse(localStorage.getItem(GUEST_STORAGE_KEY) || 'null');
    return saved?.uid === 'kairo-guest' ? saved : null;
  } catch (error) {
    console.error('Could not read the local guest session.', error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readGuest);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    let active = true;
    let unsubscribe;

    const watchAuthState = () => {
      if (!active) return;
      unsubscribe = subscribeToAuthState(
        (currentUser) => {
          if (currentUser) localStorage.removeItem(GUEST_STORAGE_KEY);
          setUser(currentUser || readGuest());
          setLoading(false);
        },
        (error) => {
          setAuthError(getAuthErrorMessage(error));
          setLoading(false);
        },
      );
    };

    setLocalPersistence().then(watchAuthState, (error) => {
      if (!active) return;
      setAuthError(getAuthErrorMessage(error));
      watchAuthState();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  async function runAuthAction(action, method = 'email') {
    setAuthError('');
    try {
      const result = await action();
      if (result?.user) localStorage.removeItem(GUEST_STORAGE_KEY);
      return result;
    } catch (error) {
      setAuthError(isFirebaseConfigured
        ? getAuthErrorMessage(error, method)
        : 'Firebase is not configured. Continue as a local guest or add Firebase settings in .env.local.');
      return null;
    }
  }

  function continueAsGuest() {
    const guest = { uid: 'kairo-guest', isGuest: true, email: null };
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
    setAuthError('');
    setUser(guest);
    return guest;
  }

  async function logout() {
    if (user?.isGuest) {
      localStorage.removeItem(GUEST_STORAGE_KEY);
      setUser(null);
      return true;
    }
    return runAuthAction(signOutUser);
  }

  const value = {
    user,
    loading,
    authError,
    clearAuthError: () => setAuthError(''),
    continueAsGuest,
    signUp: (email, password) => runAuthAction(() => signUpWithEmail(email, password)),
    login: (email, password) => runAuthAction(() => signInWithEmail(email, password)),
    googleLogin: () => runAuthAction(signInWithGoogle, 'google'),
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
