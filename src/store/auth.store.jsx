import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import { authApi } from "../api/auth.api.js";
import {
  clearTokens,
  getTokens,
  LOGOUT_EVENT
} from "../api/http.js";

export const AuthContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;

  return {
    ...user,
    role: String(user.role || "ADMIN").toUpperCase()
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      clearTokens();
    } finally {
      setUser(null);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials);

    let loggedUser =
      result?.user ||
      result?.profile ||
      result?.data?.user ||
      null;

    if (!loggedUser) {
      loggedUser = await authApi.me();
    }

    loggedUser = normalizeUser(loggedUser);
    setUser(loggedUser);

    return loggedUser;
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getTokens()?.accessToken) {
      setUser(null);
      return null;
    }

    const profile = await authApi.me();
    const normalized = normalizeUser(profile);
    setUser(normalized);

    return normalized;
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      if (!getTokens()?.accessToken) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await authApi.me();

        if (active) {
          setUser(normalizeUser(profile));
        }
      } catch {
        clearTokens();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initialize();

    const handleLogout = () => {
      setUser(null);
    };

    window.addEventListener(LOGOUT_EVENT, handleLogout);

    return () => {
      active = false;
      window.removeEventListener(LOGOUT_EVENT, handleLogout);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser,
      setUser
    }),
    [user, loading, login, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}