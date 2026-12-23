import { createFileRoute } from "@tanstack/react-router";

/**
 * Screenshots of areas marked in the client website review, e.g.
 * /media/review/mabc123.jpg. Each has a unique id; kept out of search engines.
 */
export const Route = createFileRoute("/media/review/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.file.replace(/\.(jpe?g|png|webp)$/i, "");
        if (!/^[a-z0-9]{6,40}$/.test(id)) return new Response("Not found", { status: 404 });
        const { kv } = await import("@/lib/store");
        const file = await (await kv()).getFile(`review/shots/${id}`);
        if (!file) return new Response("Not found", { status: 404 });
        return new Response(file.data, {
          headers: {
            "content-type": file.meta["type"] ?? "image/jpeg",
            "cache-control": "private, max-age=86400, immutable",
            "x-content-type-options": "nosniff",
            "x-robots-tag": "noindex",
            "content-security-policy": "default-src 'none'; sandbox",
          },
        });
      },
    },
  },
});
