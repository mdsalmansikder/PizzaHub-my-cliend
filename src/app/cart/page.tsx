"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Minus,
  Pizza,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/constants";
import { useOrderingGuard } from "@/lib/use-ordering-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function CartPage() {
  const router = useRouter();
  const { ensureCustomer } = useOrderingGuard();
  const {
    items,
    totalItems,
    subtotal,
    total,
    isHydrated,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const handleProceedToCheckout = () => {
    if (!ensureCustomer("/checkout")) return;
    router.push("/checkout");
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-10 w-64" />
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
            PizzaHub Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614] sm:text-4xl">
            Your Pizza Cart
          </h1>
          <p className="mt-1 text-sm text-[#6b5e57]">
            Review your pizzas, adjust quantities, then continue to checkout.
          </p>
        </div>
        {items.length > 0 && (
          <p className="text-sm font-semibold text-[#6b5e57]">
            {totalItems} item{totalItems === 1 ? "" : "s"} in cart
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Pizza className="mx-auto h-12 w-12 text-[#d63626]/60" />
            <h2 className="mt-4 font-display text-2xl font-bold text-[#1a1614]">
              Your cart is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6b5e57]">
              Browse approved pizza menus and add your favorites. You can mix
              multiple pizzas from different local kitchens in a single cart.
            </p>
            <Link href="/menu">
              <Button variant="primary" size="lg" className="mt-6 gap-2">
                <ShoppingCart className="h-4 w-4" />
                Browse Pizza Menu
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.itemId}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-[#eadfd3] bg-[#f7f0e8]">
                      <Image
                        src={item.itemImage || "/pizza-placeholder.svg"}
                        alt={item.itemName}
                        unoptimized
                        fill
                        sizes="128px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/menu/${item.itemId}`}
                          className="font-display text-lg font-bold text-[#1a1614] hover:text-[#d63626]"
                        >
                          {item.itemName}
                        </Link>
                        {item.discountPercent > 0 && (
                          <Badge variant="danger">
                            -{item.discountPercent}% OFF
                          </Badge>
                        )}
                      </div>
                      <p className="inline-flex items-center gap-1 text-xs text-[#6b5e57]">
                        <Store className="h-3.5 w-3.5 text-[#d63626]" />
                        {item.vendorName}
                      </p>
                      <p className="text-sm font-bold text-[#d63626]">
                        {formatCurrency(item.unitPrice)}
                        {item.originalPrice > item.unitPrice && (
                          <span className="ml-2 text-xs font-medium text-[#9c8f86] line-through">
                            {formatCurrency(item.originalPrice)}
                          </span>
                        )}
                        <span className="ml-1 text-xs font-normal text-[#6b5e57]">
                          each
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="inline-flex items-center rounded-xl border border-[#eadfd3] bg-white">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.itemName}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-l-xl text-[#4c413b] transition hover:bg-[#f7f0e8] disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={item.quantity <= 1}
                          onClick={() => decrementItem(item.itemId)}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-10 text-center text-sm font-bold text-[#1a1614]"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.itemName}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-r-xl text-[#4c413b] transition hover:bg-[#f7f0e8] disabled:cursor-not-allowed disabled:opacity-40"
                          disabled={item.quantity >= 99}
                          onClick={() => incrementItem(item.itemId)}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#1a1614]">
                        {formatCurrency(
                          Math.round(item.unitPrice * item.quantity * 100) / 100
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end border-t border-[#f3ebe2] pt-3">
                    <button
                      type="button"
                      aria-label={`Remove ${item.itemName} from cart`}
                      onClick={() => removeItem(item.itemId)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-red-600 transition hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove from cart
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6b5e57] hover:text-[#d63626]"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Continue shopping
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="cursor-pointer text-xs font-semibold text-[#9c8f86] underline-offset-2 hover:text-red-600 hover:underline"
              >
                Clear cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#4c413b]">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#4c413b]">
                  <span>Delivery</span>
                  <span className="font-semibold text-emerald-700">Free</span>
                </div>
                <div className="flex justify-between border-t border-[#f3ebe2] pt-3 text-base font-bold text-[#1a1614]">
                  <span>Total</span>
                  <span className="text-[#d63626]">{formatCurrency(total)}</span>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full gap-2"
                onClick={handleProceedToCheckout}
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>

              <p className="text-center text-xs text-[#9c8f86]">
                You will confirm your delivery address and place the order on
                the checkout page. Sign-in is required only for customers.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
