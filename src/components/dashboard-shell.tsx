"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Crown,
  LayoutDashboard,
  PackagePlus,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon:
    | "dashboard"
    | "orders"
    | "menu"
    | "add"
    | "subscription"
    | "profile"
    | "users"
    | "approvals"
    | "transactions";
}

const iconMap = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  menu: UtensilsCrossed,
  add: PackagePlus,
  subscription: Crown,
  profile: Settings,
  users: Users,
  approvals: ShieldCheck,
  transactions: Receipt,
};

export const CUSTOMER_NAV: NavItem[] = [
  { href: "/dashboard/customer", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/customer/orders", label: "My Orders", icon: "orders" },
  { href: "/dashboard/customer/profile", label: "Profile Settings", icon: "profile" },
];

export const VENDOR_NAV: NavItem[] = [
  { href: "/dashboard/vendor", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/vendor/menu-items", label: "My Menu Items", icon: "menu" },
  { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: "add" },
  { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: "orders" },
  { href: "/dashboard/vendor/subscription", label: "Subscription", icon: "subscription" },
  { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: "profile" },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: "dashboard" },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: "users" },
  { href: "/dashboard/admin/menu-items", label: "Manage Menu Items", icon: "approvals" },
  { href: "/dashboard/admin/orders", label: "Manage Orders", icon: "orders" },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: "transactions" },
];

export function DashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const items =
    role === "admin" ? ADMIN_NAV : role === "vendor" ? VENDOR_NAV : CUSTOMER_NAV;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-2">
          <div className="rounded-2xl border border-[#eadfd3] bg-white p-3 shadow-xs">
            <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-[#6b5e57]">
              {role} Workspace
            </p>
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {items.map((item) => {
                const Icon = iconMap[item.icon];
                const isExactRoot =
                  item.href === "/dashboard/customer" ||
                  item.href === "/dashboard/vendor" ||
                  item.href === "/dashboard/admin";
                const active = isExactRoot
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-[#d63626] text-white shadow-xs"
                        : "text-[#4c413b] hover:bg-[#f7f0e8] hover:text-[#1a1614]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 space-y-6">
          <div className="border-b border-[#eadfd3] pb-4">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1a1614] sm:text-3xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-[#6b5e57]">{subtitle}</p>
            )}
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
