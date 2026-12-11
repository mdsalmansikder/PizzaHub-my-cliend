import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-11 w-full rounded-xl border border-[#eadfd3] bg-white px-3.5 text-sm text-[#1a1614] placeholder:text-[#9c8f86] transition focus:border-[#d63626] focus:outline-none focus:ring-2 focus:ring-[#d63626]/20 disabled:cursor-not-allowed disabled:bg-[#f7f0e8]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-xl border border-[#eadfd3] bg-white p-3.5 text-sm text-[#1a1614] placeholder:text-[#9c8f86] transition focus:border-[#d63626] focus:outline-none focus:ring-2 focus:ring-[#d63626]/20 disabled:cursor-not-allowed disabled:bg-[#f7f0e8]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
