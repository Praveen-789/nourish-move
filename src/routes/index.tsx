import { createFileRoute } from "@tanstack/react-router";
import { TrackerApp } from "@/components/tracker-app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nourish & Move | Daily care plan" },
      {
        name: "description",
        content: "A shared daily nutrition and movement plan for clients and dietitians.",
      },
      { property: "og:title", content: "Nourish & Move | Daily care plan" },
      {
        property: "og:description",
        content: "Track meals, movement, and daily progress together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackerApp,
});
