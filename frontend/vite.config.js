import { execSync } from "node:child_process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Rails often runs in WSL while Vite runs on Windows — localhost:3000 is unreachable. */
function railsProxyTarget() {
  if (process.env.VITE_API_PROXY) return process.env.VITE_API_PROXY;
  /* Vercel/CI has no WSL — skip the hostname probe. */
  if (process.env.VERCEL || process.env.CI) return "http://127.0.0.1:3000";
  try {
    const ip = execSync("wsl hostname -I", { encoding: "utf8" })
      .trim()
      .split(/\s+/)
      .find(Boolean);
    if (ip) return `http://${ip}:3000`;
  } catch {
    /* ignore — fall back to localhost */
  }
  return "http://127.0.0.1:3000";
}

const onVercel = Boolean(process.env.VERCEL);

export default defineConfig({
  plugins: [react()],
  build: {
    /* Local/Rails: emit into backend/public. Vercel: dist for STATIC_BUILD. */
    outDir: onVercel ? "dist" : "../backend/public",
    emptyOutDir: true
  },
  server: {
    port: 5173,
    host: "127.0.0.1",
    watch: {
      usePolling: true,
      interval: 300
    },
    proxy: {
      "/api": {
        target: railsProxyTarget(),
        changeOrigin: true
      }
    }
  }
});
