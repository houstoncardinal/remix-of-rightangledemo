import { createFileRoute } from "@tanstack/react-router";

import { MarketPage } from "@/components/site/MarketPage";
import { marketFaqs } from "@/data/faqs";
import { getMarket } from "@/data/markets";
import { divisions } from "@/data/site";
import { faqPage, marketService, webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const market = getMarket("commercial-industrial");
const divisionTitles = divisions
  .filter((d) => market.divisions.includes(d.path))
  .map((d) => d.title);
const description = market.metaDescription;

export const Route = createFileRoute("/markets/commercial-industrial")({
  head: () =>
    pageHead({
      title: market.metaTitle,
      description,
      path: market.path,
      image: market.image,
      imageAlt: market.imageAlt,
      schema: [
        ...webPage({
          path: market.path,
          name: market.metaTitle,
          description,
          image: market.image,
          about: `${market.path}#service`,
          trail: [
            { name: "Markets", path: "/markets" },
            { name: market.title, path: market.path },
          ],
        }),
        marketService(market, divisionTitles),
        faqPage(market.path, marketFaqs(market, divisionTitles)),
      ],
    }),
  component: () => <MarketPage market={market} />,
});
