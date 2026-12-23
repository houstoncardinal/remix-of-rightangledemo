import { Outlet, createFileRoute } from "@tanstack/react-router";

import { adminQueries, preload, useSeed } from "@/components/admin/preload";

import { AdminShell } from "@/components/admin/AdminShell";

/**
 * /admin — the RAS Client Portal. Not linked from the site, excluded from
 * search engines (noindex + robots.txt). No sign-in yet, by request: add
 * authentication before real customer data is collected in production.
 */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Client Portal | Right Angle Solutions" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  loader: ({ context }) =>
    preload(context.queryClient, [
      adminQueries.data,
      adminQueries.analytics(1),
      adminQueries.careers,
      adminQueries.credentials,
      adminQueries.review,
    ]),
  // Shell data is refreshed by its own queries; don't re-run on every screen change.
  shouldReload: false,
  component: function AdminLayout() {
    useSeed(Route.useLoaderData());
    return (
      <AdminShell>
        <Outlet />
      </AdminShell>
    );
  },
});
