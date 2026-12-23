import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";

import { WebsiteScreen } from "@/components/admin/WebsiteScreen";

export const Route = createFileRoute("/admin/website")({
  loader: ({ context }) =>
    preload(context.queryClient, [
      adminQueries.locations,
      adminQueries.blog,
      adminQueries.analytics(30),
    ]),
  component: function AdminWebsiteScreen() {
    useSeed(Route.useLoaderData());
    return <WebsiteScreen />;
  },
});
