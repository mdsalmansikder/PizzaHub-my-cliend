"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  DollarSign,
  Package,
  ShieldCheck,
  Users,
} from "lucide-react";
import { statsApi } from "@/lib/api-client";
import { formatCurrency } from "@/lib/constants";
import type { AdminStats } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await statsApi.getAdminStats();
        if (active) setStats(res);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load admin stats.");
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

  const userRoles = [
    { label: "Customers", count: stats?.usersByRole?.customer ?? 0, color: "bg-[#d63626]" },
    { label: "Vendors", count: stats?.usersByRole?.vendor ?? 0, color: "bg-[#f27d24]" },
    { label: "Admins", count: stats?.usersByRole?.admin ?? 0, color: "bg-[#1a1614]" },
  ];
  const maxUserRole = Math.max(1, ...userRoles.map((r) => r.count));

  const menuStatuses = [
    { label: "Approved", count: stats?.menuByStatus?.approved ?? 0, color: "bg-emerald-600" },
    { label: "Pending", count: stats?.menuByStatus?.pending ?? 0, color: "bg-amber-500" },
    { label: "Rejected", count: stats?.menuByStatus?.rejected ?? 0, color: "bg-red-500" },
    { label: "Inactive", count: stats?.menuByStatus?.inactive ?? 0, color: "bg-zinc-400" },
  ];
  const maxMenuStatus = Math.max(1, ...menuStatuses.map((r) => r.count));

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Admin Control Center"
        subtitle="Monitor platform metrics, approve vendor menus, manage users, and review transactions."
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
              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Total Users
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {stats?.totalUsers ?? 0}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff1e6] text-[#d63626]">
                    <Users className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Pending Approvals
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {stats?.pendingMenuApprovals ?? 0}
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
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Package className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                      Subscription Revenue
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1a1614]">
                      {formatCurrency(stats?.totalRevenue ?? 0)}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f27d24]/15 text-[#b45309]">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Users by Role</CardTitle>
                  <Link href="/dashboard/admin/users">
                    <Button variant="ghost" size="sm">
                      Manage Users
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userRoles.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#4c413b]">
                        <span>{row.label}</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f7f0e8]">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{
                            width: `${Math.round((row.count / maxUserRole) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Menu Items by Status</CardTitle>
                  <Link href="/dashboard/admin/menu-items">
                    <Button variant="ghost" size="sm">
                      <ShieldCheck className="h-4 w-4" />
                      Review Queue
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-4">
                  {menuStatuses.map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#4c413b]">
                        <span>{row.label}</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f7f0e8]">
                        <div
                          className={`h-full rounded-full ${row.color}`}
                          style={{
                            width: `${Math.round((row.count / maxMenuStatus) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
