import { createFileRoute } from "@tanstack/react-router";

import { CredentialsScreen } from "@/components/admin/CredentialsScreen";

export const Route = createFileRoute("/admin/credentials")({
  component: CredentialsScreen,
});
