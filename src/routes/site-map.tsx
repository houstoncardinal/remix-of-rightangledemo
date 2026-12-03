import { createFileRoute } from "@tanstack/react-router";

import { SiteMapPage } from "@/components/site/SiteMapPage";
import { webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Site Map | Right Angle Solutions";
const description =
  "Every page on the Right Angle Solutions, Inc.® website—divisions, markets, company information, and contact details.";

export const Route = createFileRoute("/site-map")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/site-map",
      schema: [
        ...webPage({
          path: "/site-map",
          name: title,
          description,
          type: "WebPage",
          trail: [{ name: "Site Map", path: "/site-map" }],
        }),
      ],
    }),
  component: SiteMapPage,
});
