import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Vite config tuned for Cloudflare Pages.
 * Use: vite build --config vite.config.cloudflare.js
 * Or rename / merge into vite.config.js once you switch fully.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());

  return {
    plugins: [react(), tailwindcss()],
    build: {
      outDir: "dist",
      sourcemap: mode === "development",
    },
    server: {
      // Local dev: proxy Discord auth to Cloudflare Pages Functions
      // (wrangler pages dev) or keep pointing at Firebase emulators if preferred.
      proxy: {
        "/api/auth/discord": {
          target: env.VITE_API_PROXY || "http://127.0.0.1:8788",
          changeOrigin: true,
          // When using `wrangler pages dev`, the function is at the same origin;
          // this proxy is only needed if Vite and the Worker run on different ports.
        },
      },
    },
  };
});
