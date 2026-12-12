"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const CART_STORAGE_KEY = "pizzahub_cart_v1";
export const MAX_CART_QUANTITY = 99;

const emptySubscribe = () => () => {};
const getClientHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

export interface CartItem {
  itemId: string;
  itemName: string;
  itemImage: string | null;
  unitPrice: number;
  originalPrice: number;
  discountPercent: number;
  vendorId: string;
  vendorName: string;
  quantity: number;
}

export interface CartItemInput {
  itemId: string;
  itemName: string;
  itemImage?: string | null;
  unitPrice: number;
  originalPrice?: number;
  discountPercent?: number;
  vendorId: string;
  vendorName?: string;
  quantity?: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  totalItems: number;
  subtotal: number;
  total: number;
  isHydrated: boolean;
  addItem: (item: CartItemInput, quantity?: number) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  incrementItem: (itemId: string) => void;
  decrementItem: (itemId: string) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  getQuantity: (itemId: string) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function roundMoney(value: number): number {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_CART_QUANTITY, Math.max(1, Math.trunc(value)));
}

function normalizeStoredItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const itemId = typeof value.itemId === "string" ? value.itemId : "";
  const itemName = typeof value.itemName === "string" ? value.itemName : "";
  const unitPrice = Number(value.unitPrice);

  if (!itemId || !itemName || !Number.isFinite(unitPrice) || unitPrice < 0) {
    return null;
  }

  return {
    itemId,
    itemName,
    itemImage:
      typeof value.itemImage === "string" && value.itemImage
        ? value.itemImage
        : null,
    unitPrice: roundMoney(unitPrice),
    originalPrice: Number.isFinite(Number(value.originalPrice))
      ? roundMoney(Number(value.originalPrice))
      : roundMoney(unitPrice),
    discountPercent: Math.max(0, Number(value.discountPercent) || 0),
    vendorId: typeof value.vendorId === "string" ? value.vendorId : "",
    vendorName:
      typeof value.vendorName === "string" ? value.vendorName : "PizzaHub Kitchen",
    quantity: clampQuantity(Number(value.quantity)),
  };
}

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed
      .map(normalizeStoredItem)
      .filter((item): item is CartItem => {
        if (!item || seen.has(item.itemId)) return false;
        seen.add(item.itemId);
        return true;
      });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hasLoadedCart, setHasLoadedCart] = useState(false);

  // The Navbar lives inside a Suspense boundary that React may hydrate after
  // mount effects have already run, so a plain useState flag would make the
  // server HTML (no badge) and the hydrating render (badge) disagree.
  // useSyncExternalStore always returns the server snapshot during hydration,
  // then flips to the client snapshot once hydration is complete.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydratedSnapshot,
    getServerHydratedSnapshot
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setItems(readStoredCart());
      setHasLoadedCart(true);
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        setItems(readStoredCart());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!isHydrated || !hasLoadedCart) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable in private browsing; the in-memory cart still works.
    }
  }, [items, isHydrated, hasLoadedCart]);

  const addItem = useCallback((input: CartItemInput, quantity = 1) => {
    const nextQuantity = clampQuantity(Number(quantity));
    setItems((current) => {
      const existingIndex = current.findIndex(
        (item) => item.itemId === input.itemId
      );
      if (existingIndex >= 0) {
        const next = [...current];
        next[existingIndex] = {
          ...next[existingIndex],
          // Refresh display data in case the menu item changed since it was added.
          itemName: input.itemName,
          itemImage: input.itemImage ?? next[existingIndex].itemImage,
          unitPrice: roundMoney(input.unitPrice),
          originalPrice: roundMoney(input.originalPrice ?? input.unitPrice),
          discountPercent: Math.max(0, Number(input.discountPercent) || 0),
          vendorId: input.vendorId,
          vendorName: input.vendorName || next[existingIndex].vendorName,
          quantity: clampQuantity(
            next[existingIndex].quantity + nextQuantity
          ),
        };
        return next;
      }
      return [
        ...current,
        {
          itemId: input.itemId,
          itemName: input.itemName,
          itemImage: input.itemImage ?? null,
          unitPrice: roundMoney(input.unitPrice),
          originalPrice: roundMoney(input.originalPrice ?? input.unitPrice),
          discountPercent: Math.max(0, Number(input.discountPercent) || 0),
          vendorId: input.vendorId,
          vendorName: input.vendorName || "PizzaHub Kitchen",
          quantity: nextQuantity,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: clampQuantity(quantity) }
          : item
      )
    );
  }, []);

  const incrementItem = useCallback((itemId: string) => {
    setItems((current) =>
      current.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: clampQuantity(item.quantity + 1) }
          : item
      )
    );
  }, []);

  const decrementItem = useCallback((itemId: string) => {
    setItems((current) =>
      current.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: clampQuantity(item.quantity - 1) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setItems((current) => current.filter((item) => item.itemId !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getQuantity = useCallback(
    (itemId: string) =>
      items.find((item) => item.itemId === itemId)?.quantity ?? 0,
    [items]
  );

  const subtotal = useMemo(
    () =>
      roundMoney(
        items.reduce(
          (sum, item) => sum + roundMoney(item.unitPrice * item.quantity),
          0
        )
      ),
    [items]
  );

  const total = subtotal;
  const itemCount = items.length;
  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalItems,
        subtotal,
        total,
        isHydrated,
        addItem,
        updateQuantity,
        incrementItem,
        decrementItem,
        removeItem,
        clearCart,
        getQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
