"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiError,
  clearStoredSession,
  getStoredSession,
  setStoredSession,
  updateStoredAdmin,
} from "@/lib/api-client";
import {
  getAdminProfile,
  loginAdmin,
  logoutAdmin,
  type LoginPayload,
} from "@/lib/api/auth";
import type { BackendAdmin } from "@/types/api";

interface AuthContextValue {
  admin: BackendAdmin | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (payload: LoginPayload) => Promise<BackendAdmin>;
  logout: (revokeAllSessions?: boolean) => Promise<void>;
  refreshProfile: () => Promise<BackendAdmin | null>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<BackendAdmin | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const stored = getStoredSession();
      if (!stored.accessToken) {
        if (!cancelled) setIsHydrated(true);
        return;
      }

      if (!cancelled && stored.admin) {
        setAdmin(stored.admin);
      }

      try {
        const freshProfile = await getAdminProfile();
        if (!cancelled) {
          updateStoredAdmin(freshProfile);
          setAdmin(freshProfile);
        }
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.statusCode === 401 || err.statusCode === 403)
        ) {
          clearStoredSession();
          if (!cancelled) setAdmin(null);
        }
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const bundle = await loginAdmin(payload);
    setStoredSession(bundle);
    setAdmin(bundle.admin);
    return bundle.admin;
  }, []);

  const logout = useCallback(async (revokeAllSessions = false) => {
    const { refreshToken } = getStoredSession();
    try {
      await logoutAdmin(revokeAllSessions ? undefined : refreshToken ?? undefined);
    } catch {
      // Clear local session even if token already expired or server unreachable
    } finally {
      clearStoredSession();
      setAdmin(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const fresh = await getAdminProfile();
      updateStoredAdmin(fresh);
      setAdmin(fresh);
      return fresh;
    } catch {
      return null;
    }
  }, []);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!admin) return false;
      if (admin.role === "SUPER_ADMIN") return true;
      return admin.permissions.includes(permission);
    },
    [admin],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      admin,
      isHydrated,
      isAuthenticated: Boolean(admin),
      isSuperAdmin: admin?.role === "SUPER_ADMIN",
      login,
      logout,
      refreshProfile,
      hasPermission,
    }),
    [admin, isHydrated, login, logout, refreshProfile, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
