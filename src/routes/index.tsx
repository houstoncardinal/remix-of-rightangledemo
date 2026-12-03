import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/components/site/HomePage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Right Angle Solutions | Facility, Construction & Technical Services",
      description:
        "Right Angle Solutions delivers integrated facility maintenance, construction, environmental, safety, water infrastructure, and specialty services nationwide.",
    }),
  component: HomePage,
});
