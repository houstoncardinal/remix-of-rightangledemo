import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/components/site/HomePage";
import { webPage, itemList } from "@/lib/schema";
import { pageHead } from "@/lib/seo";
import { divisions } from "@/data/site";

const title = "Right Angle Solutions | Facility Maintenance & Construction";
const description =
  "Turnkey facility maintenance, construction, water infrastructure, environmental, safety & rescue, and fabrication services nationwide. 24/7: (855) 218-0440.";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/",
      image: "/images/hero-site-lead.jpg",
      schema: [
        ...webPage({
          path: "/",
          name: title,
          description,
          type: "WebPage",
          image: "/images/hero-site-lead.jpg",
        }),
        itemList(
          "/",
          "Right Angle Solutions divisions",
          divisions.map((d) => ({ name: d.title, path: d.path, description: d.overview })),
        ),
      ],
    }),
  component: HomePage,
});
