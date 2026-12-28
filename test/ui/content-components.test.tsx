import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";

describe("Badge", () => {
  it("renders its content with the requested status style", () => {
    render(<Badge variant="success">Confirmed</Badge>);

    const badge = screen.getByText("Confirmed");
    expect(badge.tagName).toBe("SPAN");
    expect(badge.classList.contains("bg-emerald-50")).toBe(true);
  });
});

describe("Card", () => {
  it("renders a titled header, optional description, action, and body", () => {
    render(
      <Card>
        <CardHeader
          title="Daily offerings"
          description="Updated today"
          action={<button type="button">View all</button>}
        />
        <p>Offering records</p>
      </Card>,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Daily offerings" }),
    ).toBeTruthy();
    expect(screen.getByText("Updated today")).toBeTruthy();
    expect(screen.getByRole("button", { name: "View all" })).toBeTruthy();
    expect(screen.getByText("Offering records")).toBeTruthy();
  });
});
