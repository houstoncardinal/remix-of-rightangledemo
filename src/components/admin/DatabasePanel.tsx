import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Database, TriangleAlert } from "lucide-react";

import { copyBlobsToDatabase, getDatabaseStatus } from "@/lib/admin-api";
import { Button, Panel, Pill } from "./kit";

/** Supabase connection status and the one-time copy of existing records. */
export function DatabasePanel() {
  const queryClient = useQueryClient();
  const status = useQuery({
    queryKey: ["database-status"],
    queryFn: () => getDatabaseStatus(),
    staleTime: 30_000,
  });
  const copy = useMutation({
    mutationFn: () => copyBlobsToDatabase(),
    onSuccess: () => void queryClient.invalidateQueries(),
  });

  const data = status.data;
  const database = data?.database;
  const connected = data?.mode === "supabase";

  return (
    <Panel
      title="Database"
      subtitle="Where form submissions, job applications, blog posts, analytics and website review edits are stored."
      action={
        connected && (data?.blobsRecords ?? 0) > 0 ? (
          <Button
            variant="secondary"
            disabled={copy.isPending}
            onClick={() => {
              if (
                window.confirm(
                  `Copy ${data?.blobsRecords} records and files from the previous storage into Supabase? Records with the same ID in Supabase are replaced.`,
                )
              )
                copy.mutate();
            }}
          >
            {copy.isPending ? "Copying…" : "Copy earlier data into Supabase"}
          </Button>
        ) : undefined
      }
    >
      {status.isLoading || !data || !database ? (
        <p className="text-sm text-slate-500">Checking the connection…</p>
      ) : (
        <div className="space-y-3 text-sm text-slate-600">
          <p className="flex flex-wrap items-center gap-2">
            <Database className="size-4 text-slate-400" />
            <Pill
              tone={connected ? "green" : database.state === "not-configured" ? "slate" : "amber"}
              dot
            >
              {connected
                ? "Supabase connected"
                : data.mode === "netlify-blobs"
                  ? "Netlify storage"
                  : "Temporary storage"}
            </Pill>
            {connected
              ? "Row Level Security is on for every table: only this website's server can read or write data."
              : database.state === "not-configured"
                ? "Supabase isn't set up, so records are kept in Netlify storage."
                : "Supabase is partly set up. Until it's finished, records are kept in Netlify storage."}
          </p>

          {database.state === "needs-secret-key" ? (
            <Step>
              Add the <strong>secret key</strong> as <code>SUPABASE_SERVICE_ROLE_KEY</code>:
              Supabase › Project Settings › API Keys › Secret keys. Add it in your .env for local
              development and in Netlify › Site configuration › Environment variables for the live
              site. Never put it in the code or share it.
            </Step>
          ) : null}
          {database.state === "needs-schema" ? (
            <Step>
              Create the tables: open Supabase › SQL Editor, paste{" "}
              <code>docs/supabase/schema.sql</code> from the project and run it (or ask Lovable to
              apply that file). Missing: {database.missing.join(", ")}.
            </Step>
          ) : null}
          {database.state === "error" ? (
            <Step>Couldn't reach Supabase: {database.message}</Step>
          ) : null}

          {copy.data ? (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
              <CheckCircle2 className="size-4" />
              Copied {copy.data.records} records and {copy.data.files} files.
              {copy.data.failed.length ? ` ${copy.data.failed.length} couldn't be copied.` : ""}
            </p>
          ) : null}
          {copy.error ? <p className="text-safety-red">{(copy.error as Error).message}</p> : null}
        </div>
      )}
    </Panel>
  );
}

function Step({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      <span className="[&_code]:rounded [&_code]:bg-amber-100 [&_code]:px-1 [&_code]:text-xs">
        {children}
      </span>
    </p>
  );
}
