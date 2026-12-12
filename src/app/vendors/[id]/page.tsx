"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Crown, MapPin, Pizza, Store } from "lucide-react";
import { usersApi } from "@/lib/api-client";
import type { MenuItem, PublicVendor } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MenuCard } from "@/components/menu-card";

function VendorProfileContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [vendor, setVendor] = useState<PublicVendor | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadVendor = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await usersApi.getVendorById(id);
        if (!active) return;
        setVendor(res.vendor);
        setItems(res.items || []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Vendor restaurant not found."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadVendor();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-40" />
        <Skeleton className="mb-8 h-44 w-full rounded-3xl" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#1a1614]">
          Vendor Not Found
        </h1>
        <p className="mt-2 text-sm text-[#6b5e57]">
          {error || "This restaurant profile is currently unavailable."}
        </p>
        <Link href="/menu">
          <Button variant="primary" className="mt-6">
            Browse All Pizzas
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6b5e57] hover:text-[#d63626]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      {/* Restaurant Profile Header */}
      <section className="mb-10 rounded-3xl border border-[#eadfd3] bg-gradient-to-br from-[#fffdf9] to-[#fff4ea] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#eadfd3] bg-white">
            {vendor.image ? (
              <Image
                src={vendor.image}
                alt={vendor.businessName}
                unoptimized
                fill
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#fff1e6] text-[#d63626]">
                <Store className="h-10 w-10" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-[#1a1614]">
                {vendor.businessName}
              </h1>
              {vendor.subscriptionPlan === "premium" && (
                <Badge variant="secondary" className="gap-1">
                  <Crown className="h-3 w-3" />
                  Premium Kitchen
                </Badge>
              )}
            </div>

            <p className="text-sm text-[#5c5049]">
              {vendor.bio ||
                "Independent partner kitchen crafting fresh made-to-order pizzas on PizzaHub."}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#6b5e57]">
              {vendor.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#f27d24]" />
                  {vendor.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Pizza className="h-3.5 w-3.5 text-[#d63626]" />
                {items.length} Available{" "}
                {items.length === 1 ? "Pizza" : "Pizzas"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Vendor Available Pizzas */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1a1614]">
          Available Menu from {vendor.businessName}
        </h2>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#eadfd3] bg-white p-12 text-center text-sm text-[#6b5e57]">
            This vendor currently has no available pizzas listed.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <MenuCard key={item._id} item={item} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function VendorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-8 w-40" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>
      }
    >
      <VendorProfileContent params={params} />
    </Suspense>
  );
}
