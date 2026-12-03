import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/components/site/AboutPage";
import { webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "About Right Angle Solutions | Mission, Values & Leadership";
const description =
  "Right Angle Solutions Inc.® delivers reliable, best-in-class professional services. Meet our leadership, values, and long-term partnership commitment.";

export const Route = createFileRoute("/about-us")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/about-us",
      image: "/images/ras/about-environment.jpg",
      schema: [
        ...webPage({
          path: "/about-us",
          name: title,
          description,
          type: "AboutPage",
          image: "/images/ras/about-environment.jpg",
          trail: [{ name: "About Us", path: "/about-us" }],
        }),
      ],
    }),
  component: AboutPage,
});
