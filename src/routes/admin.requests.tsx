import { createFileRoute } from "@tanstack/react-router";

import { RequestsScreen } from "@/components/admin/RequestsScreen";

export const Route = createFileRoute("/admin/requests")({
  component: RequestsScreen,
});
