/**
 * Worker/API checks without a real provider key:
 *   node audit/api-check.mjs
 * The provider HTTP call is stubbed, so this verifies the handler's own logic
 * (routing, origin guard, JSON extraction, error shape), not model quality.
 */
import { handleAI } from "../worker/ai.js";

const results = [];
const check = (name, ok, detail = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
const post = (body, headers = {}, path = "/mentor") =>
  new Request(`https://pathforge.test/api/ai${path}`, {
    method: "POST",
    headers: { host: "pathforge.test", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

/* health reports provider state honestly */
{
  const res = await handleAI(new Request("https://pathforge.test/api/ai/health", { headers: { host: "pathforge.test" } }), {});
  const data = await res.json();
  check("health reports no key as offline", res.status === 200 && data.ai === false && data.provider === null);
}

/* cross-site callers are blocked before any spend */
{
  const res = await handleAI(post({}, { origin: "https://evil.example" }), { GEMINI_API_KEY: "test-key" });
  const data = await res.json();
  check("cross-origin POST rejected", res.status === 403 && data.reason === "bad-origin");
}

/* no key -> a clean, non-throwing reason the client can fall back on */
{
  const res = await handleAI(post({}), {});
  const data = await res.json();
  check("no-key response is graceful", res.status === 200 && data.ok === false && data.reason === "no-ai-key");
}

/* same-origin + key: authenticated against a stubbed provider response */
const realFetch = globalThis.fetch;
let calls = 0;

function stubProvider(payload, status = 200) {
  globalThis.fetch = async () => {
    calls++;
    return new Response(typeof payload === "string" ? payload : JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json" },
    });
  };
}

{
  const roadmap = {
    summary: "A plan.",
    phases: [
      {
        title: "Foundations",
        startWeek: 1,
        endWeek: 6,
        focusSkills: ["python"],
        outcome: "Basics.",
        tasks: [{ title: "Learn Python", detail: "Do it", skillId: "python", type: "learn", week: 1, xp: 30 }],
      },
    ],
  };
  stubProvider({ candidates: [{ content: { parts: [{ text: "```json\n" + JSON.stringify(roadmap) + "\n```" }] } }] });
  const res = await handleAI(
    post(
      { profile: { timelineWeeks: 12, hoursPerWeek: 8 }, career: { title: "AI / ML Engineer" }, gaps: [] },
      { origin: "https://pathforge.test" },
      "/roadmap"
    ),
    { GEMINI_API_KEY: "test-key" }
  );
  const data = await res.json();
  check("same-origin roadmap request succeeds", res.status === 200 && data.ok === true, `status=${res.status}`);
  check("fenced JSON is extracted", data.roadmap?.phases?.[0]?.tasks?.length === 1);
  check("provider is reported", data.provider === "gemini");
  check("provider was actually called once", calls === 1, `calls=${calls}`);
}

/* a model that returns prose instead of JSON must produce a clean error, not a crash */
{
  calls = 0;
  stubProvider("Sorry, I cannot do that.");
  const res = await handleAI(post({ profile: {} }, { origin: "https://pathforge.test" }), { GEMINI_API_KEY: "test-key" });
  const data = await res.json();
  check("non-JSON model output fails gracefully", res.status === 200 && data.ok === false && data.reason === "ai-error");
}

/* provider 429 is surfaced as a clean error */
{
  stubProvider({ error: { message: "quota" } }, 429);
  const res = await handleAI(post({ profile: {} }, { origin: "https://pathforge.test" }), { GEMINI_API_KEY: "test-key" });
  const data = await res.json();
  check("provider errors do not leak details by default", data.ok === false && data.detail === undefined);
}

/* oversized and malformed bodies are rejected */
{
  stubProvider({ candidates: [] });
  const res = await handleAI(post("x".repeat(40_000), { origin: "https://pathforge.test" }), { GEMINI_API_KEY: "test-key" });
  const data = await res.json();
  check("oversized body rejected", res.status === 413 && data.reason === "payload-too-large");
  const bad = await handleAI(post("{not json", { origin: "https://pathforge.test" }), { GEMINI_API_KEY: "test-key" });
  const badData = await bad.json();
  check("malformed body rejected", bad.status === 400 && badData.reason === "bad-json");
}

globalThis.fetch = realFetch;

console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL"));
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exit(1);
