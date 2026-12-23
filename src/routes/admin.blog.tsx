import { preload, adminQueries, useSeed } from "@/components/admin/preload";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { BlogScreen } from "@/components/admin/BlogScreen";

export const Route = createFileRoute("/admin/blog")({
  // ?new=1 opens the editor (e.g. from the command palette).
  validateSearch: z.object({ new: z.number().optional().catch(undefined) }),
  loader: ({ context }) =>
    preload(context.queryClient, [adminQueries.blog, adminQueries.analytics(30)]),
  component: function AdminBlog() {
    useSeed(Route.useLoaderData());
    const search = Route.useSearch();
    return <BlogScreen startNew={search.new === 1} />;
  },
});
