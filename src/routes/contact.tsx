import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/components/site/ContactPage";
import { webPage, regionalOffices } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Contact RAS | 24/7 Emergency Service (855) 218-0440";
const description =
  "Contact Right Angle Solutions—Anaheim, CA headquarters, regional offices nationwide, and 24-hour emergency service at (855) 218-0440.";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/contact",
      image: "/images/ras/contact-hero.jpg",
      schema: [
        ...webPage({
          path: "/contact",
          name: title,
          description,
          type: "ContactPage",
          image: "/images/ras/contact-hero.jpg",
          trail: [{ name: "Contact", path: "/contact" }],
        }),
        ...regionalOffices(),
      ],
    }),
  component: ContactPage,
});
