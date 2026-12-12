"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Calendar, Loader2, MapPin, Package, Store } from "lucide-react";
import { ApiError, ordersApi } from "@/lib/api-client";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/constants";
import type { Order } from "@/types";
import { RoleGuard } from "@/components/role-guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await ordersApi.getMyOrders();
      setOrders(res.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch your orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    if (cancellingId) return;
    try {
      setCancellingId(orderId);
      await ordersApi.cancelOrder(orderId);
      toast.success("Order cancelled successfully.");
      await loadOrders();
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Could not cancel order.";
      toast.error(msg);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["customer"]}>
      <DashboardShell
        role="customer"
        title="My Orders"
        subtitle="View your pizza orders and cancel any pending order before it is accepted."
      >
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={loadOrders}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-[#d63626]/60" />
              <h2 className="mt-3 font-display text-xl font-bold text-[#1a1614]">
                No Orders Yet
              </h2>
              <p className="mt-1 text-sm text-[#6b5e57]">
                Explore our approved menus and place your first pizza delivery order.
              </p>
              <Link href="/menu">
                <Button variant="primary" size="sm" className="mt-5">
                  Browse Menu
                </Button>
              </Link>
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
                        itemName: order.itemName || "Ordered Menu Item",
                        itemImage: order.itemImage,
                        itemPrice: order.itemPrice || 0,
                        quantity: order.quantity || 1,
                        lineTotal: order.total || order.itemPrice || 0,
                      },
                    ];
              const firstItem = orderItems[0];
              const coverImage = firstItem.itemImage || "/pizza-placeholder.svg";
              const displayName =
                orderItems.length > 1
                  ? `${firstItem.itemName} + ${orderItems.length - 1} more`
                  : firstItem.itemName;
              const orderTotal =
                order.total ??
                orderItems.reduce((sum, line) => sum + line.lineTotal, 0);

              return (
                <Card key={order._id}>
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#eadfd3] bg-[#f7f0e8]">
                        <Image
                          src={coverImage}
                          alt={displayName}
                          unoptimized
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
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
                            Placed {formatDateTime(order.createdAt)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-[#4c413b]">
                          {orderItems.length === 1 ? (
                            <Link
                              href={`/menu/${firstItem.itemId}`}
                              className="font-semibold text-[#d63626] hover:underline"
                            >
                              {displayName}
                            </Link>
                          ) : (
                            <span className="font-semibold text-[#1a1614]">
                              {displayName}
                            </span>
                          )}
                          <Link
                            href={`/vendors/${order.vendorId}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#6b5e57] hover:text-[#d63626] hover:underline"
                          >
                            <Store className="h-3.5 w-3.5" />
                            {order.vendorName || `Vendor #${order.vendorId.slice(-6)}`}
                          </Link>
                        </div>

                        {orderItems.length > 1 && (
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
                        )}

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
                            Note: {order.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {orderItems.length === 1 && (
                        <Link href={`/menu/${firstItem.itemId}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      )}
                      {order.status === "pending" && (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancelOrder(order._id)}
                        >
                          {cancellingId === order._id ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Cancelling...
                            </>
                          ) : (
                            "Cancel Order"
                          )}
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
