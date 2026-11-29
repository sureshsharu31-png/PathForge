/**
 * Data + engine integrity audit. Run with:
 *   npx esbuild audit/data-check.ts --bundle --platform=node --format=esm --outfile=/tmp/data.mjs && node /tmp/data.mjs
 */
import { CAREERS, CAREER_MAP, DOMAINS, INTERVIEW_PREP, PROJECTS, SKILLS, SKILL_MAP } from "../src/data/catalog";
import { QUESTIONS, QUESTIONS_BY_DOMAIN } from "../src/data/assessment";
import {
  EMPTY_PROFILE,
  analyzeGaps,
  buildRoadmap,
  matchCareers,
  readinessScore,
  resourceFor,
  type Profile,
} from "../src/lib/engine";

const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message);
};

/* ---------------------------- catalogue ---------------------------- */
check(CAREERS.length === 12, `expected 12 careers, found ${CAREERS.length}`);
check(SKILLS.length === 33, `expected 33 skills, found ${SKILLS.length}`);
check(PROJECTS.length === 15, `expected 15 projects, found ${PROJECTS.length}`);
check(QUESTIONS.length === 28, `expected 28 assessment questions, found ${QUESTIONS.length}`);

const careerIds = new Set(CAREERS.map((c) => c.id));
check(careerIds.size === CAREERS.length, "duplicate career ids");
const skillIds = new Set(SKILLS.map((s) => s.id));
check(skillIds.size === SKILLS.length, "duplicate skill ids");
const projectIds = new Set(PROJECTS.map((p) => p.id));
check(projectIds.size === PROJECTS.length, "duplicate project ids");

CAREERS.forEach((career) => {
  check(Boolean(career.title && career.description && career.tagline), `${career.id}: missing copy`);
  check(career.skills.length >= 4, `${career.id}: fewer than 4 mapped skills`);
  const seen = new Set<string>();
  career.skills.forEach((s) => {
    check(Boolean(SKILL_MAP[s.id]), `${career.id}: unknown skill ${s.id}`);
    check(s.level >= 1 && s.level <= 5, `${career.id}/${s.id}: required level ${s.level} out of range`);
    check([1, 2, 3].includes(s.importance), `${career.id}/${s.id}: bad importance`);
    check(!seen.has(s.id), `${career.id}: duplicate skill ${s.id}`);
    seen.add(s.id);
  });
  check(Boolean(career.salary?.entry && career.salary?.mid), `${career.id}: missing salary bands`);
  check(career.dayInLife.length >= 3, `${career.id}: thin day-in-life`);
  check(career.ladder.length >= 2, `${career.id}: thin growth ladder`);

  const prep = INTERVIEW_PREP[career.id];
  check(Boolean(prep), `${career.id}: no interview prep`);
  if (prep) {
    check(prep.rounds.length >= 3, `${career.id}: fewer than 3 interview rounds`);
    check(prep.questions.length >= 4, `${career.id}: fewer than 4 interview questions`);
    check(prep.rounds.every((r) => Boolean(r.name && r.focus)), `${career.id}: empty interview round`);
    check(prep.resources.length >= 2, `${career.id}: fewer than 2 resources`);
    prep.questions.forEach((q) => check(Boolean(q.q && q.hint), `${career.id}: empty interview question/hint`));
    prep.resources.forEach((r) => check(r.url.startsWith("https://"), `${career.id}: non-https resource ${r.url}`));
  }
});

DOMAINS.forEach((d) => {
  const questions = QUESTIONS_BY_DOMAIN[d.id] ?? [];
  check(questions.length >= 4, `${d.id}: fewer than 4 assessment questions`);
  check(SKILLS.some((s) => s.domain === d.id), `${d.id}: no skills mapped to the domain`);
});

