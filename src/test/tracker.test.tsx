import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TrackerApp } from "../routes/index";

describe("daily tracker role views", () => {
  it("keeps client assignments read-only while allowing completion updates", () => {
    render(<TrackerApp />);

    fireEvent.click(screen.getByRole("button", { name: "Client" }));

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByText("Overnight oats & berries")).toBeInTheDocument();

    const completionToggle = screen.getByRole("button", {
      name: "Mark complete Chicken quinoa bowl",
    });
    fireEvent.click(completionToggle);

    expect(completionToggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("3 of 5 tasks")).toBeInTheDocument();
  });

  it("shares dietitian assignment edits with the client view", () => {
    render(<TrackerApp />);

    fireEvent.change(
      screen.getByRole("textbox", { name: "Meal assignment: Overnight oats & berries" }),
      { target: { value: "Apple cinnamon oats" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Client" }));

    expect(screen.getByText("Apple cinnamon oats")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
