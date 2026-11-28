import { fireEvent, render, screen, within } from "@testing-library/react";
import { addDays } from "date-fns";
import { afterEach, describe, expect, it, vi } from "vitest";
import { dateKey } from "@/lib/care-plan";
import { TrackerApp } from "@/components/tracker-app";

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("care plan demo", () => {
  it("shares client check-ins with the dietitian and keeps clients separate", () => {
    render(<TrackerApp />);

    click("Continue as Maya Chen");
    expect(screen.queryByText("Chicken quinoa bowl")).not.toBeInTheDocument();
    click("Activate demo subscription");
    expect(screen.getByText("Chicken quinoa bowl")).toBeInTheDocument();
    expect(screen.getByText(/Today you have/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Show daily reminder" }));
    expect(screen.queryByText(/Today you have/)).not.toBeInTheDocument();

    click("Done: Chicken quinoa bowl");
    click("Skipped: Salmon & greens");
    expect(screen.getByRole("button", { name: "Done: Chicken quinoa bowl" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const lunch = screen.getByText("Chicken quinoa bowl").closest("li")!;
    fireEvent.click(within(lunch).getByText("Add a note"));
    fireEvent.change(within(lunch).getByRole("textbox"), { target: { value: "Easy to pack." } });
    fireEvent.click(within(lunch).getByRole("button", { name: "Save note" }));

    click("Sign out");
    click("Continue as dietitian");
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(screen.getByText("Easy to pack.")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: "Client" }), {
      target: { value: "ravi" },
    });
    expect(screen.queryByText("Easy to pack.")).not.toBeInTheDocument();

    click("Sign out");
    click("Continue as Ravi Shah");
    expect(screen.getByRole("heading", { name: "Waiting for your plan" })).toBeInTheDocument();
  });

  it("publishes a weekday revision for the future and preserves the original check-in", () => {
    const monday = new Date(2026, 10, 23, 12);
    const tuesday = addDays(monday, 1);
    vi.setSystemTime(monday);
    render(<TrackerApp />);

    click("Continue as Maya Chen");
    click("Activate demo subscription");
    click("Done: Chicken quinoa bowl");
    click("Sign out");
    click("Continue as dietitian");

    const item = within(screen.getByRole("group", { name: "Chicken quinoa bowl" }));
    fireEvent.change(item.getByRole("textbox", { name: "Name" }), {
      target: { value: "Lentil bowl" },
    });
    fireEvent.change(item.getByRole("combobox", { name: "Frequency" }), {
      target: { value: "weekdays" },
    });
    expect(screen.getByRole("button", { name: "Publish plan" })).toBeDisabled();
    fireEvent.click(item.getByRole("checkbox", { name: "Tue" }));
    expect(screen.getByLabelText("Effective date")).toHaveValue(dateKey(tuesday));
    click("Publish plan");

    click("Sign out");
    click("Continue as Maya Chen");
    expect(screen.getByRole("status")).toHaveTextContent("Your updated plan starts");
    expect(screen.getByRole("button", { name: "Done: Chicken quinoa bowl" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    vi.setSystemTime(tuesday);
    fireEvent.focus(window);
    expect(screen.getByRole("button", { name: "Done: Lentil bowl" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    vi.setSystemTime(addDays(tuesday, 1));
    fireEvent.focus(window);
    expect(screen.queryByText("Lentil bowl")).not.toBeInTheDocument();
    click("Sign out");
    click("Continue as dietitian");
    expect(screen.getByText("1/3")).toBeInTheDocument();
  });

  it("publishes a first plan with a one-time item that does not repeat", () => {
    const monday = new Date(2026, 10, 23, 12);
    vi.setSystemTime(monday);
    render(<TrackerApp />);

    click("Continue as dietitian");
    fireEvent.change(screen.getByRole("combobox", { name: "Client" }), {
      target: { value: "ravi" },
    });
    click("Add item");
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), {
      target: { value: "Kitchen setup" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Frequency" }), {
      target: { value: "once" },
    });
    click("Publish plan");
    click("Sign out");
    click("Continue as Ravi Shah");
    click("Activate demo subscription");
    expect(screen.getByRole("heading", { name: "Kitchen setup" })).toBeInTheDocument();

    vi.setSystemTime(addDays(monday, 1));
    fireEvent.focus(window);
    expect(screen.getByText("There’s nothing scheduled today.")).toBeInTheDocument();
    click("Sign out");
    click("Continue as dietitian");
    fireEvent.change(screen.getByRole("combobox", { name: "Client" }), {
      target: { value: "ravi" },
    });
    expect(screen.queryByRole("group", { name: "Kitchen setup" })).not.toBeInTheDocument();
  });

  it("remembers dark mode across demo sessions", () => {
    const first = render(<TrackerApp />);
    click("Dark mode");
    expect(document.documentElement).toHaveClass("dark");
    first.unmount();

    render(<TrackerApp />);
    expect(document.documentElement).toHaveClass("dark");
    click("Continue as dietitian");
    click("Light mode");
    expect(document.documentElement).not.toHaveClass("dark");
  });
});
