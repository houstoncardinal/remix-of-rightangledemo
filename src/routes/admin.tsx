import { Outlet, createFileRoute } from "@tanstack/react-router";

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
  component: () => (
    <AdminShell>
      <Outlet />
    </AdminShell>
  ),
});
