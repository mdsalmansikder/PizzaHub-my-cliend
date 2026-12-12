"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShoppingCart,
  Store,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { ApiError, ordersApi } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/constants";
import type { Order } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface PlacedLine {
  itemName: string;
  quantity: number;
  lineTotal: number;
}

interface PlacedSummary {
  orders: Order[];
  orderIds: string[];
  lines: PlacedLine[];
  total: number;
  deliveryDate: string;
  deliveryAddress: string;
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="mb-6 h-10 w-56" />
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    items,
    subtotal,
    total,
    totalItems,
    isHydrated,
    clearCart,
  } = useCart();

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [minDate, setMinDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedSummary | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent("/checkout")}`
      );
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinDate(new Date().toISOString().split("T")[0]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (items.length === 0) {
      toast.error("Your cart is empty. Add a pizza before checking out.");
      return;
    }
    if (items.some((item) => item.quantity < 1 || item.quantity > 99)) {
      toast.error("Each cart item must have a quantity between 1 and 99.");
      return;
    }
    if (!deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      toast.error("Delivery address must be at least 5 characters.");
      return;
    }

    setError(null);

    try {
      setSubmitting(true);
      const res = await ordersApi.createCartOrder({
        items: items.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity,
        })),
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim() || undefined,
      });

      // Snapshot the successful checkout before clearing the persisted cart.
      const summary: PlacedSummary = {
        orders: res.orders || [res.order],
        orderIds:
          res.orderIds || (res.order?._id ? [String(res.order._id)] : []),
        lines: items.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
          lineTotal:
            Math.round(item.unitPrice * item.quantity * 100) / 100,
        })),
        total: res.total ?? total,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
      };

      clearCart();
      setPlaced(summary);
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
      toast.success("Your pizza order was placed successfully.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast.error("Please sign in again to place your order.");
        router.push(
          `/sign-in?callbackUrl=${encodeURIComponent("/checkout")}`
        );
        return;
      }

      const msg =
        err instanceof ApiError
          ? err.message
          : "Could not place your pizza order. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isHydrated || authLoading) {
    return <CheckoutSkeleton />;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#d63626]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#1a1614]">
          Redirecting to Sign In
        </h1>
        <p className="mt-2 text-sm text-[#6b5e57]">
          Your cart is safely saved and will be waiting for you after sign-in.
        </p>
        <Link
          href={`/sign-in?callbackUrl=${encodeURIComponent("/checkout")}`}
          className="mt-5 inline-block text-sm font-semibold text-[#d63626] hover:underline"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  if (user?.role !== "customer") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <Card>
          <CardContent className="p-8 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
            <h1 className="mt-4 font-display text-2xl font-bold text-[#1a1614]">
              Customer Account Required
            </h1>
            <p className="mt-2 text-sm text-[#6b5e57]">
              You are signed in as a <strong>{user?.role}</strong>. Only customer
              accounts can place pizza orders. Your cart has not been cleared.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <Link href="/menu">
                <Button variant="outline">Back to Menu</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="primary">Go to Dashboard</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (placed) {
    const displayId =
      placed.orders[0]?.orderNumber || placed.orderIds[0] || placed.orders[0]?._id;

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-8 text-center text-white">
            <CheckCircle2 className="mx-auto h-12 w-12" />
            <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Pizza Order Placed Successfully
            </h1>
            <p className="mt-1 text-sm text-emerald-50">
              Your order was saved and sent to the kitchen. Your cart is now
              cleared.
            </p>
          </div>

          <CardContent className="space-y-6 p-6">
            <div className="rounded-xl border border-[#eadfd3] bg-[#fbf5ee] p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                Order ID
              </p>
              <p className="mt-1 break-all font-mono text-base font-bold text-[#1a1614]">
                {displayId || "Confirmed"}
              </p>
              {placed.orders.length > 1 && (
                <p className="mt-2 text-xs text-[#6b5e57]">
                  This cart contained items from {placed.orders.length} kitchens,
                  so {placed.orders.length} linked orders were created:
                </p>
              )}
              {placed.orders.length > 1 && (
                <ul className="mt-2 space-y-1 text-xs text-[#4c413b]">
                  {placed.orders.map((order, index) => (
                    <li key={String(order._id || index)}>
                      <span className="font-mono font-semibold">
                        {order.orderNumber ||
                          placed.orderIds[index] ||
                          String(order._id || "")}
                      </span>
                      {order.vendorName ? ` • ${order.vendorName}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[#1a1614]">
                Order Summary
              </h2>
              <div className="mt-3 space-y-2">
                {placed.lines.map((line, index) => (
                  <div
                    key={`${line.itemName}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#fffdf9] px-3 py-2 text-sm"
                  >
                    <span className="text-[#4c413b]">
                      {line.quantity} × {line.itemName}
                    </span>
                    <span className="font-semibold text-[#1a1614]">
                      {formatCurrency(line.lineTotal)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-[#f3ebe2] pt-3 text-base font-bold">
                  <span>Total Paid</span>
                  <span className="text-[#d63626]">
                    {formatCurrency(placed.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#eadfd3] p-3 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                  <Calendar className="h-3.5 w-3.5 text-[#f27d24]" />
                  Delivery Date
                </p>
                <p className="mt-1 font-semibold text-[#1a1614]">
                  {formatDate(placed.deliveryDate)}
                </p>
              </div>
              <div className="rounded-xl border border-[#eadfd3] p-3 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                  <MapPin className="h-3.5 w-3.5 text-[#d63626]" />
                  Delivery Address
                </p>
                <p className="mt-1 font-semibold text-[#1a1614]">
                  {placed.deliveryAddress}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-2 sm:flex-row">
              <Link href="/dashboard/customer/orders">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Track My Orders
                </Button>
              </Link>
              <Link href="/menu">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Order More Pizza
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6b5e57] hover:text-[#d63626]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
          Final Step
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614] sm:text-4xl">
          Pizza Checkout
        </h1>
        <p className="mt-1 text-sm text-[#6b5e57]">
          Confirm your delivery details, then place your order. All prices are
          verified again by the server.
        </p>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-[#d63626]/60" />
            <h2 className="mt-3 font-display text-xl font-bold text-[#1a1614]">
              Your cart is empty
            </h2>
            <p className="mt-1 text-sm text-[#6b5e57]">
              Add at least one pizza to continue to checkout.
            </p>
            <Link href="/menu">
              <Button variant="primary" size="sm" className="mt-5">
                Browse Pizza Menu
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]"
        >
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label
                  htmlFor="checkout-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#d63626]" />
                  Delivery Date
                </label>
                <Input
                  id="checkout-date"
                  type="date"
                  required
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#d63626]" />
                  Delivery Address
                </label>
                <Input
                  id="checkout-address"
                  type="text"
                  required
                  minLength={5}
                  placeholder="Street, apartment/suite, city..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-message"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#f27d24]" />
                  Delivery Note (Optional)
                </label>
                <Textarea
                  id="checkout-message"
                  rows={3}
                  maxLength={500}
                  placeholder="Extra napkins, ring doorbell, crust preference..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="rounded-xl bg-[#fbf5ee] p-4 text-xs text-[#6b5e57]">
                Signed in as{" "}
                <span className="font-semibold text-[#1a1614]">
                  {user?.name || user?.email}
                </span>
                . Your order will appear in My Orders immediately after it is
                placed.
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Placing Your Order...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Place Pizza Order • {formatCurrency(total)}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Your Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.itemId} className="flex items-center gap-3">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#eadfd3] bg-[#f7f0e8]">
                      <Image
                        src={item.itemImage || "/pizza-placeholder.svg"}
                        alt={item.itemName}
                        unoptimized
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1a1614]">
                        {item.itemName}
                      </p>
                      <p className="truncate text-xs text-[#6b5e57]">
                        <Store className="mr-1 inline h-3 w-3" />
                        {item.vendorName} • Qty {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-[#1a1614]">
                      {formatCurrency(
                        Math.round(item.unitPrice * item.quantity * 100) / 100
                      )}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-[#f3ebe2] pt-3 text-sm">
                <div className="flex justify-between text-[#4c413b]">
                  <span>Items ({totalItems})</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#4c413b]">
                  <span>Delivery</span>
                  <span className="font-semibold text-emerald-700">Free</span>
                </div>
                <div className="flex justify-between border-t border-[#f3ebe2] pt-2 text-base font-bold text-[#1a1614]">
                  <span>Total</span>
                  <span className="text-[#d63626]">{formatCurrency(total)}</span>
                </div>
              </div>

              <Badge variant="success" className="w-full justify-center py-1.5">
                Server-verified prices
              </Badge>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
