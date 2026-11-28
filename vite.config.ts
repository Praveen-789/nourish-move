import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tanstackStart({
      // Client-side rendering. The build prerenders one HTML shell (root route only, no page
      // content) to dist/client/index.html; every route renders in the browser from there.
      // Hosting serves index.html for any path that is not a static file (see vercel.json).
      spa: {
        enabled: true,
        prerender: { outputPath: "/index", crawlLinks: false },
      },
      // Fail the build if client code imports server-only modules.
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
    }),
    viteReact(),
  ],
  resolve: {
    // Resolves the "@/..." alias from tsconfig.json paths (built into Vite 8).
    tsconfigPaths: true,
    // One copy of React and Query at runtime; duplicates break hooks.
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  server: {
    port: 8080,
  },
});
