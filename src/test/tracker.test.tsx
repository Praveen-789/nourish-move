import { fireEvent, render, screen, within } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { addDays } from "date-fns";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { dateKey } from "@/lib/care-plan";
import { TrackerApp } from "@/components/tracker-app";
import { createAppStore } from "@/lib/store";

async function renderApp(initialPath = "/") {
  const store = createAppStore();
  const root = createRootRoute({
    component: () => (
      <Provider store={store}>
        <Outlet />
      </Provider>
    ),
  });
  const today = createRoute({ getParentRoute: () => root, path: "/", component: TrackerApp });
  const subscription = createRoute({
    getParentRoute: () => root,
    path: "/subscription",
    component: () => <TrackerApp view="subscription" />,
  });
  const router = createRouter({
    routeTree: root.addChildren([today, subscription]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

async function activatePlan() {
  fireEvent.click(screen.getByRole("link", { name: "View subscription" }));
  const activate = await screen.findByRole("button", { name: "Activate demo subscription" });
  fireEvent.click(activate);
  fireEvent.click(screen.getByRole("link", { name: "Open today’s plan" }));
  await screen.findByRole("heading", { name: "Your plan today" });
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function signOut() {
  fireEvent.click(screen.getByLabelText(/account options/));
  click("Sign out");
}

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("care plan demo", () => {
  it("shares client check-ins with the dietitian and keeps clients separate", async () => {
    await renderApp();

    click("Continue as Maya Chen");
    expect(screen.queryByText("Chicken quinoa bowl")).not.toBeInTheDocument();
    await activatePlan();
    expect(screen.getByText("Chicken quinoa bowl")).toBeInTheDocument();
    expect(screen.getByText(/Today you have/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Show daily reminder" }));
    expect(screen.queryByText(/Today you have/)).not.toBeInTheDocument();

    click("Done: Chicken quinoa bowl");
    click("Skipped: Salmon & greens");
    expect(screen.getByRole("button", { name: "Done: Chicken quinoa bowl" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const lunch = screen.getByText("Chicken quinoa bowl").closest("li")!;
    const actions = within(lunch).getByRole("button", {
      name: "Show actions for Chicken quinoa bowl",
    });
    fireEvent.click(actions);
    expect(actions).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(within(lunch).getByRole("button", { name: "Add a note" }));
    fireEvent.change(within(lunch).getByRole("textbox"), { target: { value: "Easy to pack." } });
    fireEvent.click(within(lunch).getByRole("button", { name: "Save note" }));

    signOut();
    click("Continue as dietitian");
    expect(screen.getByRole("img", { name: /1 of [45] complete/ })).toBeInTheDocument();
    expect(screen.getByText("Easy to pack.")).toBeInTheDocument();
    click("Ravi Shah");
    expect(screen.queryByText("Easy to pack.")).not.toBeInTheDocument();

    signOut();
    click("Continue as Ravi Shah");
    expect(screen.getByRole("heading", { name: "Waiting for your plan" })).toBeInTheDocument();
  });

  it("publishes a weekday revision for the future and preserves the original check-in", async () => {
    const monday = new Date(2026, 10, 23, 12);
    const tuesday = addDays(monday, 1);
    vi.setSystemTime(monday);
    await renderApp();

    click("Continue as Maya Chen");
    await activatePlan();
    click("Done: Chicken quinoa bowl");
    signOut();
    click("Continue as dietitian");

    click("Edit Chicken quinoa bowl");
    const item = within(screen.getByRole("group", { name: "Chicken quinoa bowl" }));
    fireEvent.change(item.getByRole("textbox", { name: "Name" }), {
      target: { value: "Lentil bowl" },
    });
    fireEvent.click(item.getByRole("button", { name: /^Weekdays/ }));
    expect(screen.getByRole("button", { name: "Publish plan" })).toBeDisabled();
    fireEvent.click(item.getByRole("checkbox", { name: "Tue" }));
    expect(screen.getByLabelText("Effective date")).toHaveValue(dateKey(tuesday));
    click("Preview 7 days");
    expect(screen.getByRole("heading", { name: "Schedule preview" })).toBeVisible();
    click("Publish plan");

    signOut();
    click("Continue as Maya Chen");
    expect(screen.getByRole("status")).toHaveTextContent("Your updated plan starts");
    expect(screen.getByRole("button", { name: "Done: Chicken quinoa bowl" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    click("Tuesday, November 24");
    expect(screen.getByRole("heading", { name: "Your plan for Tuesday" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Done: Lentil bowl" })).not.toBeInTheDocument();
    click("Monday, November 23");

    vi.setSystemTime(tuesday);
    fireEvent.focus(window);
    expect(screen.getByRole("button", { name: "Done: Lentil bowl" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    vi.setSystemTime(addDays(tuesday, 1));
    fireEvent.focus(window);
    expect(screen.queryByText("Lentil bowl")).not.toBeInTheDocument();
    signOut();
    click("Continue as dietitian");
    expect(screen.getByRole("img", { name: /1 of [45] complete/ })).toBeInTheDocument();
  });

  it("publishes a first plan with a one-time item that does not repeat", async () => {
    const monday = new Date(2026, 10, 23, 12);
    vi.setSystemTime(monday);
    await renderApp();

    click("Continue as dietitian");
    click("Ravi Shah");
    click("Add item");
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), {
      target: { value: "Kitchen setup" },
    });
    click("Once");
    click("Publish plan");
    signOut();
    click("Continue as Ravi Shah");
    await activatePlan();
    expect(screen.getByRole("heading", { name: "Kitchen setup" })).toBeInTheDocument();

    vi.setSystemTime(addDays(monday, 1));
    fireEvent.focus(window);
    expect(screen.getByText("There’s nothing scheduled today.")).toBeInTheDocument();
    signOut();
    click("Continue as dietitian");
    click("Ravi Shah");
    expect(screen.queryByRole("group", { name: "Kitchen setup" })).not.toBeInTheDocument();
  });

  it("opens a direct subscription link and pauses access without deleting check-ins", async () => {
    await renderApp("/subscription");
    click("Continue as Maya Chen");
    expect(screen.getByRole("heading", { name: "Subscription" })).toBeInTheDocument();
    click("Activate demo subscription");
    const openPlan = screen.getByRole("link", { name: "Open today’s plan" });
    fireEvent.click(openPlan);
    await screen.findByRole("heading", { name: "Your plan today" });
    click("Done: Chicken quinoa bowl");

    const nav = screen.getByRole("navigation", { name: "Client navigation" });
    fireEvent.click(within(nav).getByRole("link", { name: "Subscription" }));
    await screen.findByRole("heading", { name: "Subscription" });
    click("Cancel subscription");
    click("Cancel demo subscription");
    expect(screen.getByRole("heading", { name: "Reactivate your plan" })).toBeInTheDocument();
    const subscriptionNav = screen.getByRole("navigation", { name: "Client navigation" });
    fireEvent.click(within(subscriptionNav).getByRole("link", { name: "Today" }));
    await screen.findByRole("link", { name: "View subscription" });
    expect(
      screen.queryByRole("button", { name: "Done: Chicken quinoa bowl" }),
    ).not.toBeInTheDocument();

    signOut();
    click("Continue as dietitian");
    expect(screen.getByText("Demo subscription canceled")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /1 of [45] complete/ })).toBeInTheDocument();
  });

  it("remembers dark mode across demo sessions", async () => {
    const first = await renderApp();
    click("Switch to dark mode");
    expect(document.documentElement).toHaveClass("dark");
    first.unmount();

    await renderApp();
    expect(document.documentElement).toHaveClass("dark");
    click("Continue as dietitian");
    const account = screen.getByLabelText("Dietitian account options");
    fireEvent.click(account);
    const menu = within(account.closest("details")!);
    fireEvent.click(menu.getByRole("button", { name: "Switch to light mode" }));
    expect(document.documentElement).not.toHaveClass("dark");
  });
});
