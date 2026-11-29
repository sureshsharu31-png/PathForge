/**
 * Schedule sanity check: for every plausible profile the roadmap must never
 * schedule a task outside its own phase, outside the plan, or over the hour budget.
 * Run: npx esbuild audit/phase-check.ts --bundle --platform=node --format=esm --outfile=/tmp/pc.mjs && node /tmp/pc.mjs
 */
import { buildRoadmap } from "../src/lib/engine";
import { CAREERS } from "../src/data/catalog";

let failures = 0;
const fail = (msg: string) => {
  failures++;
  console.log("FAIL  " + msg);
};

for (const weeks of [4, 5, 6, 8, 12, 16, 24]) {
  for (const hpw of [2, 8, 40]) {
    for (const skillLevel of [0, 1, 3, 5]) {
      for (const career of CAREERS) {
        const skills: Record<string, number> = {};
        for (const s of career.skills) skills[s.id] = skillLevel;
        const profile: any = {
          name: "Test",
          targetCareerId: career.id,
          hoursPerWeek: hpw,
          timelineWeeks: weeks,
          skills,
        };
        const roadmap: any = buildRoadmap(profile, career);
        const label = `${career.id} ${weeks}w/${hpw}h skills=${skillLevel}`;

        roadmap.phases.forEach((phase: any, i: number) => {
          if (phase.startWeek > phase.endWeek) fail(`${label} phase "${phase.title}" starts after it ends`);
          if (phase.endWeek > weeks) fail(`${label} phase "${phase.title}" ends past the plan`);
          const prev = roadmap.phases[i - 1];
          if (prev && phase.startWeek <= prev.endWeek) {
            fail(`${label} phases overlap: "${prev.title}" (${prev.startWeek}-${prev.endWeek}) vs "${phase.title}" (${phase.startWeek}-${phase.endWeek})`);
          }
          phase.tasks.forEach((t: any) => {
            if (t.week < phase.startWeek || t.week > phase.endWeek) {
              fail(`${label} "${t.title}" week ${t.week} outside phase ${phase.startWeek}-${phase.endWeek}`);
            }
          });
        });

        const ids = roadmap.phases.flatMap((p: any) => p.tasks.map((t: any) => t.id));
        if (new Set(ids).size !== ids.length) fail(`${label} duplicate task ids`);

        const planned = roadmap.phases.reduce(
          (a: number, p: any) => a + p.tasks.reduce((b: number, t: any) => b + t.hours, 0),
          0
        );
        if (planned > weeks * hpw) fail(`${label} plans ${planned}h into a ${weeks * hpw}h budget`);
      }
    }
  }
}

console.log(failures === 0 ? "PHASE SCHEDULE CHECK: PASS" : `PHASE SCHEDULE CHECK: ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
