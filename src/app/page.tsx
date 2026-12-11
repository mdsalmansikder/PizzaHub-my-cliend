"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChefHat,
  Clock,
  Crown,
  Flame,
  MapPin,
  Percent,
  Pizza,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";
import { menuApi } from "@/lib/api-client";
import { useAuth } from "@/context/auth-context";
import { useSession } from "@/lib/auth-client";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import type { MenuItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MenuCard } from "@/components/menu-card";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80";

export default function HomePage() {
  const { user, isLoading: profileLoading } = useAuth();
  const { data: session, isPending: sessionPending } = useSession();
  const roleLoading =
    sessionPending ||
    (Boolean(session?.user?.id) && (!user || profileLoading));
  const showFeatured = !roleLoading && user?.role !== "vendor";

  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [popular, setPopular] = useState<MenuItem[]>([]);
  const [deals, setDeals] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeatured = useCallback(async (includeFeatured: boolean) => {
    try {
      setLoading(true);
      setError(null);
      const [latestRes, popularRes, dealsRes] = await Promise.all([
        includeFeatured
          ? menuApi.getPublicItems({ limit: 6, sort: "newest" })
          : Promise.resolve({ items: [] as MenuItem[] }),
        menuApi.getPublicItems({ limit: 3, sort: "popular" }),
        menuApi.getPublicItems({ limit: 3, discounted: true }),
      ]);
      setFeatured(latestRes.items || []);
      setPopular(popularRes.items || []);
      setDeals(dealsRes.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load featured menu items."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (roleLoading) return;
    const t = setTimeout(() => {
      void loadFeatured(showFeatured);
    }, 0);
    return () => clearTimeout(t);
  }, [roleLoading, showFeatured, loadFeatured]);

  return (
    <div className="flex flex-col">
      {/* A. Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#eadfd3] bg-gradient-to-br from-[#fffdf9] via-[#fff5ec] to-[#ffe8d6]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f27d24]/30 bg-white/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#d63626] shadow-xs">
              <Flame className="h-3.5 w-3.5 text-[#f27d24]" />
              Brick-Oven Fresh • Delivered Hot
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#1a1614] sm:text-5xl lg:text-6xl">
              Artisan Pizzas,{" "}
              <span className="text-[#d63626]">Crafted Local</span> &amp;
              Delivered Fast.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5c5049] sm:text-lg">
              Discover hand-stretched dough, San Marzano tomato sauce, and bold
              gourmet toppings from independent pizzerias near you. Order in
              seconds and track every step to your door.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/menu">
                <Button size="lg" variant="primary" className="gap-2">
                  Explore Pizza Menu
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/vendor/register">
                <Button size="lg" variant="outline">
                  Become a Vendor
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-[#6b5e57]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Admin-Verified Menus
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#f27d24]" />
                Scheduled Delivery Dates
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#d63626]" />
                Local Neighborhood Kitchens
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#eadfd3] bg-[#f7f0e8] shadow-2xl shadow-[#d63626]/10">
              <Image
                src={HERO_IMAGE}
                alt="Fresh wood-fired artisan pizza with basil and melted mozzarella"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1614]/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl border border-white/20 bg-white/92 p-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d63626] text-white">
                    <Pizza className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1a1614]">
                      Wood-Fired &amp; Made to Order
                    </p>
                    <p className="text-xs text-[#6b5e57]">
                      Browse approved menus from local kitchens
                    </p>
                  </div>
                </div>
                <Link
                  href="/menu"
                  className="hidden rounded-lg bg-[#1a1614] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#d63626] sm:inline-block"
                >
                  Order Now
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* B. Featured Menu Items */}
      {showFeatured && (
        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
              Fresh From Local Ovens
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614]">
              Featured Menu Items
            </h2>
            <p className="mt-1 text-sm text-[#6b5e57]">
              Approved, active dishes ready for doorstep delivery.
            </p>
          </div>
          <Link href="/menu">
            <Button variant="outline" size="sm" className="gap-1.5">
              View All Menu
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-[#eadfd3] bg-white p-4 space-y-4"
              >
                <Skeleton className="aspect-[16/11] w-full" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => void loadFeatured(showFeatured)}
            >
              Retry
            </Button>
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dfd0c0] bg-[#fbf5ee] p-12 text-center">
            <Pizza className="mx-auto h-10 w-10 text-[#d63626]/60" />
            <h3 className="mt-3 font-display text-xl font-bold text-[#1a1614]">
              No Approved Menu Items Yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#6b5e57]">
              Vendors are firing up the ovens! Check back shortly or register as a
              vendor to publish your first pizza menu.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link href="/menu">
                <Button variant="outline" size="sm">
                  Browse Menu
                </Button>
              </Link>
              <Link href="/vendor/register">
                <Button variant="primary" size="sm">
                  Become a Vendor
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, idx) => (
              <MenuCard key={item._id} item={item} index={idx} />
            ))}
          </div>
        )}
        </section>
      )}

      {/* C. Promotional Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#d63626] via-[#e24e24] to-[#f27d24] p-8 text-white shadow-lg sm:flex-row sm:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Percent className="h-3.5 w-3.5" />
              Multi-Vendor Marketplace Deals
            </span>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Freshly Baked by Independent Local Kitchens
            </h2>
            <p className="max-w-xl text-sm text-white/90">
              Every pizza is made to order by independent pizzerias — no warehouse stock, zero middlemen. Discover kitchen-direct specials and limited-time discounts.
            </p>
          </div>
          <Link href="/menu" className="shrink-0">
            <Button size="lg" variant="outline" className="border-white bg-white text-[#d63626] hover:bg-white/90">
              Explore Deals
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* C2. Popular & Discounted Pizzas */}
      {!loading && (popular.length > 0 || deals.length > 0) && (
        <section className="mx-auto w-full max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
          {popular.length > 0 && (
            <div>
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#d63626]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Customer Favorites
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#1a1614] sm:text-3xl">
                    Popular Pizzas
                  </h2>
                </div>
                <Link href="/menu?sort=popular" className="text-sm font-semibold text-[#d63626] hover:underline">
                  See all popular
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {popular.map((item, idx) => (
                  <MenuCard key={`pop-${item._id}`} item={item} index={idx} />
                ))}
              </div>
            </div>
          )}

          {deals.length > 0 && (
            <div>
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#f27d24]">
                    <Percent className="h-3.5 w-3.5" />
                    Limited-Time Offers
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#1a1614] sm:text-3xl">
                    Hot Pizza Discounts
                  </h2>
                </div>
                <Link href="/menu" className="text-sm font-semibold text-[#d63626] hover:underline">
                  Browse menu
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {deals.map((item, idx) => (
                  <MenuCard key={`deal-${item._id}`} item={item} index={idx} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* C3. Pizza Categories */}
      <section className="border-y border-[#eadfd3] bg-[#fbf5ee]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#f27d24]">
              Curated Cravings
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614]">
              Explore by Pizza Category
            </h2>
            <p className="mt-1 text-sm text-[#6b5e57]">
              Jump straight to the flavors you love, from classic Neapolitan pies
              to sweet Italian finishes.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PIZZA_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/menu?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#eadfd3] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#d63626]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#fff1e6] px-2.5 py-0.5 text-xs font-semibold text-[#d63626]">
                      {cat.badge}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#9c8f86] transition-transform group-hover:translate-x-1 group-hover:text-[#d63626]" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#1a1614] group-hover:text-[#d63626]">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6b5e57]">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* D1. How PizzaHub Works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#d63626]">
            Simple &amp; Transparent
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1a1614]">
            From Oven to Doorstep in 3 Steps
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Search,
              step: "01",
              title: "Search & Filter Local Menus",
              body: "Filter approved pizzas by category, neighborhood location, keywords, and price sorting.",
            },
            {
              icon: ChefHat,
              step: "02",
              title: "Schedule Your Delivery",
              body: "Choose your preferred delivery date, enter your address, and add kitchen notes for the vendor.",
            },
            {
              icon: Truck,
              step: "03",
              title: "Track Order Status Live",
              body: "Vendors accept or update your order in real time, and you can cancel any pending order anytime.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#eadfd3] bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff1e6] text-[#d63626]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-sm font-bold text-[#bfb2a8]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#1a1614]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6b5e57]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* D2. Partner With PizzaHub (Vendors) */}
      <section className="mx-auto mb-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#1a1614] via-[#2b221e] to-[#3a251d] p-8 text-white shadow-xl sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#f27d24]">
                <Store className="h-3.5 w-3.5" />
                For Pizzerias &amp; Kitchens
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Grow Your Pizza Kitchen on PizzaHub
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#d7cbc2] sm:text-base">
                Start free with up to 3 active menu items, manage incoming
                customer orders from one clean dashboard, and upgrade to Vendor
                Premium anytime for unlimited listings.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/vendor/register">
                  <Button variant="secondary" size="lg">
                    Become a Vendor
                  </Button>
                </Link>
                <Link href="/menu">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    See Live Marketplace
                  </Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#f27d24]">
                <Crown className="h-4 w-4" />
                Vendor Premium Highlights
              </div>
              <ul className="space-y-2.5 text-sm text-[#f7f0e8]">
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#f27d24]" />
                  Unlimited active &amp; pending menu items
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#f27d24]" />
                  Verified Premium badge on your kitchen profile
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#f27d24]" />
                  Secure Stripe-powered monthly subscription
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
