import { createFileRoute } from "@tanstack/react-router";

import { ServiceRequestsScreen } from "@/components/admin/ServiceRequestsScreen";

export const Route = createFileRoute("/admin/service-requests")({
  component: ServiceRequestsScreen,
});
