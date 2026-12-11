export const PIZZA_CATEGORIES = [
  {
    name: "Classic Pizzas",
    slug: "Classic Pizzas",
    description: "Wood-fired Margherita, Pepperoni, and timeless Italian favorites.",
    badge: "Timeless",
  },
  {
    name: "Vegetarian Pizzas",
    slug: "Vegetarian Pizzas",
    description: "Garden-fresh basil, roasted peppers, mushrooms, and creamy mozzarella.",
    badge: "Fresh",
  },
  {
    name: "Meat Lovers",
    slug: "Meat Lovers",
    description: "Loaded with artisanal salami, smoky bacon, spiced beef, and sausage.",
    badge: "Hearty",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    slug: "Specialty / Gourmet Pizzas",
    description: "Truffle oil, burrata, hot honey, and chef-crafted signature pies.",
    badge: "Chef's Pick",
  },
  {
    name: "Sides & Appetizers",
    slug: "Sides & Appetizers",
    description: "Garlic knots, crispy wings, cheesy breadsticks, and fresh salads.",
    badge: "Shareable",
  },
  {
    name: "Beverages & Desserts",
    slug: "Beverages & Desserts",
    description: "Craft sodas, Italian sparkling drinks, tiramisu, and warm lava cake.",
    badge: "Sweet Finish",
  },
] as const;

export const FREE_PLAN_MAX_ITEMS = 3;

export function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getDashboardPathByRole(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "vendor":
      return "/dashboard/vendor";
    default:
      return "/dashboard/customer";
  }
}
