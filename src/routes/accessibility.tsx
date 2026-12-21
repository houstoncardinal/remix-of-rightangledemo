import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";
import { webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Accessibility | Right Angle Solutions";
const description =
  "Our commitment to an accessible website for everyone, the accessibility options built into every page, and how to reach us for help.";

export const Route = createFileRoute("/accessibility")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/accessibility",
      schema: [
        ...webPage({
          path: "/accessibility",
          name: title,
          description,
          type: "WebPage",
          trail: [{ name: "Accessibility", path: "/accessibility" }],
        }),
      ],
    }),
  component: () => <LegalPage type="accessibility" />,
});
