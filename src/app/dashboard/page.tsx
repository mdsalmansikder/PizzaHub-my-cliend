"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { getDashboardPathByRole } from "@/lib/constants";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace("/sign-in?callbackUrl=%2Fdashboard");
      return;
    }
    router.replace(getDashboardPathByRole(user.role));
  }, [isLoading, isAuthenticated, user, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#d63626]" />
    </div>
  );
}
