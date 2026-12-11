"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Crown, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ApiError, statsApi, stripeApi } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/constants";
import type { SubscriptionPlan, Transaction } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorSubscriptionPage() {
  const { refreshUser } = useAuth();
  const [plan, setPlan] = useState<SubscriptionPlan>("free");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [activeMenuCount, setActiveMenuCount] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      const [res, stats] = await Promise.all([
        stripeApi.getSubscriptionStatus(),
        statsApi.getVendorStats().catch(() => null),
      ]);
      setPlan(res.subscriptionPlan);
      setExpiresAt(res.subscriptionExpiresAt);
      setTransactions(res.transactions || []);
      if (stats) {
        setActiveMenuCount((stats.activeMenuCount || 0) + (stats.pendingMenuCount || 0));
      }
      await refreshUser();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to load subscription status."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSubscription();
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpgrade = async () => {
    if (upgrading) return;
    try {
      setUpgrading(true);
      const res = await stripeApi.createCheckoutSession();
      if (res.url) {
        window.location.href = res.url;
      } else {
        toast.error("Checkout URL was not returned by the server.");
        setUpgrading(false);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not start Stripe Checkout."
      );
      setUpgrading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title="Vendor Subscription"
        subtitle="Upgrade to Vendor Premium via Stripe for unlimited menu listings."
      >
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Current Plan */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Current Plan</span>
                    <StatusBadge status={plan} />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {plan === "premium" ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                      <p className="flex items-center gap-2 font-bold">
                        <Crown className="h-4 w-4 text-[#f27d24]" />
                        Vendor Premium Active
                      </p>
                      <p className="mt-1 text-xs">
                        Active Menu Items: <strong>{activeMenuCount}</strong> (Unlimited).
                        {expiresAt
                          ? ` Current billing cycle expires on ${formatDate(expiresAt)}.`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#fbf5ee] p-4 text-sm text-[#4c413b]">
                      <p className="font-bold text-[#1a1614]">
                        Free Plan ({activeMenuCount} / 3 Active Menu Items Used)
                      </p>
                      <p className="mt-1 text-xs text-[#6b5e57]">
                        Upgrade to Premium ($19.99/month) to unlock unlimited
                        menu items and priority placement.
                      </p>
                    </div>
                  )}

                  {plan !== "premium" && (
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full"
                      disabled={upgrading}
                      onClick={handleUpgrade}
                    >
                      {upgrading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Redirecting to Stripe...
                        </>
                      ) : (
                        <>
                          <Crown className="h-4 w-4" />
                          Upgrade to Premium — $19.99/mo
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Benefits */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-[#f27d24]" />
                    Premium Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-[#4c413b]">
                    {[
                      "Unlimited active & pending menu items",
                      "Verified Premium badge on your vendor profile",
                      "Featured placement across PizzaHub homepage",
                      "Verified Stripe webhook billing & renewal tracking",
                    ].map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Billing History */}
            <Card>
              <CardHeader>
                <CardTitle>Subscription Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="py-4 text-sm text-[#6b5e57]">
                    No subscription transactions recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f3ebe2]">
                    {transactions.map((tx) => (
                      <div
                        key={tx._id}
                        className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1a1614]">
                            {tx.plan.toUpperCase()} Plan •{" "}
                            {formatCurrency(tx.amount, tx.currency)}
                          </p>
                          <p className="font-mono text-xs text-[#6b5e57]">
                            Session: {tx.stripeSessionId} • {formatDate(tx.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={tx.status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
