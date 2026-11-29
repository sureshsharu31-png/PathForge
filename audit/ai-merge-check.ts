/**
 * Hostile-model test for mergeAIRoadmap: an LLM is untrusted input, so every
 * invariant the UI depends on must survive garbage, overlap, bad ids and overflow.
 *   npx esbuild audit/ai-merge-check.ts --bundle --platform=node --format=esm --outfile=/tmp/ai.mjs && node /tmp/ai.mjs
 */
import { CAREER_MAP, SKILL_MAP } from "../src/data/catalog";
import { EMPTY_PROFILE, buildRoadmap } from "../src/lib/engine";
import { mergeAIRoadmap, type AIRoadmap } from "../src/lib/ai";

const career = CAREER_MAP["full-stack-developer"];
const profile = {
  ...EMPTY_PROFILE,
  name: "AI merge test",
  interests: ["Web Development"],
  skills: { "js-core": 2, react: 1 },
  hoursPerWeek: 6,
  timelineWeeks: 12,
  targetCareerId: career.id,
  onboarded: true,
};
const fallback = buildRoadmap(profile, career);

const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message);
};

function assertRoadmap(label: string, roadmap: ReturnType<typeof mergeAIRoadmap>) {
  check(roadmap.phases.length > 0, `${label}: no phases`);
  check(roadmap.phases[0].startWeek === 1, `${label}: does not start at week 1`);
  check(
    roadmap.phases[roadmap.phases.length - 1].endWeek === roadmap.totalWeeks,
    `${label}: does not end on the timeline`
  );
  check(roadmap.phases.length <= 5, `${label}: more than 5 phases`);
  roadmap.phases.forEach((phase, i) => {
    check(phase.startWeek <= phase.endWeek, `${label}: phase ${i} inverted`);
    check(phase.endWeek <= roadmap.totalWeeks, `${label}: phase ${i} past timeline`);
    check(phase.tasks.length > 0, `${label}: phase ${i} empty`);
    check(phase.tasks.some((t) => t.type === "build"), `${label}: phase ${i} has no build`);
    if (i > 0) check(phase.startWeek > roadmap.phases[i - 1].endWeek, `${label}: phase ${i} overlaps`);
    phase.tasks.forEach((task) => {
      check(task.week >= phase.startWeek && task.week <= phase.endWeek, `${label}: task outside phase`);
      check(Boolean(SKILL_MAP[task.skillId]), `${label}: unknown skill ${task.skillId}`);
      check(task.xp >= 10 && task.xp <= 120, `${label}: xp ${task.xp} out of range`);
      check(task.title.trim().length > 0, `${label}: blank task title`);
      check(task.hours > 0, `${label}: zero hours`);
    });
  });
  check(roadmap.summary.trim().length > 0, `${label}: blank summary`);
}

/* 1. Hostile output: overlaps, weeks outside the plan, duplicate titles, bad ids, no build. */
const hostile = {
  summary: "",
  phases: [
    {
      title: "",
      startWeek: 5,
      endWeek: 99,
      focusSkills: ["react", "not-a-skill", 42],
      outcome: "",
      tasks: [
        { title: "Do the thing", detail: "x", skillId: "made-up", type: "weird", week: 99, xp: 99999 },
        { title: "Do the thing", detail: "duplicate", skillId: "react", type: "learn", week: 99, xp: 30 },
        { title: "   ", detail: "blank", skillId: "react", type: "learn", week: 2, xp: -5 },
      ],
    },
    {
      title: "Zero",
      startWeek: 0,
      endWeek: -5,
      focusSkills: [],
      outcome: "",
      tasks: [{ title: "Backwards", detail: "", skillId: "react", type: "practice", week: -3, xp: 40 }],
    },
    {
      title: "Six builds",
      startWeek: 6,
      endWeek: 7,
      focusSkills: ["node"],
      outcome: "ship",
      tasks: Array.from({ length: 6 }, (_, i) => ({
        title: `Build ${i}`,
        detail: "d",
        skillId: "node",
        type: "build",
        week: 6,
        xp: 60,
      })),
    },
    { title: "No tasks", startWeek: 8, endWeek: 9, focusSkills: [], outcome: "", tasks: [] },
  ],
} as unknown as AIRoadmap;

const merged = mergeAIRoadmap(hostile, career, fallback);
assertRoadmap("hostile", merged);
check(merged.generatedBy === "ai", "hostile: should be labelled AI");
check(merged.phases.length === 3, `hostile: expected 3 usable phases, got ${merged.phases.length}`);
const planned = merged.phases.reduce((s, p) => s + p.tasks.reduce((a, t) => a + t.hours, 0), 0);
const budget = merged.totalWeeks * merged.hoursPerWeek;
check(planned <= budget + 6 * merged.phases.length, `hostile: ${planned}h planned vs ${budget}h budget`);

/* 2. Nothing usable -> fallback. */
const garbage = [
  null,
  {},
  { summary: "x", phases: [] },
  { summary: "x", phases: [{ title: "t", tasks: [] }] },
  { summary: "x", phases: [{ title: "t", tasks: [{ title: "  " }] }] },
] as unknown as AIRoadmap[];

garbage.forEach((value, i) => {
  const result = mergeAIRoadmap(value, career, fallback);
  check(result.phases.length > 0, `garbage ${i}: lost the plan`);
  check(result.totalWeeks === fallback.totalWeeks, `garbage ${i}: timeline changed`);
});

/* 3. Six overlapping phases collapse into at most five, in order. */
const crowded = {
  summary: "Crowded",
  phases: Array.from({ length: 6 }, (_, i) => ({
    title: `P${i}`,
    startWeek: 1,
    endWeek: 12,
    focusSkills: ["react"],
    outcome: "o",
    tasks: [{ title: `Task ${i}`, detail: "d", skillId: "react", type: "learn", week: 1, xp: 30 }],
  })),
} as unknown as AIRoadmap;
const collapsed = mergeAIRoadmap(crowded, career, fallback);
assertRoadmap("crowded", collapsed);
check(collapsed.phases.length === 5, `crowded: expected 5 phases, got ${collapsed.phases.length}`);

if (failures.length) {
  console.log(`AI MERGE CHECK: FAIL (${failures.length})`);
  failures.slice(0, 25).forEach((f) => console.log(" - " + f));
  process.exit(1);
}
console.log("AI MERGE CHECK: PASS");
