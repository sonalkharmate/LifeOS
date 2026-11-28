import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../utils/api';

const AuthContext = createContext(null);

function applyThemePreferences(prefs = {}) {
  const root = document.documentElement;
  const theme = prefs.theme || localStorage.getItem('lifeos_theme') || 'light';
  const blur = prefs.glassBlur ?? Number(localStorage.getItem('lifeos_glass_blur') || 18);

  root.classList.remove('dark', 'theme-paper');
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'paper') {
    root.classList.add('theme-paper');
  }
  root.style.setProperty('--glass-blur', `${blur}px`);
  localStorage.setItem('lifeos_theme', theme);
  localStorage.setItem('lifeos_glass_blur', String(blur));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.data.token);
    setUser(res.data.user);
    applyThemePreferences(res.data.user?.preferences);
    return res.data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setToken(res.data.token);
    setUser(res.data.user);
    applyThemePreferences(res.data.user?.preferences);
    return res.data.user;
  }, []);

  // Demo login – used when no JWT is stored
  const loginDemo = useCallback(async () => {
    const res = await apiRequest('/auth/demo', { method: 'POST' });
    setToken(res.data.token);
    setUser(res.data.user);
    applyThemePreferences(res.data.user?.preferences);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getToken()) await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    }
    setToken(null);
    localStorage.removeItem('lifeos_pomodoro_state');
    setUser(null);
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    applyThemePreferences(nextUser?.preferences);
  }, []);

  // On mount: apply stored theme then validate any existing token.
  // If no token is present, stay unauthenticated → ProtectedRoute redirects to /login.
  useEffect(() => {
    applyThemePreferences();
    const token = getToken();
    if (!token) {
      // No token: remain unauthenticated — show the Login/Register page
      setUser(null);
      setLoading(false);
      return;
    }
    // Existing token – validate it via /auth/me
    apiRequest('/auth/me')
      .then((res) => {
        setUser(res.data);
        applyThemePreferences(res.data?.preferences);
      })
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginDemo,
        logout,
        updateUser,
        applyThemePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
