# 🧭 PathForge — AI-Powered Career Development Platform

No sign-up, no setup. Open the link and complete the 4-step onboarding (about 60 seconds) to get a full career plan.

PathForge takes a student from *"I don't know what to do with my career"* to *"here is exactly what I'm doing this week, and why."*

It measures your skills instead of asking you to guess, finds the real gap to a target role, and generates a week-by-week roadmap that respects how many hours you actually have.

---

## 🎥 Demo video

> **LIVE WALKTHROUGH:** https://drive.google.com/file/d/1-tO8OpxCjPM6eZQzn3hv_KUXsUJfvX8z/view?usp=drive_link

---

## The problem, in one line

Students don't lack learning resources. They lack **direction** and **feedback on their own level** — so they consume scattered content without knowing whether they're getting closer to a job.

## The solution

Four connected pieces that feed each other:

| Step | What it does | Why it matters |
|---|---|---|
| **1. Onboarding** | Captures education, year, interests, self-rated skills, available hours and timeline | A plan is only useful if it fits your real constraints |
| **2. Skill check** | 28 actual questions across 7 domains, scored into a measured level (1–5) | Removes self-reporting bias — the #1 reason generic roadmaps fail |
| **3. Gap analysis** | Compares measured level vs. required level per skill, weighted by role importance | Tells you what to learn *first*, not a 40-item wish list |
| **4. Roadmap** | Phases ordered by dependency, packed into your weeks and hours, each ending in a milestone project | You always know the next action |

Then it keeps going:

- **Progress tracking** — task completion, XP, streaks, per-domain radar, readiness %
- **Project recommendations** — matched to role *and* your current level, with features and stretch goals
- **Interview prep** — the real hiring loop, likely questions with answer direction, free resources
- **AI Mentor** — a chat that already knows your profile, gaps and plan
- **Re-ranking** — as you complete tasks, readiness and remaining gaps update, so the plan adapts

---

## ✨ What makes it more than a roadmap generator

1. **Measured, not self-reported, skill levels.** A short adaptive-style quiz per domain replaces guesswork.
2. **Constraint-aware planning.** The generator is given your hours/week and timeline and packs tasks into that budget. It will not hand you a 40-hour plan when you said 6.
3. **Dependency ordering.** Foundations before frameworks — gaps are ranked by `gap size × role importance`, so React never appears before JavaScript.
4. **Every phase ships something.** Each phase ends in a named milestone project, because portfolio proof is the actual hiring currency.
5. **Honest AI fallback.** With no API key the app still produces a full, coherent plan from a deterministic engine. With a key, an LLM rewrites the same plan with better task phrasing and reasoning — never a broken screen.
6. **Readiness score.** A single, explainable number: weighted coverage of the role's required skills.

---

## 🧱 Tech stack

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS (custom dark design system, no UI library)
- **Charts:** hand-built SVG radar/rings/progress (zero chart dependencies)
- **State:** React Context + `localStorage` (no backend required for the MVP)
- **AI proxy:** a single isomorphic handler (`worker/ai.js`) that runs both as a **Cloudflare Worker route** in production and as **Vite dev middleware** locally
- **Hosting:** Cloudflare Workers + static assets — live at https://pathforge-wy11l0.freebuff.site

---

## 🤖 AI integration (and the tools used)

**Model providers supported:** Google **Gemini** (`gemini-3.5-flash-lite` by default, automatic fallback to `gemini-3.6-flash` under load, overridable via `GEMINI_MODEL`) or **OpenAI** (`gpt-4o-mini`) — whichever key is present. Configured via env vars, called server-side only; the key is never exposed to the browser.

**Three meaningful AI surfaces:**

| Endpoint | Purpose | Prompt strategy |
|---|---|---|
| `POST /api/ai/roadmap` | Generates the personalised roadmap | Full student context + gap list + strict JSON schema + hard rules (phase weeks must tile the timeline, effort must fit the hours budget, use only known skill ids, one `build` task per phase) |
| `POST /api/ai/mentor` | Context-aware career mentoring | Last 8 turns of history + profile + readiness + top gaps; instructed to give 2–4 concrete steps, under 180 words |
| `POST /api/ai/insight` | One sharp sentence on the dashboard | Readiness + strongest skills + biggest gaps; 55-word limit |
| `GET /api/ai/health` | Reports whether AI is live | Used by the UI to show "AI live" vs "engine mode" |

