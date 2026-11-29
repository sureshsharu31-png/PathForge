/**
 * End-to-end audit: drives the production bundle as a real new user would.
 * Run: node audit/e2e.mjs
 */
import { JSDOM, VirtualConsole } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const vc = new VirtualConsole();
const consoleErrors = [];
vc.on("jsdomError", (e) => consoleErrors.push("jsdomError: " + e.message));
vc.on("error", (...a) => consoleErrors.push("console.error: " + a.join(" ")));
vc.on("warn", (...a) => consoleErrors.push("console.warn: " + a.join(" ")));

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: "http://localhost/",
  pretendToBeVisual: true,
  virtualConsole: vc,
});
const w = dom.window;
for (const k of [
  "window", "document", "navigator", "localStorage", "Node", "HTMLElement", "Element",
  "Event", "CustomEvent", "MouseEvent", "KeyboardEvent", "getComputedStyle",
  "requestAnimationFrame", "cancelAnimationFrame", "SVGElement", "MutationObserver", "FormData",
]) {
  try { globalThis[k] = w[k]; } catch {}
}
Element.prototype.scrollIntoView = () => {};
w.Element.prototype.scrollIntoView = () => {};

// fetch stub: behave like the deployed Worker with NO api key
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes("/health")) return { ok: true, status: 200, json: async () => ({ ok: true, ai: false, provider: null, model: null }) };
  return { ok: true, status: 200, json: async () => ({ ok: false, reason: "no-ai-key" }), text: async () => "{}" };
};

const file = fs.readdirSync("dist/assets").find((f) => f.endsWith(".js"));
fs.writeFileSync("/tmp/bundle-e2e.mjs", fs.readFileSync(path.join("dist/assets", file), "utf8"));
await import("/tmp/bundle-e2e.mjs");

const root = w.document.getElementById("root");
const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const text = () => root.textContent || "";
const results = [];
const pass = (name, ok, detail = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);

const buttons = () => [...root.querySelectorAll("button")];
const findBtn = (label, scope) =>
  [...(scope || root).querySelectorAll("button")].find((b) => (b.textContent || "").trim().toLowerCase().includes(label.toLowerCase()));

const click = async (label, scope, ms) => {
  const b = findBtn(label, scope);
  if (!b) return false;
  b.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true, view: w }));
  await wait(ms);
  return true;
};

const setInput = async (el, value) => {
  const desc = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value");
  desc.set.call(el, value);
  el.dispatchEvent(new w.Event("input", { bubbles: true }));
  await wait(40);
};

const state = () => JSON.parse(w.localStorage.getItem("pathforge.state.v1") || "null");

await wait(400);

/* ---------------- 1. onboarding ---------------- */
pass("new user sees onboarding", text().includes("Let's start with you"));

const nameInput = root.querySelector('input[placeholder*="Aditi"]');
pass("name field present", Boolean(nameInput));
await setInput(nameInput, "Aditi Sharma");
await click("Continue");
pass("step 2 interests", text().includes("genuinely interests"));

for (const i of ["Artificial Intelligence", "Problem Solving", "Data & Analytics"]) await click(i, null, 60);
await click("Continue");
pass("step 3 skills", text().includes("already know"));

// pick python twice (beginner -> comfortable), git once
await click("Python", null, 60);
await click("Python", null, 60);
await click("Git & Collaboration", null, 60);
await click("Continue");
pass("step 4 goal", text().includes("want to go"));

const goalInput = root.querySelector('input[placeholder*="AI products"]');
if (goalInput) await setInput(goalInput, "I want to build AI products");

// pick the top recommended career
const pickBtn = [...root.querySelectorAll("button")].find((b) => /AI \/ ML Engineer/i.test(b.textContent || "") && /%/.test(b.textContent || ""));
pass("career recommendations shown", Boolean(pickBtn));
if (pickBtn) { pickBtn.dispatchEvent(new w.MouseEvent("click", { bubbles: true, view: w })); await wait(120); }

