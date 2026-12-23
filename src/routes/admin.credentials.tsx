import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CredentialsScreen } from "@/components/admin/CredentialsScreen";

export const Route = createFileRoute("/admin/credentials")({
  // ?new=1 opens a blank credential form (e.g. from the Create menu).
  validateSearch: z.object({ new: z.number().optional().catch(undefined) }),
  component: function AdminCredentials() {
    const search = Route.useSearch();
    return <CredentialsScreen startNew={search.new === 1} />;
  },
});
