import Link from "next/link";
import { Pizza, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#eadfd3] bg-[#1a1614] text-[#f7f0e8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#d63626] to-[#f27d24] text-white">
                <Pizza className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Pizza<span className="text-[#f27d24]">Hub</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#bfb2a8]">
              PizzaHub connects hungry pizza lovers with local artisan pizzerias.
              Fresh dough, wood-fired crusts, and dependable doorstep delivery.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PizzaHub on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#f7f0e8] transition hover:bg-[#d63626]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PizzaHub on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#f7f0e8] transition hover:bg-[#d63626]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PizzaHub on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#f7f0e8] transition hover:bg-[#d63626]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                  <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                </svg>
              </a>
            </div>
          </div>

          {/* Important Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#bfb2a8]">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="transition hover:text-white">
                  Browse Pizza Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Classic%20Pizzas"
                  className="transition hover:text-white"
                >
                  Classic Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Specialty%20%2F%20Gourmet%20Pizzas"
                  className="transition hover:text-white"
                >
                  Gourmet Specials
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner & Account */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Account & Partners
            </h4>
            <ul className="space-y-2.5 text-sm text-[#bfb2a8]">
              <li>
                <Link href="/sign-in" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="transition hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/vendor/subscription"
                  className="transition hover:text-white"
                >
                  Vendor Premium Plan
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/customer/orders"
                  className="transition hover:text-white"
                >
                  Track My Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-[#bfb2a8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f27d24]" />
                <span>742 Brick Oven Way, Culinary District, NY 10012</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#f27d24]" />
                <span>+1 (555) 234-7499</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#f27d24]" />
                <span>support@pizzahub.app</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#9c8f86] sm:flex-row">
          <p>&copy; 2026 PizzaHub. All rights reserved.</p>
          <p>PizzaHub — Pizza Ordering &amp; Delivery Platform</p>
        </div>
      </div>
    </footer>
  );
}
