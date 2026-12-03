import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";
import { webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Privacy Policy | Right Angle Solutions";
const description =
  "How Right Angle Solutions, Inc.® collects, uses, discloses, and safeguards your information when you visit our website.";

export const Route = createFileRoute("/privacy-policy")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/privacy-policy",
      schema: [
        ...webPage({
          path: "/privacy-policy",
          name: title,
          description,
          type: "WebPage",
          trail: [{ name: "Privacy Policy", path: "/privacy-policy" }],
        }),
      ],
    }),
  component: () => <LegalPage type="privacy" />,
});
