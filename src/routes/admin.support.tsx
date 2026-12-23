import { createFileRoute } from "@tanstack/react-router";

import { SupportScreen } from "@/components/admin/SupportScreen";

/**
 * ?page=/contact&subject=… pre-fills a new ticket (used by "Request a change"
 * links); ?new=1 opens a blank one (Create menu, command palette).
 */
type SupportSearch = { page?: string; subject?: string; new?: number };

export const Route = createFileRoute("/admin/support")({
  validateSearch: (search: Record<string, unknown>): SupportSearch => {
    const page = search["page"];
    const subject = search["subject"];
    const fresh = Number(search["new"]) === 1;
    return {
      ...(fresh ? { new: 1 } : {}),
      ...(typeof page === "string" ? { page: page.slice(0, 300) } : {}),
      ...(typeof subject === "string" ? { subject: subject.slice(0, 160) } : {}),
    };
  },
  component: SupportRoute,
});

function SupportRoute() {
  const { page, subject, new: fresh } = Route.useSearch();
  return (
    <SupportScreen
      key={`${page ?? ""}|${subject ?? ""}|${fresh ?? ""}`}
      page={page}
      subject={subject}
      startNew={fresh === 1}
    />
  );
}
