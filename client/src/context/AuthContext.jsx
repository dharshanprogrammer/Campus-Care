import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, authStorage, warmGateway } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authStorage.getCachedUser());
  const [loading, setLoading] = useState(() => false);
  const [isDark, setIsDark] = useState(() => {
    return (
      localStorage.getItem('campuscare_theme') === 'dark' ||
      (!('campuscare_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  // Apply dark class to document root
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('campuscare_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('campuscare_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  // Listen for forced session expiration (failed refresh on 401)
  useEffect(() => {
    const handleExpired = () => {
      authStorage.clearSession();
      setUser(null);
    };
    window.addEventListener('campuscare:auth-expired', handleExpired);
    return () => window.removeEventListener('campuscare:auth-expired', handleExpired);
  }, []);

  // Verify stored session in background (or pre-warm backend when visitor has no session)
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!authStorage.hasSession()) {
        // Pre-warm sleeping cloud backend in background so Login responds faster
        warmGateway();
        return;
      }

      if (!authStorage.getCachedUser()) {
        setLoading(true);
      }

      try {
        const response = await api.get('/auth/me');
        if (active && response.success && response.data) {
          setUser(response.data);
          authStorage.updateCachedUser(response.data);
        }
      } catch {
        if (active) {
          authStorage.clearSession();
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (identifier, password, rememberMe = false) => {
    const response = await api.post('/auth/login', {
      identifier: String(identifier || '').trim(),
      password,
      rememberMe: Boolean(rememberMe),
    });
    if (response.success && response.data) {
      authStorage.setSession({
        token: response.token,
        refreshToken: response.refreshToken,
        user: response.data,
        rememberMe: Boolean(rememberMe),
      });
      setUser(response.data);
      return response.data;
    }
    throw new Error('Login failed');
  }, []);

  const register = useCallback(async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.success && response.data) {
      authStorage.setSession({
        token: response.token,
        refreshToken: response.refreshToken,
        user: response.data,
        rememberMe: false,
      });
      setUser(response.data);
      return response.data;
    }
    throw new Error('Registration failed');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors during sign out
    } finally {
      authStorage.clearSession();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isDark,
        toggleTheme,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
