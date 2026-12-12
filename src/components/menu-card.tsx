"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { MapPin, ArrowRight, ShoppingCart, Store } from "lucide-react";
import type { MenuItem } from "@/types";
import { formatCurrency } from "@/lib/constants";
import { useCart } from "@/context/cart-context";
import { useOrderingGuard } from "@/lib/use-ordering-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function MenuCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const router = useRouter();
  const { addItem, getQuantity } = useCart();
  const { ensureCustomer } = useOrderingGuard();
  const coverImage = item.images?.[0] || "/pizza-placeholder.svg";
  const discount = Number(item.discountPercent) || 0;
  const effectivePrice =
    discount > 0
      ? Math.round(item.price * (1 - discount / 100) * 100) / 100
      : item.price;
  const isAvailable = item.isAvailable !== false && item.status === "approved";
  const inCart = getQuantity(item._id);

  const handleAddToCart = () => {
    if (!isAvailable) {
      toast.error("This pizza is currently unavailable.");
      return;
    }
    if (!ensureCustomer(`/menu/${item._id}`)) {
      return;
    }
    addItem(
      {
        itemId: item._id,
        itemName: item.itemName,
        itemImage: item.images?.[0] || null,
        unitPrice: effectivePrice,
        originalPrice: item.price,
        discountPercent: discount,
        vendorId: item.vendorId,
        vendorName: item.vendorName,
      },
      1
    );
    toast.success(`${item.itemName} added to your cart.`);
  };

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;
    router.push(`/menu/${item._id}`);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      onClick={handleCardClick}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#eadfd3] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#d63626]/8"
    >
      <Link href={`/menu/${item._id}`} className="relative aspect-[16/11] w-full overflow-hidden bg-[#f7f0e8]">
        <Image
          src={coverImage}
          alt={item.itemName}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="bg-white/95 backdrop-blur-xs shadow-xs">
            {item.category}
          </Badge>
          {discount > 0 && (
            <Badge variant="danger" className="shadow-xs">
              -{discount}% OFF
            </Badge>
          )}
          {!isAvailable && (
            <Badge variant="outline" className="bg-white/95 text-red-700 shadow-xs">
              Unavailable
            </Badge>
          )}
        </div>
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-xl bg-[#1a1614]/88 px-3 py-1 text-sm font-bold text-white backdrop-blur-xs">
          {discount > 0 && (
            <span className="text-xs font-normal text-zinc-300 line-through">
              {formatCurrency(item.price)}
            </span>
          )}
          <span>{formatCurrency(effectivePrice)}</span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex-1 space-y-2">
          <h3 className="line-clamp-1 font-display text-lg font-bold text-[#1a1614] group-hover:text-[#d63626] transition-colors">
            <Link href={`/menu/${item._id}`}>{item.itemName}</Link>
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-[#6b5e57]">
            {item.description}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          className="mt-4 w-full gap-2"
          disabled={!isAvailable}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="h-4 w-4" />
          {isAvailable ? "Add to Cart" : "Currently Unavailable"}
          {inCart > 0 && (
            <span className="ml-1 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold">
              {inCart} in cart
            </span>
          )}
        </Button>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f3ebe2] pt-3.5 text-xs text-[#6b5e57]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f27d24]" />
              <span className="truncate">{item.location}</span>
            </span>
            <Link
              href={`/vendors/${item.vendorId}`}
              className="inline-flex items-center gap-1 truncate font-medium hover:text-[#d63626] hover:underline"
            >
              <Store className="h-3.5 w-3.5 shrink-0 text-[#6b5e57]" />
              <span className="truncate">
                {item.vendorName || `Vendor #${item.vendorId.slice(-5)}`}
              </span>
            </Link>
          </div>

          <Link
            href={`/menu/${item._id}`}
            className="inline-flex items-center gap-1 font-semibold text-[#d63626] hover:text-[#b82a1c]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
