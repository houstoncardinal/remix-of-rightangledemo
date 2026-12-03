import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

const image =
  "https://www.rightanglesolutionsinc.com/wp-content/uploads/2024/09/iStock-1174965989-1920x1281.jpg";

export const Route = createFileRoute("/terms-conditions")({
  head: () =>
    pageHead({
      title: "Terms & Conditions | Right Angle Solutions",
      description:
        "Read the terms and conditions governing use of the Right Angle Solutions website and related online content.",
      image,
    }),
  component: TermsConditionsRoute,
});

function TermsConditionsRoute() {
  return <LegalPage type="terms" />;
}
