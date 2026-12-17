import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  trend,
  trendPositive = true,
  icon: Icon,
  accentClass = "bg-orange-50 text-orange-600",
}: {
  label: string;
  value: string;
  trend?: string;
  trendPositive?: boolean;
  icon: LucideIcon;
  accentClass?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-[0_1px_3px_rgba(20,18,16,0.04)] transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
            {value}
          </p>
        </div>
        <div className={cn("rounded-xl p-2.5", accentClass)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend ? (
        <p
          className={cn(
            "mt-3 text-xs font-medium",
            trendPositive ? "text-emerald-700" : "text-amber-700",
          )}
        >
          {trend}
        </p>
      ) : null}
    </div>
  );
}
