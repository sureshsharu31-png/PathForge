/**
 * AI/engine quality audit: does the output actually change per student profile?
 * Run: npx esbuild audit/engine-profiles.ts --bundle --platform=node --format=esm --outfile=/tmp/ep.mjs && node /tmp/ep.mjs
 */
import { CAREER_MAP } from "../src/data/catalog";
import {
  EMPTY_PROFILE, analyzeGaps, buildRoadmap, matchCareers, readinessScore, recommendProjects,
  type Profile,
} from "../src/lib/engine";

const base: Profile = { ...EMPTY_PROFILE, onboarded: true };

const profiles: { label: string; p: Profile }[] = [
  {
    label: "A · Complete beginner, no idea",
    p: { ...base, interests: ["Problem Solving", "Building Things"], goalText: "Not sure", hoursPerWeek: 6, timelineWeeks: 12 },
  },
  {
    label: "B · Knows Python, zero projects",
    p: {
      ...base, interests: ["Artificial Intelligence"], goalText: "wants to do something with python",
      skills: { python: 3, "problem-solving": 2 }, hoursPerWeek: 10, timelineWeeks: 12, targetCareerId: "ai-ml-engineer",
    },
  },
  {
    label: "C · Full Stack target, frontend only",
    p: {
      ...base, interests: ["Web Development", "Building Things"], goalText: "full stack developer",
      skills: { "html-css": 3, "js-core": 3, react: 2 }, hoursPerWeek: 12, timelineWeeks: 16, targetCareerId: "full-stack-developer",
    },
  },
  {
    label: "D · AI/ML target, no maths",
    p: {
      ...base, interests: ["Artificial Intelligence", "Mathematics"], goalText: "ai engineer",
      skills: { python: 4, pandas: 3, "ml-basics": 2 }, hoursPerWeek: 8, timelineWeeks: 12, targetCareerId: "ai-ml-engineer",
    },
  },
  {
    label: "E · Advanced, needs internship prep",
    p: {
      ...base, interests: ["Artificial Intelligence", "Data & Analytics"], goalText: "internship at a product company",
      skills: { python: 5, maths: 4, stats: 4, pandas: 4, "ml-basics": 4, "deep-learning": 3, git: 4, docker: 3, sql: 4 },
      hoursPerWeek: 15, timelineWeeks: 8, targetCareerId: "ai-ml-engineer",
    },
  },
];

console.log("=== CAREER MATCHING (top 3 per profile) ===");
for (const { label, p } of profiles) {
  const m = matchCareers(p).slice(0, 3);
  console.log(`\n${label}`);
  console.log("  " + m.map((x) => `${x.career.title} ${x.score}%`).join(" | "));
}

console.log("\n\n=== ROADMAP / GAP DIFFERENTIATION ===");
for (const { label, p } of profiles) {
  const career = p.targetCareerId ? CAREER_MAP[p.targetCareerId] : matchCareers(p)[0].career;
  const gaps = analyzeGaps(p, career);
  const rm = buildRoadmap(p, career);
  const tasks = rm.phases.flatMap((x) => x.tasks);
  console.log(`\n${label}`);
  console.log(`  target: ${career.title} · readiness ${readinessScore(p, career)}%`);
  console.log(`  top gaps: ${gaps.filter((g) => g.gap > 0).slice(0, 4).map((g) => `${g.skill.name}(${g.current}->${g.required})`).join(", ") || "none"}`);
  console.log(`  phases: ${rm.phases.map((x) => `W${x.startWeek}-${x.endWeek} ${x.title}`).join(" -> ")}`);
  const planned = tasks.reduce((a, t) => a + (t.hours || 3), 0);
  const budget = p.hoursPerWeek * p.timelineWeeks;
  const over = planned > budget * 1.1;
  console.log(`  tasks: ${tasks.length}, builds: ${tasks.filter((t) => t.type === "build").length}, planned ${planned}h vs budget ${budget}h ${over ? "<<< OVER BUDGET" : "(fits)"}`);
  console.log(`  projects: ${recommendProjects(career.id, p).slice(0, 2).map((x) => x.title).join(" / ")}`);
  console.log(`  summary: ${rm.summary.slice(0, 150)}`);
}

console.log("\n\n=== EDGE CASES ===");
const empty = { ...base };
const m = matchCareers(empty);
console.log(`empty profile -> top match: ${m[0].career.title} (${m[0].score}%), lowest: ${m[m.length - 1].career.title} (${m[m.length - 1].score}%)`);

const expert = { ...base, interests: ["Artificial Intelligence"], skills: { python: 5, maths: 5, stats: 5, "ml-basics": 5, "deep-learning": 5, pandas: 5, git: 5, docker: 5, mlops: 5 } };
const career = CAREER_MAP["ai-ml-engineer"];
const g = analyzeGaps(expert, career);
const rmX = buildRoadmap(expert, career);
console.log(`expert profile -> gaps: ${g.filter((x) => x.gap > 0).length}, readiness ${readinessScore(expert, career)}%, phases ${rmX.phases.length}, tasks ${rmX.phases.flatMap((x) => x.tasks).length}`);
console.log(`expert summary: ${rmX.summary}`);

// pathological: 4 weeks, 2 h/week
const tiny = { ...base, interests: ["Data & Analytics"], skills: {}, hoursPerWeek: 2, timelineWeeks: 4, targetCareerId: "data-analyst" };
const rmT = buildRoadmap(tiny, CAREER_MAP["data-analyst"]);
const plannedT = rmT.phases.flatMap((x) => x.tasks).reduce((a, t) => a + (t.hours || 3), 0);
console.log(
  `4-week/2h profile -> weeks ${rmT.totalWeeks}, phases ${rmT.phases.length}, tasks ${rmT.phases.flatMap((x) => x.tasks).length}, planned ${plannedT}h into ${2 * 4}h budget ${plannedT > 8 ? "<<< OVER BUDGET" : "(fits)"}`
);
console.log(`  phase weeks: ${rmT.phases.map((x) => `${x.startWeek}-${x.endWeek}`).join(", ")}`);

// duplicate task titles (repetition check)
const allTitles = rmT.phases.flatMap((x) => x.tasks).map((t) => t.title + "|" + t.skillId);
console.log(`duplicate tasks in 4-week plan: ${allTitles.length - new Set(allTitles).size}`);
