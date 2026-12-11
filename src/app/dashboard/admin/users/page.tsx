"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, CheckCircle2, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { adminApi, ApiError } from "@/lib/api-client";
import { formatDate } from "@/lib/constants";
import type { PaginationMeta, UserProfile, UserRole } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers({
        search: search.trim() || undefined,
        role: roleFilter,
        page,
        limit: 20,
      });
      setUsers(res.users || []);
      setPagination(res.pagination);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, page]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadUsers();
    }, 0);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggleBlock = async (target: UserProfile) => {
    if (busyId) return;
    try {
      setBusyId(target.id);
      await adminApi.toggleUserBlock(target.id, !target.isBlocked);
      toast.success(
        `${target.name} has been ${target.isBlocked ? "unblocked" : "blocked"}.`
      );
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update user status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleVendorDecision = async (
    target: UserProfile,
    status: "approved" | "rejected"
  ) => {
    if (busyId) return;
    try {
      setBusyId(target.id);
      await adminApi.reviewVendorApplication(target.id, status);
      toast.success(`Vendor application for ${target.name} ${status}.`);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to review vendor application."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage Users"
        subtitle="Search registered customers and vendors, filter by role, and manage access."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8f86]" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email..."
              className="pl-10"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as UserRole | "");
              setPage(1);
            }}
            className="h-11 rounded-xl border border-[#eadfd3] bg-white px-4 text-sm font-medium"
          >
            <option value="">All Roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#6b5e57]">
              No users match your search criteria.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <Card key={u.id}>
                  <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#1a1614]">
                          {u.name || "Unnamed User"}
                        </span>
                        <Badge variant="primary">{u.role}</Badge>
                        {u.role === "vendor" && (
                          <Badge
                            variant={
                              u.subscriptionPlan === "premium"
                                ? "secondary"
                                : "default"
                            }
                          >
                            {u.subscriptionPlan}
                          </Badge>
                        )}
                        {u.isBlocked && <Badge variant="danger">Blocked</Badge>}
                        {u.vendorApplicationStatus === "pending" && (
                          <Badge variant="warning">Vendor Pending</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6b5e57]">
                        {u.email} • Joined {formatDate(u.createdAt)}
                        {u.vendorApplication?.businessName
                          ? ` • Applied: ${u.vendorApplication.businessName} (${u.vendorApplication.location})`
                          : ""}
                      </p>
                    </div>

                    {!isSelf && (
                      <div className="flex flex-wrap items-center gap-2">
                        {u.vendorApplicationStatus === "pending" && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={busyId === u.id}
                              onClick={() => handleVendorDecision(u, "approved")}
                            >
                              Approve Vendor
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busyId === u.id}
                              onClick={() => handleVendorDecision(u, "rejected")}
                            >
                              Reject Vendor
                            </Button>
                          </>
                        )}
                        <Button
                          variant={u.isBlocked ? "outline" : "danger"}
                          size="sm"
                          disabled={busyId === u.id}
                          onClick={() => handleToggleBlock(u)}
                        >
                          {u.isBlocked ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <span className="text-xs font-semibold text-[#6b5e57]">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
