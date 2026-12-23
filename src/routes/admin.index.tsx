import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";

import { DashboardScreen } from "@/components/admin/DashboardScreen";

export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => preload(context.queryClient, [adminQueries.analytics(30)]),
  component: function AdminDashboardScreen() {
    useSeed(Route.useLoaderData());
    return <DashboardScreen />;
  },
});
