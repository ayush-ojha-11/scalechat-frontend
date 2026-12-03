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

// Share one refresh request across AuthProvider effect executions.
let refreshPromise = null;

function refreshSessionOnce(refreshToken) {
  if (!refreshPromise) {
    refreshPromise = refreshSession(refreshToken).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Establish an authenticated session after login or registration.
  const login = useCallback(({ user, accessToken, refreshToken }) => {
    saveRefreshToken(refreshToken);
    setUser(user);
    setAccessToken(accessToken);
  }, []);

  // Revoke the refresh token and clear the local session.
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

  // Restore the session when the application starts.
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        // Concurrent calls share the same refresh request.
        const refreshResponse = await refreshSessionOnce(refreshToken);

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          refreshResponse.data;

        // Save the rotated refresh token.
        saveRefreshToken(newRefreshToken);

        // Fetch the authenticated user's profile.
        const currentUser = await getCurrentUser(newAccessToken);

        if (!isMounted) return;

        setAccessToken(newAccessToken);
        setUser(currentUser);
      } catch (error) {
        console.error("Session restoration failed:", error);

        // Don't clear a potentially newer session if this effect
        // has already been cleaned up.
        if (isMounted) {
          removeRefreshToken();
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
