"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";
import { ApiError, usersApi } from "@/lib/api-client";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isBlocked: boolean;
  refreshUser: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const sessionUserId = session?.user?.id ?? null;

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      setProfileLoading(true);
      const res = await usersApi.getMe();
      setUser(res.user);
      setIsBlocked(Boolean(res.user.isBlocked));
      return res.user;
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setIsBlocked(true);
        setUser(null);
        return null;
      }
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        setIsBlocked(false);
        return null;
      }
      throw err;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionPending) return;

    const timer = setTimeout(() => {
      if (!sessionUserId) {
        setUser(null);
        setIsBlocked(false);
        setProfileLoading(false);
        return;
      }
      void refreshUser().catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : "Unknown profile error.";
        console.error(`Unable to refresh the authenticated profile: ${message}`);
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [sessionPending, sessionUserId, refreshUser]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      setUser(null);
      setIsBlocked(false);
      router.push("/");
      router.refresh();
    }
  }, [router]);

  const isLoading = sessionPending || (Boolean(sessionUserId) && profileLoading && !user && !isBlocked);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isBlocked,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
