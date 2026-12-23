import { createFileRoute } from "@tanstack/react-router";

import { WhyChoosePage } from "@/components/site/WhyChoosePage";
import { why } from "@/data/content";
import { whyFaqs } from "@/data/faqs";
import { faqPage, webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Why Choose RAS | Licensed, Bonded & Insured MBE Contractor";
const description =
  "One accountable partner for high-consequence work: self-performing crews, 24/7/365 response, NMSDC-certified MBE, active SAM, and nationwide & OCONUS reach.";

export const Route = createFileRoute("/why-choose-us")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/why-choose-us",
      image: why.images.hero,
      schema: [
        ...webPage({
          path: "/why-choose-us",
          name: title,
          description,
          type: "WebPage",
          image: why.images.hero,
          trail: [{ name: "Why Choose Us", path: "/why-choose-us" }],
        }),
        faqPage("/why-choose-us", whyFaqs),
      ],
    }),
  component: WhyChoosePage,
});
