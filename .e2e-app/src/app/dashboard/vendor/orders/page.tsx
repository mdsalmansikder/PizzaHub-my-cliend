"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Calendar, Check, Loader2, MapPin, User as UserIcon, X } from "lucide-react";
import { ApiError, ordersApi } from "@/lib/api-client";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/constants";
import type { Order, OrderStatus } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await ordersApi.getVendorOrders(statusFilter);
      setOrders(res.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const handleAction = async (
    id: string,
    status: "accepted" | "rejected" | "preparing" | "out_for_delivery" | "delivered"
  ) => {
    if (busyId) return;
    try {
      setBusyId(id);
      await ordersApi.updateOrderStatus(id, status);
      toast.success(`Order updated to ${status.replace(/_/g, " ")}.`);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update order status."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["vendor"]}>
      <DashboardShell
        role="vendor"
        title="Customer Orders"
        subtitle="Accept, reject, prepare, and update delivery status for orders on your pizzas."
      >
        <div className="flex flex-wrap gap-2">
          {(
            [
              "",
              "pending",
              "accepted",
              "preparing",
              "out_for_delivery",
              "delivered",
              "rejected",
              "cancelled",
            ] as const
          ).map((st) => (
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
              {st ? st.replace(/_/g, " ") : "All"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={loadOrders}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#6b5e57]">
              No customer orders match this filter.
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
                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#6b5e57]">
                        {order.orderNumber || `#${order._id.slice(-8)}`}
                      </span>
                      <StatusBadge status={order.status} />
                      <span className="text-xs font-bold text-[#d63626]">
                        {formatCurrency(orderTotal)}
                      </span>
                      <span className="text-xs text-[#9c8f86]">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#4c413b]">
                      {orderItems.length === 1 ? (
                        <Link
                          href={`/menu/${orderItems[0].itemId}`}
                          className="font-semibold text-[#d63626] hover:underline"
                        >
                          {orderItems[0].itemName}
                        </Link>
                      ) : (
                        <span className="font-semibold text-[#1a1614]">
                          {orderItems.length} menu items
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3.5 w-3.5" />
                        {order.customerName || `Customer #${order.customerId.slice(-6)}`}
                      </span>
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
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {order.status === "pending" && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => handleAction(order._id, "accepted")}
                        >
                          {busyId === order._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => handleAction(order._id, "rejected")}
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                    {order.status === "accepted" && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busyId === order._id}
                        onClick={() => handleAction(order._id, "preparing")}
                      >
                        Start Preparing
                      </Button>
                    )}
                    {order.status === "preparing" && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => handleAction(order._id, "out_for_delivery")}
                        >
                          Out for Delivery
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busyId === order._id}
                          onClick={() => handleAction(order._id, "delivered")}
                        >
                          Mark Delivered
                        </Button>
                      </>
                    )}
                    {order.status === "out_for_delivery" && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busyId === order._id}
                        onClick={() => handleAction(order._id, "delivered")}
                      >
                        Mark Delivered
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
              );
            })}
          </div>
        )}
      </DashboardShell>
    </RoleGuard>
  );
}
