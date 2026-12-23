import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { LocationsScreen } from "@/components/admin/LocationsScreen";

export const Route = createFileRoute("/admin/locations")({
  // ?new=office or ?new=area opens a blank form (e.g. from the Create menu).
  validateSearch: z.object({ new: z.enum(["office", "area"]).optional().catch(undefined) }),
  loader: ({ context }) => preload(context.queryClient, [adminQueries.locations]),
  component: function AdminLocations() {
    useSeed(Route.useLoaderData());
    const search = Route.useSearch();
    return <LocationsScreen startNew={search.new} />;
  },
});
