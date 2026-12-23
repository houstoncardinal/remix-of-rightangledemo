import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CareersScreen } from "@/components/admin/CareersScreen";

export const Route = createFileRoute("/admin/careers")({
  // ?new=1 opens the job editor (e.g. from the command palette).
  validateSearch: z.object({ new: z.number().optional().catch(undefined) }),
  loader: ({ context }) => preload(context.queryClient, [adminQueries.analytics(30)]),
  component: function AdminCareersScreen() {
    useSeed(Route.useLoaderData());
    return <CareersScreen />;
  },
});
