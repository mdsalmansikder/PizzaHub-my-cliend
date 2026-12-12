"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Package,
  User as UserIcon,
} from "lucide-react";
import { adminApi, ApiError } from "@/lib/api-client";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/constants";
import type { Order, OrderStatus, PaginationMeta } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
  "rejected",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminApi.getOrders({
        status: statusFilter,
        page,
        limit: 20,
      });
      setOrders(res.orders || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    if (busyId) return;
    try {
      setBusyId(orderId);
      await adminApi.updateOrderStatus(orderId, status);
      toast.success(`Order updated to ${status.replace(/_/g, " ")}.`);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not update the order status."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Platform Orders"
        subtitle="Review every customer order and manage its delivery status."
      >
        <div className="flex flex-wrap gap-2">
          {(["", ...ORDER_STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? "bg-[#d63626] text-white"
                  : "bg-[#f7f0e8] text-[#4c413b] hover:bg-[#efe4d8]"
              }`}
            >
              {status ? status.replace(/_/g, " ") : "All"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full" />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={loadOrders}
              >
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-[#d63626]/60" />
              <p className="mt-3 text-sm text-[#6b5e57]">
                No orders match this status filter.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const orderItems =
                order.items && order.items.length > 0
                  ? order.items
                  : [
                      {
                        itemId: order.itemId,
                        itemName: order.itemName || "Menu Item",
                        quantity: order.quantity || 1,
                        lineTotal: order.total || order.itemPrice || 0,
                      },
                    ];
              const orderTotal =
                order.total ??
                orderItems.reduce((sum, line) => sum + line.lineTotal, 0);

              return (
                <Card key={order._id}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#6b5e57]">
                            {order.orderNumber || `#${order._id.slice(-8)}`}
                          </span>
                          <StatusBadge status={order.status} />
                          <span className="text-sm font-bold text-[#d63626]">
                            {formatCurrency(orderTotal)}
                          </span>
                          <span className="text-xs text-[#9c8f86]">
                            {formatDateTime(order.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-[#4c413b]">
                          <UserIcon className="mr-1 inline h-3.5 w-3.5" />
                          {order.customerName ||
                            `Customer #${order.customerId.slice(-6)}`}
                          {order.vendorName
                            ? ` • Vendor: ${order.vendorName}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {busyId === order._id && (
                          <Loader2 className="h-4 w-4 animate-spin text-[#d63626]" />
                        )}
                        <select
                          aria-label={`Update status of order ${
                            order.orderNumber || order._id
                          }`}
                          value={order.status}
                          disabled={busyId === order._id}
                          onChange={(event) =>
                            handleStatusChange(
                              order._id,
                              event.target.value as OrderStatus
                            )
                          }
                          className="h-9 rounded-lg border border-[#eadfd3] bg-white px-2 text-xs font-semibold text-[#1a1614] focus:border-[#d63626] focus:outline-none focus:ring-2 focus:ring-[#d63626]/20"
                        >
                          {ORDER_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <ul className="space-y-1 rounded-lg bg-[#fbf5ee] px-3 py-2 text-xs text-[#5c5049]">
                      {orderItems.map((line, index) => (
                        <li
                          key={`${order._id}-${line.itemId}-${index}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <span>
                            {line.quantity} × {line.itemName}
                          </span>
                          <span className="font-semibold">
                            {formatCurrency(line.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-4 text-xs text-[#6b5e57]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#f27d24]" />
                        Delivery: {formatDate(order.deliveryDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#d63626]" />
                        {order.deliveryAddress}
                      </span>
                    </div>

                    {order.message && (
                      <p className="rounded-lg bg-[#fbf5ee] px-3 py-2 text-xs text-[#5c5049]">
                        Customer note: {order.message}
                      </p>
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
              onClick={() => setPage((current) => current - 1)}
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
              onClick={() => setPage((current) => current + 1)}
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
