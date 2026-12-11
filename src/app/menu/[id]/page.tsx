"use client";

import { Suspense, useEffect, useState, use } from "react";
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
  Store,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { ApiError, menuApi, ordersApi } from "@/lib/api-client";
import { formatCurrency } from "@/lib/constants";
import type { MenuItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function MenuDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadItem = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await menuApi.getPublicItemById(id);
        if (!active) return;
        setItem(res.item);
        setSelectedImage(res.item.images?.[0] || "/pizza-placeholder.svg");
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Menu item not found.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadItem();
    return () => {
      active = false;
    };
  }, [id]);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || submitting) return;

    if (!deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      toast.error("Delivery address must be at least 5 characters.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await ordersApi.createOrder({
        itemId: item._id,
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim() || undefined,
      });
      setOrderPlacedId(res.order._id);
      toast.success("Order placed! You can track it in My Orders.");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Could not submit your order. Please try again.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-36" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#1a1614]">
          Menu Item Unavailable
        </h1>
        <p className="mt-2 text-sm text-[#6b5e57]">
          {error || "This menu item could not be found or is no longer active."}
        </p>
        <Link href="/menu">
          <Button variant="primary" className="mt-6">
            Back to Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  const minDate = new Date().toISOString().split("T")[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6b5e57] hover:text-[#d63626]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Menu
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#eadfd3] bg-[#f7f0e8] shadow-sm">
            <Image
              src={selectedImage || "/pizza-placeholder.svg"}
              alt={item.itemName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          </div>

          {item.images && item.images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {item.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-20 w-24 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img
                      ? "border-[#d63626]"
                      : "border-[#eadfd3] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${item.itemName} photo ${i + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Order Form */}
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{item.category}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6b5e57]">
                <MapPin className="h-3.5 w-3.5 text-[#f27d24]" />
                {item.location}
              </span>
              <Link
                href={`/vendors/${item.vendorId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#d63626] hover:underline"
              >
                <Store className="h-3.5 w-3.5" />
                {item.vendorName || `Vendor #${item.vendorId.slice(-6)}`}
              </Link>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a1614] sm:text-4xl">
              {item.itemName}
            </h1>

            <p className="text-2xl font-extrabold text-[#d63626]">
              {formatCurrency(item.price)}
            </p>

            <p className="text-sm leading-relaxed text-[#5c5049]">
              {item.description}
            </p>
          </div>

          {/* Order Card */}
          <Card>
            <CardHeader>
              <CardTitle>Place Pizza Order</CardTitle>
            </CardHeader>
            <CardContent>
              {authLoading ? (
                <div className="flex items-center gap-2 py-4 text-sm text-[#6b5e57]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking your account...
                </div>
              ) : !isAuthenticated ? (
                <div className="space-y-4 rounded-xl bg-[#fbf5ee] p-4">
                  <p className="text-sm text-[#4c413b]">
                    Sign in with your Customer account to submit a delivery
                    order for this item.
                  </p>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() =>
                      router.push(
                        `/sign-in?callbackUrl=${encodeURIComponent(`/menu/${id}`)}`
                      )
                    }
                  >
                    Sign In to Order
                  </Button>
                </div>
              ) : user?.role !== "customer" ? (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">Customer Account Required</p>
                    <p className="mt-1 text-xs">
                      You are signed in as a <strong>{user?.role}</strong>. Only
                      customer accounts can place pizza orders.
                    </p>
                  </div>
                </div>
              ) : orderPlacedId ? (
                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-emerald-900">
                      Order Confirmed!
                    </h3>
                    <p className="mt-1 text-xs text-emerald-800">
                      Order ID: <span className="font-mono">{orderPlacedId}</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Link href="/dashboard/customer/orders">
                      <Button variant="primary" size="sm">
                        Track My Orders
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setOrderPlacedId(null);
                        setDeliveryDate("");
                        setDeliveryAddress("");
                        setMessage("");
                      }}
                    >
                      Place Another Order
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="deliveryDate"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#d63626]" />
                      Delivery Date
                    </label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      min={minDate}
                      required
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="deliveryAddress"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#d63626]" />
                      Delivery Address
                    </label>
                    <Input
                      id="deliveryAddress"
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
                      htmlFor="orderMessage"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4c413b]"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-[#f27d24]" />
                      Delivery Note (Optional)
                    </label>
                    <Textarea
                      id="orderMessage"
                      rows={3}
                      maxLength={500}
                      placeholder="Extra napkins, ring doorbell, crust preference..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Order...
                      </>
                    ) : (
                      `Submit Order • ${formatCurrency(item.price)}`
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function MenuDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-8 w-36" />
          <div className="grid gap-8 lg:grid-cols-2">
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      }
    >
      <MenuDetailsContent params={params} />
    </Suspense>
  );
}
