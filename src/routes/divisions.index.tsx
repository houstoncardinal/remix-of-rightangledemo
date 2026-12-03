import { createFileRoute } from "@tanstack/react-router";

import { DivisionsPage } from "@/components/site/DivisionsPage";
import { webPage, itemList } from "@/lib/schema";
import { pageHead } from "@/lib/seo";
import { divisions } from "@/data/site";

const title = "Six Specialized Divisions | Right Angle Solutions";
const description =
  "Explore six specialized divisions—facility maintenance, water infrastructure, environmental, safety & rescue, fabrication, and amusement venue services.";

export const Route = createFileRoute("/divisions/")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/divisions",
      image: "/images/ras/safety-environmental-team.jpg",
      schema: [
        ...webPage({
          path: "/divisions",
          name: title,
          description,
          type: "CollectionPage",
          image: "/images/ras/safety-environmental-team.jpg",
          trail: [{ name: "Divisions", path: "/divisions" }],
        }),
        itemList(
          "/divisions",
          "Divisions",
          divisions.map((d) => ({ name: d.title, path: d.path, description: d.overview })),
        ),
      ],
    }),
  component: DivisionsPage,
});
