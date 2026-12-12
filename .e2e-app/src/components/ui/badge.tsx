import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "outline";

const styles: Record<BadgeVariant, string> = {
  default: "bg-[#f7f0e8] text-[#6b5e57]",
  primary: "bg-[#d63626]/10 text-[#d63626]",
  secondary: "bg-[#f27d24]/15 text-[#b45309]",
  success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border border-amber-200",
  danger: "bg-red-50 text-red-700 border border-red-200",
  outline: "border border-[#eadfd3] bg-white text-[#1a1614]",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
