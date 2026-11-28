import { createFileRoute } from "@tanstack/react-router";
import { TrackerApp } from "@/components/tracker-app";

export const Route = createFileRoute("/subscription")({
  head: () => ({ meta: [{ title: "Subscription | Nourish & Move" }] }),
  component: SubscriptionRoute,
});

function SubscriptionRoute() {
  return <TrackerApp view="subscription" />;
}
