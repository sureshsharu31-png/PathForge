import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { handleAI } from "./worker/ai.js";

/**
 * Dev-only equivalent of the Cloudflare Worker route so `/api/ai/*` works
 * under `npm run dev` without extra tooling.
 */
function aiDevServer(env: Record<string, string>): Plugin {
  return {
    name: "pathforge-ai-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith("/api/ai")) return next();

        (async () => {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const body = chunks.length ? Buffer.concat(chunks) : undefined;

          const request = new Request(new URL(req.url!, "http://localhost"), {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body,
          });

          try {
            const response = await handleAI(request, env);
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(await response.text());
          } catch (err) {
            res.statusCode = 500;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ ok: false, reason: "dev-server-error", detail: String(err) }));
          }
        })();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const extraHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS || "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);

  return {
    plugins: [react(), aiDevServer(env)],
    server: {
      host: true,
      allowedHosts: extraHosts.length ? extraHosts : undefined,
    },
  };
});
