"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Crown,
  PackagePlus,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { statsApi } from "@/lib/api-client";
import {
  formatCurrency,
  formatDate,
  FREE_PLAN_MAX_ITEMS,
} from "@/lib/constants";
import type { VendorStats } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await statsApi.getVendorStats();
        if (active) setStats(res);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load vendor stats.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const usedSlots = (stats?.activeMenuCount ?? 0) + (stats?.pendingMenuCount ?? 0);
  const isPremium = (stats?.subscriptionPlan || user?.subscriptionPlan) === "premium";

  const orderStatusRows = [
    { label: "Pending", count: stats?.ordersByStatus?.pending ?? 0, color: "bg-amber-500" },
    { label: "Accepted", count: stats?.ordersByStatus?.accepted ?? 0, color: "bg-emerald-600" },
    { label: "Rejected", count: stats?.ordersByStatus?.rejected ?? 0, color: "bg-red-500" },
    { label: "Cancelled", count: stats?.ordersByStatus?.cancelled ?? 0, color: "bg-zinc-400" },
  ];
  const maxOrderCount = Math.max(1, ...orderStatusRows.map((r) => r.count));

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title={user?.businessName || `Welcome, ${user?.name || "Vendor"}`}
        subtitle="Manage your pizza menu, incoming customer orders, and subscription plan."
      >
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-6 text-sm text-red-600">{error}</CardContent>
          </Card>
        ) : (
          <>
            {/* Top KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Approved Items
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {stats?.activeMenuCount ?? 0}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Pending Approval
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {stats?.pendingMenuCount ?? 0}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <Clock className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Total Orders
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {stats?.totalOrders ?? 0}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff1e6] text-[#d63626]">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Current Plan
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge variant={isPremium ? "secondary" : "default"}>
                        {isPremium ? "Premium" : "Free"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f27d24]/15 text-[#b45309]">
                    <Crown className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Plan & Order Breakdown */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Order Status Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {orderStatusRows.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#4c413b]">
                        <span>{row.label}</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f7f0e8]">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{
                            width: `${Math.round((row.count / maxOrderCount) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Plan Capacity &amp; Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-xl bg-[#fbf5ee] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1a1614]">
                        {isPremium ? "Premium Unlimited Plan" : "Free Starter Plan"}
                      </span>
                      <Badge variant={isPremium ? "secondary" : "default"}>
                        {isPremium ? "Unlimited" : `${usedSlots} / ${FREE_PLAN_MAX_ITEMS} Used`}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-[#6b5e57]">
                      {isPremium
                        ? `Active until ${formatDate(stats?.subscriptionExpiresAt)}. Total spent: ${formatCurrency(stats?.totalSubscriptionSpent ?? 0)}.`
                        : "Free vendors can have up to 3 active or pending menu items. Upgrade to Premium for unlimited listings."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link href="/dashboard/vendor/add-item">
                      <Button variant="primary" size="sm">
                        <PackagePlus className="h-4 w-4" />
                        Add Menu Item
                      </Button>
                    </Link>
                    <Link href="/dashboard/vendor/menu-items">
                      <Button variant="outline" size="sm">
                        <UtensilsCrossed className="h-4 w-4" />
                        Manage Menu
                      </Button>
                    </Link>
                    {!isPremium && (
                      <Link href="/dashboard/vendor/subscription">
                        <Button variant="secondary" size="sm">
                          <Crown className="h-4 w-4" />
                          Upgrade to Premium
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
