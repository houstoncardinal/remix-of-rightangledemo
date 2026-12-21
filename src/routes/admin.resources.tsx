import { createFileRoute } from "@tanstack/react-router";

import { ResourcesScreen } from "@/components/admin/ResourcesScreen";

export const Route = createFileRoute("/admin/resources")({
  component: ResourcesScreen,
});
