import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";
import { webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Terms & Conditions | Right Angle Solutions";
const description =
  "These Terms and Conditions govern your use of the Right Angle Solutions, Inc.® website and any related services provided by Right Angle Solutions.";

export const Route = createFileRoute("/terms-conditions")({
  head: () =>
    pageHead({
      title,
      description,
      path: "/terms-conditions",
      schema: [
        ...webPage({
          path: "/terms-conditions",
          name: title,
          description,
          type: "WebPage",
          trail: [{ name: "Terms & Conditions", path: "/terms-conditions" }],
        }),
      ],
    }),
  component: () => <LegalPage type="terms" />,
});
