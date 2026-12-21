import { createFileRoute } from "@tanstack/react-router";

import { WebsiteScreen } from "@/components/admin/WebsiteScreen";

export const Route = createFileRoute("/admin/website")({
  component: WebsiteScreen,
});
