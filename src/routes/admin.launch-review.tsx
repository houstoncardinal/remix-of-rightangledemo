import { createFileRoute } from "@tanstack/react-router";

import { LaunchReviewScreen } from "@/components/admin/LaunchReviewScreen";

/** /admin/launch-review — what clients approve and comment on in /site-review. */
export const Route = createFileRoute("/admin/launch-review")({
  component: LaunchReviewScreen,
});
