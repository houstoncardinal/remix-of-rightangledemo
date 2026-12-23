import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/components/site/ContactPage";
import { contactFaqs } from "@/data/faqs";
import { faqPage, webPage, regionalOffices } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Contact RAS | 24/7 Emergency Service (855) 218-0440";
const description =
  "Contact Right Angle Solutions—Anaheim, CA corporate office, field offices in ID, GA, FL and TX, and 24-hour emergency service at (855) 218-0440.";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/contact",
      image: "/images/field/ras-fleet.jpg",
      schema: [
        ...webPage({
          path: "/contact",
          name: title,
          description,
          type: "ContactPage",
          image: "/images/field/ras-fleet.jpg",
          trail: [{ name: "Contact", path: "/contact" }],
        }),
        ...regionalOffices(),
        faqPage("/contact", contactFaqs),
      ],
    }),
  component: ContactPage,
});
