import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/components/site/ContactPage";
import { pageHead } from "@/lib/seo";

const image =
  "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title: "Contact Right Angle Solutions | 24/7 Facility Service",
      description:
        "Contact RAS for facility services, partnership enquiries, regional support, or 24-hour emergency response. Call (855) 218-0440 or request service online.",
      image,
    }),
  component: ContactPage,
});
