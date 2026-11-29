import { handleAI } from "./ai.js";

/**
 * Cloudflare Worker entrypoint.
 * /api/ai/*  -> AI proxy (Gemini / OpenAI)
 * everything else -> static assets (the built Vite SPA)
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/ai")) {
      return handleAI(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
