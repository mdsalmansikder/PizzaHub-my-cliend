"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Crown, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { stripeApi } from "@/lib/api-client";
import { formatDate } from "@/lib/constants";
import type { SubscriptionPlan } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function SubscriptionSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();

  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  const checkStatus = useCallback(async () => {
    if (!isAuthenticated || user?.role !== "vendor") {
      setChecking(false);
      return;
    }
    try {
      setChecking(true);
      const res = await stripeApi.getSubscriptionStatus();
      setPlan(res.subscriptionPlan);
      setExpiresAt(res.subscriptionExpiresAt);
      await refreshUser();
    } catch {
      // Keep current state; user can retry
    } finally {
      setChecking(false);
    }
  }, [isAuthenticated, user?.role, refreshUser]);

  useEffect(() => {
    if (authLoading) return;
    const t = setTimeout(() => {
      void checkStatus();
    }, 0);
    return () => clearTimeout(t);
  }, [authLoading, checkStatus]);

  const isPremium = plan === "premium" || user?.subscriptionPlan === "premium";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-14">
      <Card className="w-full">
        <CardContent className="space-y-6 p-8 text-center">
          {checking || authLoading ? (
            <div className="space-y-3 py-6">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#d63626]" />
              <h1 className="font-display text-2xl font-bold text-[#1a1614]">
                Verifying Subscription Status...
              </h1>
              <p className="text-sm text-[#6b5e57]">
                Confirming your Stripe checkout with the PizzaHub backend.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  isPremium
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                {isPremium ? (
                  <CheckCircle2 className="h-9 w-9" />
                ) : (
                  <Clock className="h-9 w-9" />
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl font-bold text-[#1a1614]">
                  {isPremium
                    ? "Vendor Premium Activated!"
                    : "Checkout Completed"}
                </h1>
                <p className="mt-2 text-sm text-[#6b5e57]">
                  {isPremium
                    ? `Your Vendor Premium plan is active${
                        expiresAt ? ` until ${formatDate(expiresAt)}` : ""
                      }. You can now publish unlimited menu items.`
                    : "Your payment was received. Premium activation happens automatically as soon as the Stripe webhook is verified by the backend."}
                </p>
              </div>

              {sessionId && (
                <div className="rounded-xl bg-[#fbf5ee] p-3 text-xs text-[#6b5e57]">
                  Stripe Session:{" "}
                  <span className="font-mono text-[#1a1614]">{sessionId}</span>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {!isPremium && isAuthenticated && (
                  <Button variant="outline" onClick={checkStatus}>
                    <RefreshCw className="h-4 w-4" />
                    Refresh Status
                  </Button>
                )}
                <Link href="/dashboard/vendor/subscription">
                  <Button variant="primary">
                    <Crown className="h-4 w-4" />
                    Go to Subscription Dashboard
                  </Button>
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#d63626]" />
        </div>
      }
    >
      <SubscriptionSuccessContent />
    </Suspense>
  );
}
