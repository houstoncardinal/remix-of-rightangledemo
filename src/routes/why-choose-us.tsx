import { createFileRoute } from "@tanstack/react-router";

import { WhyChoosePage } from "@/components/site/WhyChoosePage";
import { pageHead } from "@/lib/seo";

const image =
  "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg";

export const Route = createFileRoute("/why-choose-us")({
  head: () =>
    pageHead({
      title: "Why Choose RAS | Nationwide Facility Solutions",
      description:
        "Explore RAS’s coast-to-coast coverage, safety credentials, industries served, partner testimonials, and commitment to consistent professional service.",
      image,
    }),
  component: WhyChoosePage,
});
