"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Package, XCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ordersApi, statsApi } from "@/lib/api-client";
import { formatDate } from "@/lib/constants";
import type { CustomerStats, Order } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const [statsRes, ordersRes] = await Promise.all([
          statsApi.getCustomerStats(),
          ordersApi.getMyOrders(),
        ]);
        if (!active) return;
        setStats(statsRes);
        setRecentOrders((ordersRes.orders || []).slice(0, 5));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <RoleGuard allowedRoles={["customer"]}>
      <DashboardShell
        role="customer"
        title={`Welcome, ${user?.name || "Customer"}`}
        subtitle="Track your pizza orders, check delivery status, and manage your profile."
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Total Orders",
                  value: stats?.totalOrders ?? 0,
                  icon: Package,
                  color: "text-[#d63626] bg-[#fff1e6]",
                },
                {
                  label: "Pending",
                  value: stats?.ordersByStatus?.pending ?? 0,
                  icon: Clock,
                  color: "text-amber-700 bg-amber-50",
                },
                {
                  label: "Accepted",
                  value: stats?.ordersByStatus?.accepted ?? 0,
                  icon: CheckCircle2,
                  color: "text-emerald-700 bg-emerald-50",
                },
                {
                  label: "Cancelled / Rejected",
                  value:
                    (stats?.ordersByStatus?.cancelled ?? 0) +
                    (stats?.ordersByStatus?.rejected ?? 0),
                  icon: XCircle,
                  color: "text-zinc-700 bg-zinc-100",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label}>
                    <CardContent className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                          {stat.label}
                        </p>
                        <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                          {stat.value}
                        </p>
                      </div>
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Orders</CardTitle>
                <Link href="/dashboard/customer/orders">
                  <Button variant="ghost" size="sm" className="gap-1">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {recentOrders.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-[#6b5e57]">
                      You haven&apos;t placed any orders yet.
                    </p>
                    <Link href="/menu">
                      <Button variant="primary" size="sm" className="mt-4">
                        Browse Pizza Menu
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-[#f3ebe2]">
                    {recentOrders.map((order) => (
                      <div
                        key={order._id}
                        className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1a1614]">
                            Order #{order._id.slice(-6)} •{" "}
                            <Link
                              href={`/menu/${order.itemId}`}
                              className="text-[#d63626] hover:underline"
                            >
                              View Item
                            </Link>
                          </p>
                          <p className="text-xs text-[#6b5e57]">
                            Delivery: {formatDate(order.deliveryDate)} •{" "}
                            {order.deliveryAddress}
                          </p>
                        </div>
                        <StatusBadge status={order.status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
