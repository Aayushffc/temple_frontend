import { render, screen } from "@testing-library/react";
import { Heart } from "lucide-react";
import { describe, expect, it } from "vitest";
import { StatCard } from "@/components/ui/stat-card";

describe("StatCard", () => {
  it("renders its value and positive trend", () => {
    render(
      <StatCard
        label="Monthly donations"
        value="₹1,24,000"
        trend="+12% from last month"
        icon={Heart}
      />,
    );

    expect(screen.getByText("Monthly donations")).toBeTruthy();
    expect(screen.getByText("₹1,24,000")).toBeTruthy();
    expect(screen.getByText("+12% from last month").classList.contains("text-emerald-700")).toBe(true);
  });

  it("uses the negative trend style and omits an absent trend", () => {
    const { rerender } = render(
      <StatCard
        label="Pending bookings"
        value="8"
        trend="-2 today"
        trendPositive={false}
        icon={Heart}
      />,
    );

    expect(screen.getByText("-2 today").classList.contains("text-amber-700")).toBe(true);

    rerender(
      <StatCard label="Pending bookings" value="8" icon={Heart} />,
    );
    expect(screen.queryByText("-2 today")).toBeNull();
  });
});