QUESTIONS.forEach((q) => {
  check(q.options.length >= 3, `${q.id}: too few options`);
  check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id}: answer index out of range`);
  check(Boolean(q.explain), `${q.id}: missing explanation`);
  check(!DOMAINS.every((d) => d.id !== q.domain), `${q.id}: unknown domain ${q.domain}`);
});

PROJECTS.forEach((p) => {
  check(p.roles.length > 0, `${p.id}: no target roles`);
  p.roles.forEach((r) => check(careerIds.has(r), `${p.id}: unknown role ${r}`));
  check(p.difficulty >= 1 && p.difficulty <= 3, `${p.id}: bad difficulty`);
  check(p.features.length >= 3, `${p.id}: fewer than 3 features`);
  check(typeof p.hours === "string" && p.hours.trim().length > 0, `${p.id}: bad hours estimate`);
});

SKILLS.forEach((s) => {
  const resource = resourceFor(s.id);
  check(Boolean(resource?.url?.startsWith("https://")), `${s.id}: no usable learning resource`);
});

/* ------------------------- engine invariants ----------------------- */
const profiles: Record<string, Profile> = {
  blank: { ...EMPTY_PROFILE, name: "Blank", interests: ["Problem Solving"], onboarded: true },
  pythonOnly: {
    ...EMPTY_PROFILE,
    name: "Python only",
    interests: ["Artificial Intelligence", "Data & Analytics"],
    skills: { python: 3, git: 2 },
    targetCareerId: "ai-ml-engineer",
    onboarded: true,
  },
  fullStack: {
    ...EMPTY_PROFILE,
    name: "Full stack",
    interests: ["Web Development", "Product Building"],
    skills: { "html-css": 3, "js-core": 2, react: 1 },
    targetCareerId: "full-stack-developer",
    onboarded: true,
  },
  advanced: {
    ...EMPTY_PROFILE,
    name: "Advanced",
    interests: ["Web Development"],
    skills: Object.fromEntries(SKILLS.map((s) => [s.id, 5])),
    targetCareerId: "frontend-engineer",
    onboarded: true,
  },
  tinyBudget: {
    ...EMPTY_PROFILE,
    name: "Tiny budget",
    interests: ["Artificial Intelligence"],
    hoursPerWeek: 2,
    timelineWeeks: 4,
    targetCareerId: "ai-ml-engineer",
    onboarded: true,
  },
};

let roadmapsChecked = 0;
Object.entries(profiles).forEach(([label, profile]) => {
  CAREERS.forEach((career) => {
    const roadmap = buildRoadmap(profile, career);
    roadmapsChecked++;
    const budget = roadmap.totalWeeks * roadmap.hoursPerWeek;
    const planned = roadmap.phases.reduce((sum, p) => sum + p.tasks.reduce((a, t) => a + t.hours, 0), 0);
    const ids = new Set<string>();

    check(roadmap.phases.length > 0, `${label}/${career.id}: no phases`);
    check(planned <= budget + 6, `${label}/${career.id}: planned ${planned}h exceeds ${budget}h budget`);
    check(roadmap.totalWeeks >= 4 && roadmap.totalWeeks <= 24, `${label}/${career.id}: timeline ${roadmap.totalWeeks} out of range`);

    roadmap.phases.forEach((phase, i) => {
      check(phase.startWeek >= 1 && phase.endWeek <= roadmap.totalWeeks, `${label}/${career.id}: phase ${i} outside timeline`);
      check(phase.startWeek <= phase.endWeek, `${label}/${career.id}: phase ${i} starts after it ends`);
      check(phase.tasks.length > 0, `${label}/${career.id}: phase ${i} has no tasks`);
      check(phase.tasks.some((t) => t.type === "build"), `${label}/${career.id}: phase ${i} ships nothing`);
      if (i > 0) check(phase.startWeek > roadmap.phases[i - 1].endWeek, `${label}/${career.id}: phase ${i} overlaps the previous one`);
      phase.tasks.forEach((task) => {
        check(task.week >= phase.startWeek && task.week <= phase.endWeek, `${label}/${career.id}: task ${task.id} outside its phase`);
        check(!ids.has(task.id), `${label}/${career.id}: duplicate task id ${task.id}`);
        ids.add(task.id);
        check(Boolean(SKILL_MAP[task.skillId]), `${label}/${career.id}: task ${task.id} has unknown skill`);
        check(task.hours > 0 && task.xp > 0, `${label}/${career.id}: task ${task.id} has bad effort`);
      });
      if (phase.milestoneProjectId) check(projectIds.has(phase.milestoneProjectId), `${label}/${career.id}: unknown milestone`);
    });

    const readiness = readinessScore(profile, career);
    check(readiness >= 0 && readiness <= 100, `${label}/${career.id}: readiness ${readiness} out of range`);
    const gaps = analyzeGaps(profile, career);
    check(gaps.length > 0, `${label}/${career.id}: no gap analysis`);
  });

  const matches = matchCareers(profile);
  check(matches.length === CAREERS.length, `${label}: matching did not score every career`);
  check(matches.every((m) => m.score >= 0 && m.score <= 100), `${label}: fit score out of range`);
  check(matches.every((m, i) => i === 0 || matches[i - 1].score >= m.score), `${label}: matches not sorted`);
});

console.log(
  `DATA: ${CAREERS.length} careers, ${SKILLS.length} skills, ${PROJECTS.length} projects, ${QUESTIONS.length} questions, ${roadmapsChecked} roadmaps checked`
);
if (failures.length) {
  console.log(`DATA CHECK: FAIL (${failures.length})`);
  failures.slice(0, 25).forEach((f) => console.log(" - " + f));
  process.exit(1);
}
console.log("DATA CHECK: PASS");
