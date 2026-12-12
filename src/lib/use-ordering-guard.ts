"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";

/**
 * Shared guard for customer-only ordering actions (Add to Cart, Buy Now,
 * Proceed to Checkout, Order Now).
 *
 * Guests are sent to the sign-in page with a callback URL so they land back on
 * the menu item or ordering page they came from. Signed-in vendors and admins
 * can keep browsing the public menu but cannot use customer ordering flows.
 */
export function useOrderingGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();

  const ensureCustomer = useCallback(
    (intendedPath?: string) => {
      if (!isAuthenticated || !user) {
        const callbackUrl = intendedPath || pathname || "/menu";
        router.push(
          `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`
        );
        return false;
      }

      if (user.role !== "customer") {
        toast.error(
          "Only customer accounts can place pizza orders. Vendor accounts can still browse the menu."
        );
        return false;
      }

      return true;
    },
    [isAuthenticated, user, pathname, router]
  );

  return { ensureCustomer, isAuthenticated, user };
}
