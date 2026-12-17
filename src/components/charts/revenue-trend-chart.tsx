"use client";

import { useState } from "react";
import { MONTHLY_ANALYTICS } from "@/features/tenants/seed-data";
import { formatCurrency } from "@/lib/utils";

export function RevenueTrendChart() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(
    MONTHLY_ANALYTICS.length - 1,
  );

  const maxTotal = Math.max(
    ...MONTHLY_ANALYTICS.map((d) => d.bookings + d.donations),
  );

  const activePoint =
    hoveredIdx !== null ? MONTHLY_ANALYTICS[hoveredIdx] : MONTHLY_ANALYTICS[0];

  return (
    <div className="p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-5 text-xs font-medium text-stone-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-orange-600" />
            e-Hundi &amp; Donations
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
            Seva &amp; Room Bookings
          </span>
        </div>

        <div className="rounded-xl border border-[#efe9e0] bg-[#fcfaf7] px-3 py-1.5 text-xs">
          <span className="font-bold text-stone-900">{activePoint.month}:</span>{" "}
          <span className="text-stone-600">
            Donations {formatCurrency(activePoint.donations)} • Sevas{" "}
            {formatCurrency(activePoint.bookings)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 items-end gap-3 h-52 pt-4">
        {MONTHLY_ANALYTICS.map((item, idx) => {
          const donationPct = Math.round((item.donations / maxTotal) * 100);
          const bookingPct = Math.round((item.bookings / maxTotal) * 100);
          const isHovered = hoveredIdx === idx;

          return (
            <button
              key={item.month}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(idx)}
              className="group flex h-full flex-col items-center justify-end gap-2 cursor-pointer focus:outline-none"
            >
              <div className="flex w-full max-w-[44px] flex-1 flex-col justify-end gap-0.5 rounded-t-xl">
                <div
                  style={{ height: `${bookingPct}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    isHovered ? "bg-amber-500" : "bg-amber-400/90"
                  }`}
                />
                <div
                  style={{ height: `${donationPct}%` }}
                  className={`w-full rounded-b-md transition-all ${
                    isHovered ? "bg-orange-700" : "bg-orange-600/90"
                  }`}
                />
              </div>
              <span
                className={`text-xs font-semibold ${
                  isHovered ? "text-orange-700" : "text-stone-500"
                }`}
              >
                {item.month}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
