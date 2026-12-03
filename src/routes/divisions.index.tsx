import { createFileRoute } from "@tanstack/react-router";

import { DivisionsPage } from "@/components/site/DivisionsPage";
import { pageHead } from "@/lib/seo";

const image =
  "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Division-Facility-Main-1.webp";

export const Route = createFileRoute("/divisions/")({
  head: () =>
    pageHead({
      title: "Our Divisions | Right Angle Solutions",
      description:
        "Explore six specialized RAS divisions: facility maintenance, water infrastructure, environmental services, safety and rescue, fabrication, and amusement venues.",
      image,
    }),
  component: DivisionsPage,
});
