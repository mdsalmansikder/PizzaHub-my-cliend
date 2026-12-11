export type UserRole = "customer" | "vendor" | "admin";

export type SubscriptionPlan = "free" | "premium";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isBlocked: boolean;
  businessName: string | null;
  bio?: string | null;
  location?: string | null;
  vendorApplicationStatus?: "pending" | "approved" | "rejected" | null;
  vendorApplication?: {
    businessName: string;
    ownerName?: string;
    email?: string;
    phone?: string;
    address?: string;
    location: string;
    category?: string;
    bio?: string;
    image?: string | null;
    appliedAt?: string;
  } | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
  createdAt: string | null;
}

export interface PublicVendor {
  id: string;
  name: string;
  businessName: string;
  image: string | null;
  bio: string | null;
  location: string | null;
  subscriptionPlan: SubscriptionPlan;
  createdAt: string | null;
  availablePizzaCount: number;
}

export type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive";

export interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuItemStatus;
  isAvailable?: boolean;
  discountPercent?: number;
  isFeatured?: boolean;
  orderCount?: number;
  vendorName?: string;
  vendorPlan?: SubscriptionPlan;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export interface Order {
  _id: string;
  itemId: string;
  itemName?: string;
  itemPrice?: number;
  originalPrice?: number;
  discountPercent?: number;
  itemImage?: string | null;
  vendorId: string;
  vendorName?: string;
  customerId: string;
  customerName?: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  stripeEventId?: string;
  status: string;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminStats {
  totalUsers: number;
  usersByRole: Record<string, number>;
  totalMenuItems: number;
  pendingMenuApprovals: number;
  menuByStatus: Record<string, number>;
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  totalTransactions: number;
  totalRevenue: number;
}

export interface VendorStats {
  activeMenuCount: number;
  pendingMenuCount: number;
  menuByStatus: Record<string, number>;
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt: string | null;
  totalSubscriptionSpent: number;
}

export interface CustomerStats {
  totalOrders: number;
  ordersByStatus: Record<string, number>;
}
