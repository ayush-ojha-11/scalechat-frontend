"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getRefreshToken,
  saveRefreshToken,
  removeRefreshToken,
} from "@/features/auth/services/token-storage";

import {
  refreshSession,
  logoutUser,
} from "@/features/auth/services/auth-service";

import { getCurrentUser } from "@/features/users/services/user-service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = useCallback(({ user, accessToken, refreshToken }) => {
    setUser(user);
    setAccessToken(accessToken);
    saveRefreshToken(refreshToken);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      setUser(null);
      setAccessToken(null);
      removeRefreshToken();
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        const refreshResponse = await refreshSession(refreshToken);

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          refreshResponse.data;

        saveRefreshToken(newRefreshToken);

        const currentUser = await getCurrentUser(newAccessToken);

        if (!isMounted) return;

        setAccessToken(newAccessToken);
        setUser(currentUser);
      } catch (error) {
        console.error("Session restoration failed:", error);
        removeRefreshToken();

        if (isMounted) {
          setUser(null);
          setAccessToken(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      isLoading,
      login,
      logout,
    }),
    [user, accessToken, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
