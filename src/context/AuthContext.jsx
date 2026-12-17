import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getStoredSession,
  loginUser,
  signUpUser,
  loginWithGoogle,
  logoutUser,
} from '../services/authService';

const AuthContext = createContext(null);

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes auto-logout

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredSession());
  const [loading, setLoading] = useState(false);

  const handleLogout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  // Auto-logout on inactivity
  useEffect(() => {
    if (!user) return;
    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        handleLogout();
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user, handleLogout]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const session = await loginUser(credentials);
      setUser(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (data) => {
    setLoading(true);
    try {
      const session = await signUpUser(data);
      setUser(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (role) => {
    setLoading(true);
    try {
      const session = await loginWithGoogle(role);
      setUser(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signUp,
        googleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