Every AI response is **validated and merged** (`mergeAIRoadmap`) before use — malformed or missing data falls back to the deterministic engine, so a model failure can never break the product.

## 🤖 AI tools used & their contribution

**In the product (runtime):** Google Gemini (default `gemini-3.5-flash-lite`, automatic
fallback to `gemini-3.6-flash`) or OpenAI (`gpt-4o-mini`), whichever key is configured.
Called server-side only. Used for the personalised roadmap, the context-aware AI Mentor
and the dashboard insight. All model output is validated before use, and the app falls
back to a built-in engine if the model fails.

**During development:**
- Claude (via Freebuff): implementation support while building the app.
- Claude (Anthropic): final audit, bug fixes (onboarding skill handling, skill-check
  result display, deploy script) and browser-based testing of the main user flows.
- ChatGPT: used as a reference while researching and planning.

---

## 🚀 Run it locally

```bash
# 1. install
npm install

# 2. (optional) enable live AI — the app fully works without this
cp .env.example .env
# then paste your key:
#   GEMINI_API_KEY=...    (free at https://aistudio.google.com/apikey)
#   or OPENAI_API_KEY=...

# 3. run
npm run dev        # http://localhost:5173
```

### Build & preview

```bash
npm run build
npm run preview
```

### Deploy to Cloudflare Workers

The live version above runs on Cloudflare Workers with static assets.

```bash
npm run build
npx esbuild worker/index.js --bundle --format=esm --platform=neutral --outfile=worker/bundle.js
npx wrangler deploy                    # uses wrangler.jsonc
npx wrangler secret put GEMINI_API_KEY # optional, enables live AI
```

Any static host works too, but the AI routes need a serverless function — the Worker in `worker/` is already written for that.

---

## 🗂 Project structure

```
src/
  data/
    catalog.ts       # 12 careers, 33 skills, 15 projects, interview prep
    assessment.ts    # 28 skill-check questions with explanations
  lib/
    engine.ts        # matching, gap analysis, roadmap generator, readiness
    ai.ts            # AI client, response merging, offline mentor
    store.tsx        # app state + localStorage persistence
  views/             # Dashboard, Explore, Assess, Roadmap, Projects,
                     # Interview, Mentor, Onboarding
  components/ui.tsx  # design system: ring, radar, bars, cards, badges
worker/
  ai.js              # isomorphic AI handler (Worker + dev middleware)
  index.js           # Worker entrypoint: /api/ai/* then static assets
```

---

## 🧪 How the recommendation engine works

```text
career fit   = 60% interest overlap
             + 25% existing skill coverage of the role's core skills
             + 15% keyword match against your stated goal

readiness    = Σ min(yourLevel, requiredLevel)/required × importance
               ─────────────────────────────────────────────────────
                              Σ importance

gap priority = (required − yourLevel) × importance
```

The roadmap then sorts gaps by priority, groups them into 2–5 phases (max 2 focus skills per phase, foundations first), spreads their weeks across your timeline, and emits learn → practice → build tasks per skill.

---

## ✅ Verification

Everything below runs locally and needs no API key:

```bash
npm run build      # TypeScript + production bundle
npm run test:e2e   # 41 UI flows: onboarding → assessment → roadmap → edit → reload
npm run test:data  # catalogue integrity + 60 generated roadmaps checked
npm run test:ai    # hostile model output cannot break the roadmap
npm run test:api   # proxy routing, origin guard, malformed/oversized bodies
npm run test:phase # 336 timeline/budget combinations
npm run test:all   # all of the above
```

What is **not** verified in this repo: the quality of live model output (no key is configured here) and the desktop/mobile rendering beyond a 432px phone-width pass. The AI path is exercised against a stubbed provider only.

## 📌 Assumptions & scope

- Single-user MVP; progress is stored in the browser (`localStorage`). A production version would add auth + a database — the state layer is already isolated in `store.tsx` for that swap.
- Career data, salary bands (INR LPA) and interview questions are curated for the Indian tech market and are directional, not authoritative.
- Without an AI key the app uses the deterministic engine — every core feature still works end to end.

---

## 👤 Author

Built solo for the UnsaidTalks × Unstop hackathon, November 2026.
