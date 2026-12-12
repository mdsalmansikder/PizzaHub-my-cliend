"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Check, EyeOff, Loader2, Search, X } from "lucide-react";
import { adminApi, ApiError } from "@/lib/api-client";
import { formatCurrency } from "@/lib/constants";
import type { MenuItem, MenuItemStatus } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminMenuItemsPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<MenuItemStatus | "">("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getMenuItems({
        status: statusFilter,
        search: search.trim() || undefined,
        limit: 50,
      });
      setItems(res.items || []);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to load menu items."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadItems();
    }, 0);
    return () => clearTimeout(t);
  }, [loadItems]);

  const handleStatusChange = async (
    id: string,
    status: "approved" | "rejected" | "inactive"
  ) => {
    if (busyId) return;
    try {
      setBusyId(id);
      await adminApi.updateMenuItemStatus(id, status);
      toast.success(`Menu item marked as ${status}.`);
      await loadItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update item status."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage Menu Items"
        subtitle="Approve pending vendor submissions, reject non-compliant listings, or deactivate items."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(["", "pending", "approved", "rejected", "inactive"] as const).map(
              (st) => (
                <button
                  key={st || "all"}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === st
                      ? "bg-[#d63626] text-white"
                      : "bg-[#f7f0e8] text-[#4c413b] hover:bg-[#efe4d8]"
                  }`}
                >
                  {st || "All"}
                </button>
              )
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8f86]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items..."
              className="pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#6b5e57]">
              No menu items found for this filter.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item._id}>
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="relative h-18 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f7f0e8]">
                      <Image
                        src={item.images?.[0] || "/pizza-placeholder.svg"}
                        alt={item.itemName}
                        unoptimized
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#1a1614]">
                          {item.itemName}
                        </h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs text-[#6b5e57]">
                        {item.category} • {item.location} •{" "}
                        <strong>{formatCurrency(item.price)}</strong> • Vendor #
                        {item.vendorId.slice(-6)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status !== "approved" && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busyId === item._id}
                        onClick={() => handleStatusChange(item._id, "approved")}
                      >
                        {busyId === item._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Approve
                      </Button>
                    )}
                    {item.status !== "rejected" && (
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={busyId === item._id}
                        onClick={() => handleStatusChange(item._id, "rejected")}
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    )}
                    {item.status !== "inactive" && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === item._id}
                        onClick={() => handleStatusChange(item._id, "inactive")}
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Deactivate
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
