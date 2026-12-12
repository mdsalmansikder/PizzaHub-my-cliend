# PizzaHub — Pizza Ordering & Delivery Platform (Frontend)

PizzaHub is a full-stack pizza ordering, local pizzeria marketplace, and delivery management platform built with Next.js App Router, TypeScript, Tailwind CSS, Better Auth, and Stripe.

## Features

- **Public Marketplace**:
  - Hero banner, featured approved menu items (public to everyone, including guests and signed-in vendors), 6 curated pizza categories, ordering workflow, and vendor partner section. Ordering actions remain customer-only.
  - **Browse Menu (`/menu`)** with server-backed search (name & description), category filtering, location filtering, sorting (`newest`, `popular`, `price_asc`, `price_desc`), pagination, and URL query synchronization.
  - **Menu Details (`/menu/[id]`)** with photo gallery and customer delivery order form (date, address, optional kitchen note).
  - Custom 404 page (`/not-found`).
- **Authentication & Role-Based Access**:
  - Email/Password Sign Up & Sign In + Google OAuth via Better Auth.
  - Role selection during registration (`customer` or `vendor`; public `admin` registration is blocked).
  - Immediate Navbar & session synchronization backed by JWT + `/api/users/me`.
- **Customer Dashboard (`/dashboard/customer`)**:
  - Live order statistics, recent orders, full order history, pending-order cancellation, and profile settings with ImgBB photo upload.
- **Vendor Dashboard (`/dashboard/vendor`)**:
  - Kitchen overview & order status charts, menu item CRUD (`pending`, `approved`, `rejected`, `inactive`), ImgBB image uploads, Free plan 3-item limit enforcement, incoming order acceptance/rejection, and Stripe Vendor Premium subscription management.
- **Admin Dashboard (`/dashboard/admin`)**:
  - Platform KPIs & charts, user search/role filtering & block/unblock controls, menu item approval/rejection/deactivation queue, and Stripe subscription transaction history.

## Technology Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack, Cache Components, React Compiler)
- **Language**: TypeScript `^5`, React `19.3.1`
- **Styling & UI**: Tailwind CSS `4.3.3`, ShadCN-style UI primitives, `lucide-react`, `framer-motion`, `sonner`, `clsx`, `tailwind-merge`
- **Authentication**: `better-auth` (`jwtClient`, `useSession`, `signIn`, `signUp`, `signOut`)
- **Payments**: `@stripe/stripe-js` (Vendor Premium subscription via backend Stripe Checkout & Webhook)

## Remote Image Handling

User- and vendor-provided image URLs bypass the Next.js image optimizer to prevent server-side fetches to arbitrary hosts. The optimizer allowlist is limited to the fixed homepage hero image.

## Installation & Local Setup

```bash
npm install
```

Create `.env.local` in the frontend root with the required environment variable names (never commit `.env` or `.env.local`):

- `NEXT_PUBLIC_API_URL` — Backend origin, with no `/api` path (e.g., `http://localhost:8000`). This is the preferred frontend variable.
- `NEXT_PUBLIC_SERVER_URL` — Legacy alias accepted when `NEXT_PUBLIC_API_URL` is unset.

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the **backend** `.env` only. See the backend README for Google Cloud Console configuration and the exact callback URI. Never place OAuth secrets or Stripe secret keys in frontend environment files.

For Vercel, set `NEXT_PUBLIC_API_URL=https://pizza-hub-my-server.vercel.app` in the frontend project and redeploy after changing it. Set `CLIENT_URL`, `BETTER_AUTH_URL`, `MONGODB_URI`, and `BETTER_AUTH_SECRET` in the backend project; see the backend deployment guide for their values.

### Local Run Commands

```bash
# Development server
npm run dev

# TypeScript check
npx tsc --noEmit

# ESLint check
npm run lint

# Production build & start
npm run build
npm run start
```

## Advanced Search & Sorting (`/menu`)

The Browse Menu page synchronizes filters (`search`, `category`, `location`, `sort`, `page`) with the URL query string and queries `GET /api/menu-items` on the backend:
- **Search**: Case-insensitive regex match across `itemName` and `description`.
- **Category & Location**: Server-side filtering for approved & active menu items only.
- **Sorting**: Supports `newest` (default), `popular`, `price_asc`, and `price_desc`.
- **Pagination**: Server-side `page` and `limit` with `totalPages` metadata.

## Role-Based Routing

`RoleGuard` (`src/components/role-guard.tsx`) protects `/dashboard/customer/*`, `/dashboard/vendor/*`, and `/dashboard/admin/*`:
- Waits for session & `/api/users/me` verification before redirecting, preserving authenticated sessions on page reload.
- Redirects unauthenticated visitors to `/sign-in?callbackUrl=...`.
- Displays an Account Suspended screen for blocked users (`isBlocked: true`).
- Redirects authenticated users with a different role to their own dashboard (`/dashboard/customer`, `/dashboard/vendor`, or `/dashboard/admin`).
- All authorization is independently enforced by the backend via JWT verification (`verifyToken`) and role middleware (`requireCustomer`, `requireVendor`, `requireAdmin`).
- Customer order creation is restricted to the authenticated customer role on the backend. Guests are redirected to sign-in with a return URL when they attempt Buy Now, Add to Cart, Order Now, or Checkout; vendor and admin accounts can browse publicly but cannot use customer ordering flows.

## Links

- **Live Site**: *(Add deployed Vercel URL)*
- **Frontend Repository**: *(Add GitHub frontend repo URL)*
- **Backend Repository**: *(Add GitHub backend repo URL)*
