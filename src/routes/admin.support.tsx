import { createFileRoute } from "@tanstack/react-router";

import { SupportScreen } from "@/components/admin/SupportScreen";

/** ?page=/contact&subject=… pre-fills a new ticket (used by "Request a change" links). */
type SupportSearch = { page?: string; subject?: string };

export const Route = createFileRoute("/admin/support")({
  validateSearch: (search: Record<string, unknown>): SupportSearch => {
    const page = search["page"];
    const subject = search["subject"];
    return {
      ...(typeof page === "string" ? { page: page.slice(0, 300) } : {}),
      ...(typeof subject === "string" ? { subject: subject.slice(0, 160) } : {}),
    };
  },
  component: SupportRoute,
});

function SupportRoute() {
  const { page, subject } = Route.useSearch();
  return <SupportScreen key={`${page ?? ""}|${subject ?? ""}`} page={page} subject={subject} />;
}
