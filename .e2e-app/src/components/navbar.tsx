"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Pizza,
  Settings,
  ShoppingCart,
  User as UserIcon,
  X,
  Crown,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { getDashboardPathByRole } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { totalItems, isHydrated: cartHydrated } = useCart();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dashboardPath = getDashboardPathByRole(user?.role);
  const profileSettingsPath =
    user?.role === "vendor"
      ? "/dashboard/vendor/profile"
      : user?.role === "admin"
      ? "/dashboard/admin"
      : "/dashboard/customer/profile";

  const roleNavLinks = (() => {
    if (!hydrated || !isAuthenticated || !user) return [];
    if (user.role === "customer") {
      return [
        { href: "/dashboard/customer", label: "Dashboard" },
        { href: "/dashboard/customer/orders", label: "My Orders" },
      ];
    }
    if (user.role === "vendor") {
      return [
        { href: "/dashboard/vendor", label: "Vendor Hub" },
        { href: "/dashboard/vendor/menu-items", label: "My Menu" },
        { href: "/dashboard/vendor/orders", label: "Orders" },
        { href: "/dashboard/vendor/subscription", label: "Subscription" },
      ];
    }
    if (user.role === "admin") {
      return [
        { href: "/dashboard/admin", label: "Admin Console" },
        { href: "/dashboard/admin/users", label: "Users" },
        { href: "/dashboard/admin/menu-items", label: "Approvals" },
      ];
    }
    return [];
  })();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Browse Menu" },
    ...roleNavLinks,
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#eadfd3] bg-[#fffdf9]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#d63626] to-[#f27d24] text-white shadow-sm transition-transform group-hover:scale-105">
            <Pizza className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-tight text-[#1a1614]">
              Pizza<span className="text-[#d63626]">Hub</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6b5e57]">
              Artisan Delivery
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#fff1e6] text-[#d63626]"
                    : "text-[#4c413b] hover:bg-[#f7f0e8] hover:text-[#1a1614]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Cart + Auth / Profile */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#eadfd3] bg-white px-3 py-2 text-sm font-semibold text-[#1a1614] shadow-xs transition hover:border-[#d63626]/40 hover:bg-[#fffdf9]"
            aria-label="Open pizza cart"
          >
            <ShoppingCart className="h-4 w-4 text-[#d63626]" />
            <span className="hidden lg:inline">Cart</span>
            <span
              suppressHydrationWarning
              className={cn(
                "absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d63626] px-1 text-[10px] font-bold text-white",
                !cartHydrated || totalItems <= 0 ? "hidden" : ""
              )}
            >
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          </Link>

          {!hydrated || isLoading ? (
            <div className="h-10 w-32 animate-pulse rounded-xl bg-[#f7f0e8]" />
          ) : isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex cursor-pointer items-center gap-2.5 rounded-full border border-[#eadfd3] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#1a1614] shadow-xs transition hover:border-[#d63626]/40 hover:bg-[#fffdf9]"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={32}
                    height={32}
                    unoptimized
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff1e6] text-[#d63626]">
                    <UserIcon className="h-4 w-4" />
                  </div>
                )}
                <span className="max-w-[130px] truncate">{user.name || "Account"}</span>
                {user.role === "vendor" && user.subscriptionPlan === "premium" && (
                  <Crown className="h-3.5 w-3.5 text-[#f27d24]" aria-label="Premium Vendor" />
                )}
                <ChevronDown className="h-4 w-4 text-[#6b5e57]" />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-[#eadfd3] bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-[#f0e6dc] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[#1a1614]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#6b5e57]">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-[#fff1e6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#d63626]">
                      {user.role}
                      {user.role === "vendor" ? ` • ${user.subscriptionPlan}` : ""}
                    </span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={dashboardPath}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1a1614] hover:bg-[#f7f0e8]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#d63626]" />
                      Dashboard
                    </Link>
                    <Link
                      href={profileSettingsPath}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1a1614] hover:bg-[#f7f0e8]"
                    >
                      <Settings className="h-4 w-4 text-[#6b5e57]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={logout}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/sign-in">
                <Button variant="ghost" size="md">
                  Sign In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button variant="primary" size="md">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl p-2 text-[#1a1614] hover:bg-[#f7f0e8] md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#eadfd3] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-semibold",
                  pathname === link.href
                    ? "bg-[#fff1e6] text-[#d63626]"
                    : "text-[#1a1614] hover:bg-[#f7f0e8]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-[#f0e6dc] pt-4">
            <Link
              href="/cart"
              className="mb-3 flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#1a1614] hover:bg-[#f7f0e8]"
            >
              <span className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-[#d63626]" />
                Cart
              </span>
              <span
                suppressHydrationWarning
                className={cn(
                  "rounded-full bg-[#d63626] px-2 py-0.5 text-xs font-bold text-white",
                  !cartHydrated || totalItems <= 0 ? "hidden" : ""
                )}
              >
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            </Link>
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-2">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "User"}
                      width={36}
                      height={36}
                      unoptimized
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1e6] text-[#d63626]">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1a1614]">{user.name}</p>
                    <p className="truncate text-xs text-[#6b5e57]">{user.role}</p>
                  </div>
                </div>
                <Link
                  href={dashboardPath}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#1a1614] hover:bg-[#f7f0e8]"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#d63626]" />
                  Dashboard
                </Link>
                <Link
                  href={profileSettingsPath}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#1a1614] hover:bg-[#f7f0e8]"
                >
                  <Settings className="h-4 w-4 text-[#6b5e57]" />
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/sign-in">
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/sign-up">
                  <Button variant="primary" className="w-full">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
