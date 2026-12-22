import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CareersScreen } from "@/components/admin/CareersScreen";

export const Route = createFileRoute("/admin/careers")({
  // ?new=1 opens the job editor (e.g. from the command palette).
  validateSearch: z.object({ new: z.number().optional().catch(undefined) }),
  component: CareersScreen,
});
