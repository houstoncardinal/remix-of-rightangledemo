import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/components/site/AboutPage";
import { pageHead } from "@/lib/seo";

const image =
  "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/Ware-Construciton-2-scaled-1-1920x1440.webp";

export const Route = createFileRoute("/about-us")({
  head: () =>
    pageHead({
      title: "Who We Are | Right Angle Solutions",
      description:
        "Learn about RAS’s mission, values, leadership, nearly two decades of experience, and commitment to lasting partnerships and community involvement.",
      image,
    }),
  component: AboutPage,
});
