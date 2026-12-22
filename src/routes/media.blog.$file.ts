import { createFileRoute } from "@tanstack/react-router";

/**
 * Images uploaded in /admin › Blog, e.g. /media/blog/mabc123.jpg. Each upload
 * has a unique id, so responses are cached for a year.
 */
export const Route = createFileRoute("/media/blog/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.file.replace(/\.(jpe?g|png|webp)$/i, "");
        if (!/^[a-z0-9]{6,40}$/.test(id)) return new Response("Not found", { status: 404 });
        const { kv } = await import("@/lib/store");
        const file = await (await kv()).getFile(`blog/media/${id}`);
        if (!file) return new Response("Not found", { status: 404 });
        return new Response(file.data, {
          headers: {
            "content-type": file.meta["type"] ?? "image/jpeg",
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
            "content-security-policy": "default-src 'none'; sandbox",
          },
        });
      },
    },
  },
});
