import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BadgeVariant =
  | "neutral"
  | "saffron"
  | "success"
  | "warning"
  | "danger"
  | "maroon";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-stone-100 text-stone-700 border-stone-200",
  saffron: "bg-orange-50 text-orange-700 border-orange-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  maroon: "bg-red-950/10 text-red-900 border-red-900/20",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
