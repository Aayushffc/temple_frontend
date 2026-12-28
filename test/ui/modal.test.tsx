import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@/components/ui/modal";

describe("Modal", () => {
  it("renders nothing while closed", () => {
    render(
      <Modal open={false} onClose={vi.fn()} title="Donation details">
        <p>Donation form</p>
      </Modal>,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows modal content and closes from its button or Escape key", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal
        open
        onClose={onClose}
        title="Donation details"
        subtitle="Review your offering"
      >
        <p>Donation form</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("heading", { name: "Donation details" })).toBeTruthy();
    expect(screen.getByText("Review your offering")).toBeTruthy();
    expect(screen.getByText("Donation form")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();

    rerender(
      <Modal open={false} onClose={onClose} title="Donation details">
        <p>Donation form</p>
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose from the accessible close button", () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Donation details">
        <p>Donation form</p>
      </Modal>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close modal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
