// src/store/auth.store.js
import { create } from 'zustand';
import { getAuthToken, setAuthToken } from '../api/http';

export const useAuthStore = create((set) => ({
  user: null,
  role: null,
  token: getAuthToken(),
  isAuthenticated: Boolean(getAuthToken()),
  isInitialized: false,

  setSession({ user, role, token }) {
    if (token) setAuthToken(token);
    set({
      user: user || null,
      role: role || user?.role || null,
      token: token || getAuthToken(),
      isAuthenticated: Boolean(user || token || getAuthToken()),
      isInitialized: true,
    });
  },

  clearSession() {
    setAuthToken(null);
    set({
      user: null,
      role: null,
      token: null,
      isAuthenticated: false,
      isInitialized: true,
    });
  },

  setInitialized(value) {
    set({ isInitialized: value });
  },
}));