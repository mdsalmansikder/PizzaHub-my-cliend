"use client";

import { Suspense, useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Store,
} from "lucide-react";
import { menuApi } from "@/lib/api-client";
import { formatCurrency } from "@/lib/constants";
import { useOrderingGuard } from "@/lib/use-ordering-guard";
import type { MenuItem } from "@/types";
import { useCart } from "@/context/cart-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function MenuDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { addItem, getQuantity } = useCart();
  const { ensureCustomer } = useOrderingGuard();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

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

  const discount = Number(item.discountPercent) || 0;
  const effectivePrice =
    discount > 0
      ? Math.round(item.price * (1 - discount / 100) * 100) / 100
      : item.price;
  const isAvailable = item.isAvailable !== false && item.status === "approved";
  const inCart = getQuantity(item._id);
  const lineTotal = Math.round(effectivePrice * quantity * 100) / 100;

  const handleAddToCart = () => {
    if (!isAvailable) {
      toast.error("This pizza is currently unavailable.");
      return;
    }
    if (!ensureCustomer(`/menu/${item._id}`)) {
      return;
    }
    addItem(
      {
        itemId: item._id,
        itemName: item.itemName,
        itemImage: item.images?.[0] || null,
        unitPrice: effectivePrice,
        originalPrice: item.price,
        discountPercent: discount,
        vendorId: item.vendorId,
        vendorName: item.vendorName,
      },
      quantity
    );
    setJustAdded(true);
    toast.success(
      `${quantity} × ${item.itemName} added to your cart.`
    );
  };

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
              unoptimized
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            {!isAvailable && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#1a1614]/60">
                <span className="rounded-full bg-white px-5 py-2 text-sm font-bold text-red-700">
                  Currently Unavailable
                </span>
              </div>
            )}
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
                    unoptimized
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Cart Actions */}
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{item.category}</Badge>
              <Badge variant={isAvailable ? "success" : "danger"}>
                {isAvailable ? "Available" : "Unavailable"}
              </Badge>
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

            <div className="flex flex-wrap items-baseline gap-2">
              <p className="text-2xl font-extrabold text-[#d63626]">
                {formatCurrency(effectivePrice)}
              </p>
              {discount > 0 && (
                <>
                  <span className="text-sm font-medium text-[#9c8f86] line-through">
                    {formatCurrency(item.price)}
                  </span>
                  <Badge variant="danger">-{discount}% OFF</Badge>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#5c5049]">
              {item.description}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Add Pizza to Cart</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isAvailable ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  This menu item is not currently available for ordering. Please
                  choose another approved pizza from the menu.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#6b5e57]">
                        Quantity
                      </p>
                      <p className="mt-1 text-xs text-[#9c8f86]">
                        {inCart > 0
                          ? `${inCart} already in your cart`
                          : "Add multiple pizzas in one checkout"}
                      </p>
                    </div>
                    <div className="inline-flex items-center rounded-xl border border-[#eadfd3] bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-l-xl text-[#4c413b] transition hover:bg-[#f7f0e8] disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span
                        aria-live="polite"
                        className="w-12 text-center text-sm font-bold text-[#1a1614]"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-r-xl text-[#4c413b] transition hover:bg-[#f7f0e8] disabled:cursor-not-allowed disabled:opacity-40"
                        disabled={quantity >= 99}
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#fbf5ee] px-4 py-3 text-sm">
                    <span className="font-semibold text-[#4c413b]">
                      Item subtotal
                    </span>
                    <span className="font-bold text-[#d63626]">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className="w-full gap-2"
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart • {formatCurrency(lineTotal)}
                  </Button>

                  {justAdded && (
                    <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        Added to your cart. Your cart is saved on this device
                        while you keep browsing.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Link href="/cart" className="flex-1">
                      <Button variant="outline" className="w-full gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Go to Cart
                      </Button>
                    </Link>
                    <Link href="/menu" className="flex-1">
                      <Button variant="ghost" className="w-full">
                        Continue Shopping
                      </Button>
                    </Link>
                  </div>

                  <p className="text-center text-xs text-[#9c8f86]">
                    You will be asked to sign in with a Customer account at
                    checkout. Your cart is preserved.
                  </p>
                </>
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
