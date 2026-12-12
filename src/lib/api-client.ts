import { fetchAuthJwt, SERVER_URL } from "./auth-client";
import type {
  AdminStats,
  CustomerStats,
  MenuItem,
  MenuItemStatus,
  Order,
  OrderStatus,
  PaginationMeta,
  PublicVendor,
  SubscriptionPlan,
  Transaction,
  UserProfile,
  UserRole,
  VendorStats,
} from "@/types";

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

function getFriendlyStatusMessage(status: number, serverMessage?: string): string {
  if (serverMessage) return serverMessage;
  switch (status) {
    case 400:
      return "Invalid request. Please check your input.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "Conflict: This action cannot be completed in the current state.";
    case 422:
      return "Validation failed. Please check the form fields.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    case 503:
      return "Service temporarily unavailable. Please try again shortly.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (!headers.has("Content-Type") && rest.body && typeof rest.body === "string") {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await fetchAuthJwt();
    if (!token) {
      throw new ApiError(401, "Authentication required. Please sign in.");
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${SERVER_URL}${path}`, {
      ...rest,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      503,
      "Unable to reach the PizzaHub server. Please check your connection."
    );
  }

  const json = await response.json().catch(() => null);

  if (!response.ok || (json && json.success === false)) {
    const msg = getFriendlyStatusMessage(
      response.status,
      json?.message || json?.error
    );
    throw new ApiError(response.status, msg, json);
  }

  return (json?.data !== undefined ? json.data : json) as T;
}

// ---------- User & Profile ----------
export const usersApi = {
  getMe: () => apiRequest<{ user: UserProfile }>("/api/users/me", { auth: true }),
  updateMe: (payload: {
    name?: string;
    image?: string | null;
    businessName?: string;
    bio?: string | null;
    location?: string | null;
  }) =>
    apiRequest<{ user: UserProfile }>("/api/users/me", {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    }),
  getVendors: () =>
    apiRequest<{ vendors: PublicVendor[] }>("/api/users/vendors"),
  getVendorById: (id: string) =>
    apiRequest<{ vendor: PublicVendor; items: MenuItem[] }>(
      `/api/users/vendors/${encodeURIComponent(id)}`
    ),
  applyVendor: (payload: {
    businessName: string;
    ownerName?: string;
    phone?: string;
    address?: string;
    location: string;
    category?: string;
    bio?: string;
    image?: string;
  }) =>
    apiRequest<{ user: UserProfile }>("/api/users/vendor-apply", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }),
};

// ---------- Image Upload (ImgBB via backend) ----------
export const uploadApi = {
  uploadImage: (imageBase64: string, fileName?: string) =>
    apiRequest<{ url: string; displayUrl: string; deleteUrl: string | null }>(
      "/api/upload/image",
      {
        method: "POST",
        auth: true,
        body: JSON.stringify({ imageBase64, fileName }),
      }
    ),
};

// ---------- Menu Items ----------
export interface PublicMenuQuery {
  search?: string;
  category?: string;
  location?: string;
  vendorId?: string;
  featured?: boolean;
  discounted?: boolean;
  sort?: "newest" | "popular" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}

export const menuApi = {
  getPublicItems: (params: PublicMenuQuery = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.category) qs.set("category", params.category);
    if (params.location) qs.set("location", params.location);
    if (params.vendorId) qs.set("vendorId", params.vendorId);
    if (params.featured) qs.set("featured", "true");
    if (params.discounted) qs.set("discounted", "true");
    if (params.sort) qs.set("sort", params.sort);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString();
    return apiRequest<{ items: MenuItem[]; pagination: PaginationMeta }>(
      `/api/menu-items${queryStr ? `?${queryStr}` : ""}`
    );
  },

  getPublicItemById: (id: string) =>
    apiRequest<{ item: MenuItem }>(`/api/menu-items/${encodeURIComponent(id)}`),

  getVendorMyItems: (status?: MenuItemStatus | "") => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest<{ items: MenuItem[] }>(`/api/menu-items/vendor/my-items${qs}`, {
      auth: true,
    });
  },

  createItem: (payload: {
    itemName: string;
    category: string;
    description: string;
    price: number;
    location: string;
    images: string[];
    isAvailable?: boolean;
    discountPercent?: number;
    isFeatured?: boolean;
  }) =>
    apiRequest<{ item: MenuItem }>("/api/menu-items", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }),

  updateItem: (
    id: string,
    payload: Partial<{
      itemName: string;
      category: string;
      description: string;
      price: number;
      location: string;
      images: string[];
      isAvailable: boolean;
      discountPercent: number;
      isFeatured: boolean;
      status: "inactive";
    }>
  ) =>
    apiRequest<{ item: MenuItem }>(`/api/menu-items/${encodeURIComponent(id)}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify(payload),
    }),

  deleteItem: (id: string) =>
    apiRequest<null>(`/api/menu-items/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    }),
};

// ---------- Orders ----------
export const ordersApi = {
  createOrder: (payload: {
    itemId: string;
    deliveryDate: string;
    deliveryAddress: string;
    message?: string;
  }) =>
    apiRequest<{ order: Order }>("/api/orders", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }),

  createCartOrder: (payload: {
    items: Array<{ itemId: string; quantity: number }>;
    deliveryDate: string;
    deliveryAddress: string;
    message?: string;
  }) =>
    apiRequest<{
      order: Order;
      orders: Order[];
      orderIds: string[];
      orderGroupId: string;
      total: number;
    }>("/api/orders", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    }),

  getMyOrders: () =>
    apiRequest<{ orders: Order[] }>("/api/orders/my-orders", { auth: true }),

  getVendorOrders: (status?: OrderStatus | "") => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest<{ orders: Order[] }>(`/api/orders/vendor-orders${qs}`, {
      auth: true,
    });
  },

  getOrderById: (id: string) =>
    apiRequest<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`, {
      auth: true,
    }),

  cancelOrder: (id: string) =>
    apiRequest<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}/cancel`, {
      method: "PATCH",
      auth: true,
    }),

  updateOrderStatus: (
    id: string,
    status: "accepted" | "rejected" | "preparing" | "out_for_delivery" | "delivered"
  ) =>
    apiRequest<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ status }),
    }),
};

// ---------- Stats ----------
export const statsApi = {
  getCustomerStats: () =>
    apiRequest<CustomerStats>("/api/stats/customer", { auth: true }),
  getVendorStats: () =>
    apiRequest<VendorStats>("/api/stats/vendor", { auth: true }),
  getAdminStats: () =>
    apiRequest<AdminStats>("/api/stats/admin", { auth: true }),
};

// ---------- Stripe Subscription ----------
export const stripeApi = {
  createCheckoutSession: () =>
    apiRequest<{ sessionId: string; url: string }>(
      "/api/stripe/create-checkout-session",
      {
        method: "POST",
        auth: true,
      }
    ),

  getSubscriptionStatus: () =>
    apiRequest<{
      subscriptionPlan: SubscriptionPlan;
      subscriptionExpiresAt: string | null;
      transactions: Transaction[];
    }>("/api/stripe/subscription-status", { auth: true }),
};

// ---------- Admin ----------
export const adminApi = {
  getUsers: (params: { search?: string; role?: UserRole | ""; page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.role) qs.set("role", params.role);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString();
    return apiRequest<{ users: UserProfile[]; pagination: PaginationMeta }>(
      `/api/admin/users${queryStr ? `?${queryStr}` : ""}`,
      { auth: true }
    );
  },

  toggleUserBlock: (id: string, isBlocked: boolean) =>
    apiRequest<{ user: UserProfile }>(
      `/api/admin/users/${encodeURIComponent(id)}/block`,
      {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isBlocked }),
      }
    ),

  reviewVendorApplication: (id: string, status: "approved" | "rejected") =>
    apiRequest<{ user: UserProfile }>(
      `/api/admin/users/${encodeURIComponent(id)}/vendor-application`,
      {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      }
    ),

  getMenuItems: (params: { status?: MenuItemStatus | ""; search?: string; page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString();
    return apiRequest<{ items: MenuItem[]; pagination: PaginationMeta }>(
      `/api/admin/menu-items${queryStr ? `?${queryStr}` : ""}`,
      { auth: true }
    );
  },

  updateMenuItemStatus: (
    id: string,
    status: "approved" | "rejected" | "inactive"
  ) =>
    apiRequest<{ item: MenuItem }>(
      `/api/admin/menu-items/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      }
    ),

  getOrders: (params: { status?: OrderStatus | ""; page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString();
    return apiRequest<{ orders: Order[]; pagination: PaginationMeta }>(
      `/api/admin/orders${queryStr ? `?${queryStr}` : ""}`,
      { auth: true }
    );
  },

  updateOrderStatus: (id: string, status: OrderStatus) =>
    apiRequest<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      }
    ),

  getTransactions: (params: { page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString();
    return apiRequest<{ transactions: Transaction[]; pagination: PaginationMeta }>(
      `/api/admin/transactions${queryStr ? `?${queryStr}` : ""}`,
      { auth: true }
    );
  },
};
