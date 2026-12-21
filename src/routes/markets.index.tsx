import { createFileRoute } from "@tanstack/react-router";

import { MarketsPage } from "@/components/site/MarketsPage";
import { webPage, itemList } from "@/lib/schema";
import { pageHead } from "@/lib/seo";
import { markets } from "@/data/markets";

const title = "Commercial, Federal & Infrastructure Markets | RAS";
const description =
  "Right Angle Solutions serves commercial & industrial, government & defense, infrastructure, and sustainability markets nationwide—one accountable partner.";

export const Route = createFileRoute("/markets/")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/markets",
      image: "/images/field/ras-truck-sunrise.jpg",
      schema: [
        ...webPage({
          path: "/markets",
          name: title,
          description,
          type: "CollectionPage",
          image: "/images/field/ras-truck-sunrise.jpg",
          trail: [{ name: "Markets", path: "/markets" }],
        }),
        itemList(
          "/markets",
          "Markets we serve",
          markets.map((m) => ({ name: m.title, path: m.path, description: m.description })),
        ),
      ],
    }),
  component: MarketsPage,
});