await click("Build my career plan", null, 400);
pass("onboarding completes to dashboard", text().includes("readiness"));
const s1 = state();
pass("profile persisted", s1?.profile?.onboarded === true, `name=${s1?.profile?.name}`);
pass("roadmap auto-generated on onboarding", Boolean(s1?.roadmap), `${s1?.roadmap?.phases?.length} phases, ${s1?.roadmap?.totalWeeks} weeks`);

/* ---------------- 2. navigation ---------------- */
const views = [
  ["Careers", "Career paths"],
  ["Skill Check", "Skill check"],
  ["Roadmap", "roadmap"],
  ["Projects", "Portfolio projects"],
  ["Interview", "hiring loop"],
  ["AI Mentor", "AI career mentor"],
  ["Dashboard", "readiness"],
];
for (const [label, needle] of views) {
  await click(label);
  pass(`nav: ${label}`, text().includes(needle));
}

/* ---------------- 3. skill assessment ---------------- */
await click("Skill Check");
const cards = [...root.querySelectorAll("div.card")];
const mlCard = cards.find((c) => c.textContent?.includes("AI & Machine Learning") && c.textContent?.includes("Start check"));
let started = false;
if (mlCard) started = await click("Start check", mlCard, 200);
pass("assessment starts for chosen domain", started && text().includes("of 4"));

const before = JSON.stringify(state()?.profile?.skills || {});
for (let q = 0; q < 4; q++) {
  const opt = [...root.querySelectorAll("button")].find((b) => /^A/.test((b.textContent || "").trim()) && b.querySelector("span"));
  opt?.dispatchEvent(new w.MouseEvent("click", { bubbles: true, view: w }));
  await wait(60);
  await click(q === 3 ? "See my result" : "Next question", null, 200);
}
pass("assessment shows result", text().includes("Level"));
const after = JSON.stringify(state()?.profile?.skills || {});
pass("assessment writes back skill levels", before !== after);
pass("assessment recorded", (state()?.assessments?.length || 0) === 1);

/* ---------------- 4. explore -> new target ---------------- */
await click("Careers");
const fsCard = [...root.querySelectorAll("button")].find((b) => /Full Stack Developer/.test(b.textContent || "") && /%/.test(b.textContent || ""));
if (fsCard) { fsCard.dispatchEvent(new w.MouseEvent("click", { bubbles: true, view: w })); await wait(200); }
await click("Set as my goal", null, 400);
const s2 = state();
pass("switch career regenerates roadmap", s2?.profile?.targetCareerId === "full-stack-developer" && s2?.roadmap?.careerId === "full-stack-developer", `career=${s2?.roadmap?.careerId}`);

/* ---------------- 5. projects ---------------- */
await click("Projects");
await click("What you'll build");
pass("project expands", text().includes("Core features"));
await click("Mark complete", null, 200);
pass("project completion persists", (state()?.progress?.completedProjects?.length || 0) === 1);

/* ---------------- 6. roadmap task toggle ---------------- */
await click("Roadmap");
const taskBox = root.querySelector('button[aria-label="Mark complete"]');
pass("roadmap tasks render", Boolean(taskBox));
if (taskBox) { taskBox.dispatchEvent(new w.MouseEvent("click", { bubbles: true, view: w })); await wait(200); }
pass("task toggle persists", (state()?.progress?.completedTasks?.length || 0) === 1, `xp=${state()?.progress?.xp}`);

/* ---------------- 7. mentor (offline path) ---------------- */
await click("AI Mentor");
const chatInput = root.querySelector('input[placeholder*="Ask about"]');
pass("mentor input present", Boolean(chatInput));
if (chatInput) {
  await setInput(chatInput, "I feel overwhelmed, where do I start?");
  await click("Send", null, 800);
}
pass("mentor replies without AI key (offline fallback)", text().includes("Pick one task for today"), text().includes("mentor") ? "" : text().slice(-140));

/* ---------------- 8. edge cases ---------------- */
await click("Dashboard");
pass("dashboard still healthy after all flows", text().includes("readiness"));

