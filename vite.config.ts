// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Netlify's Node-only emulation cannot run during Lovable config extraction.
const onNetlify = process.env["NETLIFY"] === "true" &&
  !process.env["LOVABLE_SANDBOX"] &&
  !process.env["DEV_SERVER__PROJECT_PATH"] &&
  !process.env["LOVABLE_NITRO_PRESET"];
const deploymentPlugins = onNetlify
  ? [(await import("@netlify/vite-plugin-tanstack-start")).default()]
  : [];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Target Netlify for production builds (overrides the default cloudflare-module preset).
  // In Lovable builds, LOVABLE_NITRO_PRESET takes precedence; on Netlify this pins netlify.
  nitro: { preset: "netlify" },
  plugins: deploymentPlugins,
  // The build day, used as <lastmod> for static pages in /sitemap.xml.
  vite: { define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) } },
});
