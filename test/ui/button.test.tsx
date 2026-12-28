import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("uses accessible defaults and forwards click events", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Donate</Button>);

    const button = screen.getByRole("button", { name: "Donate" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.classList.contains("bg-gradient-to-r")).toBe(true);
    expect(button.classList.contains("h-10")).toBe(true);

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("respects disabled state and custom button properties", () => {
    const onClick = vi.fn();
    render(
      <Button
        type="submit"
        variant="danger"
        size="sm"
        className="custom-class"
        disabled
        onClick={onClick}
      >
        Delete
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Delete" });
    expect(button.getAttribute("type")).toBe("submit");
    expect(button.classList.contains("bg-rose-600")).toBe(true);
    expect(button.classList.contains("h-8")).toBe(true);
    expect(button.classList.contains("custom-class")).toBe(true);

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