// stale-progress integrity check: regenerate roadmap, then see if done count exceeds tasks
await click("Dashboard");
const s3 = state();
const totalTasks = (s3?.roadmap?.phases || []).reduce((n, p) => n + p.tasks.length, 0);
const done = s3?.progress?.completedTasks?.length || 0;
pass("completed tasks never exceed roadmap tasks", done <= totalTasks, `done=${done} total=${totalTasks}`);

/* ---------------- 9. edit profile: cancel must not leak skill taps ---------------- */
await click("Dashboard");
const skillsBefore = JSON.stringify(state()?.profile?.skills || {});
await click("Edit profile", null, 200);
pass("edit profile opens", text().includes("Edit profile"));
await click("Continue", null, 120);
await click("Continue", null, 120);
pass("edit reaches the skills step", text().includes("already know"));
await click("Python", null, 80);
await click("Cancel", null, 250);
pass("cancel discards staged skill edits", JSON.stringify(state()?.profile?.skills || {}) === skillsBefore);
pass("cancel returns to the dashboard", text().includes("readiness"));

/* ---------------- 10. edit profile: save rebuilds the plan ---------------- */
await click("Edit profile", null, 200);
await click("Continue", null, 120);
await click("Continue", null, 120);
await click("Python", null, 80);
await click("Continue", null, 120);
pass("edit reaches the goal step", text().includes("Save changes"));
await click("Save changes", null, 500);
const s4 = state();
pass("saved edit commits the skill change", JSON.stringify(s4?.profile?.skills || {}) !== skillsBefore);
pass(
  "saved edit rebuilds the roadmap",
  Boolean(s4?.roadmap) && s4?.roadmap?.careerId === s4?.profile?.targetCareerId,
  `career=${s4?.roadmap?.careerId}`
);

/* ---------------- 11. milestone completion ---------------- */
await click("Roadmap", null, 300);
const projectsBefore = (state()?.progress?.completedProjects || []).length;
const milestoneClicked = await click("Mark milestone", null, 250);
pass("phase milestone offers completion", milestoneClicked);
if (milestoneClicked) {
  pass("milestone completion persists", (state()?.progress?.completedProjects || []).length === projectsBefore + 1);
}

/* ---------------- 12. reload: data survives a refresh ---------------- */
const savedState = w.localStorage.getItem("pathforge.state.v1");
const vc2 = new VirtualConsole();
const consoleErrors2 = [];
vc2.on("jsdomError", (e) => consoleErrors2.push("jsdomError: " + e.message));
vc2.on("error", (...a) => consoleErrors2.push("console.error: " + a.join(" ")));
const dom2 = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: "http://localhost/",
  pretendToBeVisual: true,
  virtualConsole: vc2,
});
const w2 = dom2.window;
w2.localStorage.setItem("pathforge.state.v1", savedState);
for (const k of [
  "window", "document", "navigator", "localStorage", "Node", "HTMLElement", "Element",
  "Event", "CustomEvent", "MouseEvent", "KeyboardEvent", "getComputedStyle",
  "requestAnimationFrame", "cancelAnimationFrame", "SVGElement", "MutationObserver", "FormData",
]) {
  try { globalThis[k] = w2[k]; } catch {}
}
w2.Element.prototype.scrollIntoView = () => {};
const bundleSource = fs.readFileSync(path.join("dist/assets", file), "utf8");
fs.writeFileSync("/tmp/bundle-e2e-reload.mjs", bundleSource);
await import(`/tmp/bundle-e2e-reload.mjs?reload=${Date.now()}`);
await wait(500);
const root2 = w2.document.getElementById("root");
const text2 = root2.textContent || "";
pass("profile and progress survive a reload", text2.includes("Aditi") && text2.includes("readiness"));
pass("reload does not restart onboarding", !text2.includes("Let's start with you"));
pass("reload keeps the generated roadmap", text2.includes("week 1 of") || text2.includes("roadmap"));

console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL"));
console.log(`\n${results.length - failed.length}/${results.length} passed`);
console.log("CONSOLE:", consoleErrors.length ? consoleErrors.slice(0, 6).join("\n") : "clean");
