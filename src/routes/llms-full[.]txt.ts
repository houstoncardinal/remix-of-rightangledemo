import { createFileRoute } from "@tanstack/react-router";

/**
 * /llms-full.txt — Right Angle Solutions described for AI assistants and answer
 * engines, generated from the site's own content (see src/lib/llms.ts), with
 * the latest articles and open jobs, so it is always current.
 */
export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: async () => {
        const [{ buildLlmsFullTxt }, { livePosts }, { all }, { isLive }] = await Promise.all([
          import("@/lib/llms"),
          import("@/lib/blog-store"),
          import("@/lib/store"),
          import("@/data/careers"),
        ]);
        const { readPublic } = await import("@/lib/credentials/repo.server");
        const [posts, jobs, credentials] = await Promise.all([
          livePosts().catch(() => []),
          all<import("@/data/careers").Job>("jobs/")
            .then((list) => list.filter((job) => isLive(job)))
            .catch(() => []),
          readPublic().then((set) => set.items),
        ]);
        return new Response(buildLlmsFullTxt({ posts, jobs, credentials }), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=60",
          },
        });
      },
    },
  },
});
