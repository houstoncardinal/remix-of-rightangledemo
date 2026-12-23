import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";

import { ServiceRequestsScreen } from "@/components/admin/ServiceRequestsScreen";

export const Route = createFileRoute("/admin/service-requests")({
  loader: ({ context }) => preload(context.queryClient, [adminQueries.analytics(30)]),
  component: function AdminServiceRequestsScreen() {
    useSeed(Route.useLoaderData());
    return <ServiceRequestsScreen />;
  },
});
