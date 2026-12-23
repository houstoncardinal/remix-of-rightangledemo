import { createFileRoute } from "@tanstack/react-router";

/**
 * Support ticket attachments, e.g. /media/support/mabc123.png. Each has a
 * unique id; kept out of search engines and served as a download unless it's
 * an image.
 */
export const Route = createFileRoute("/media/support/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.file.replace(/\.[a-z0-9]{2,5}$/i, "");
        if (!/^[a-z0-9]{6,40}$/.test(id)) return new Response("Not found", { status: 404 });
        const { kv } = await import("@/lib/store");
        const file = await (await kv()).getFile(`support/files/${id}`);
        if (!file) return new Response("Not found", { status: 404 });
        const type = file.meta["type"] ?? "application/octet-stream";
        const name = (file.meta["name"] ?? "attachment").replace(/[^\w.\- ]+/g, "_");
        return new Response(file.data, {
          headers: {
            "content-type": type,
            "content-disposition": `${type.startsWith("image/") ? "inline" : "attachment"}; filename="${name}"`,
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
