import { createFileRoute } from "@tanstack/react-router";

import { AnalyticsScreen } from "@/components/admin/AnalyticsScreen";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsScreen,
});
