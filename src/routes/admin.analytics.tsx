import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";

import { AnalyticsScreen } from "@/components/admin/AnalyticsScreen";

export const Route = createFileRoute("/admin/analytics")({
  loader: ({ context }) => preload(context.queryClient, [adminQueries.analytics(30)]),
  component: function AdminAnalyticsScreen() {
    useSeed(Route.useLoaderData());
    return <AnalyticsScreen />;
  },
});
