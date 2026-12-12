"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ShieldAlert, Loader2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { getDashboardPathByRole } from "@/lib/constants";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, isBlocked, logout } = useAuth();

  useEffect(() => {
    if (isLoading || isBlocked) return;

    if (!isAuthenticated || !user) {
      const callbackUrl = encodeURIComponent(pathname || "/");
      router.replace(`/sign-in?callbackUrl=${callbackUrl}`);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(getDashboardPathByRole(user.role));
    }
  }, [isLoading, isBlocked, isAuthenticated, user, allowedRoles, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8">
        <Loader2 className="h-8 w-8 animate-spin text-[#d63626]" />
        <p className="text-sm font-medium text-[#6b5e57]">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#1a1614]">
          Account Suspended
        </h1>
        <p className="mt-2 text-sm text-[#6b5e57]">
          Your PizzaHub account has been blocked by an administrator. Please
          contact support@pizzahub.app if you believe this is a mistake.
        </p>
        <Button variant="outline" className="mt-6" onClick={logout}>
          Sign Out
        </Button>
      </div>
    );
  }

  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <Loader2 className="h-7 w-7 animate-spin text-[#d63626]" />
      </div>
    );
  }

  return <>{children}</>;
}
