import type { Career, CareerSkill, Project, Skill } from "../data/catalog";
import { CAREERS, PROJECTS, SKILL_MAP } from "../data/catalog";

export type Profile = {
  name: string;
  education: string;
  year: string;
  interests: string[];
  goalText: string;
  targetCareerId: string | null;
  skills: Record<string, number>; // skillId -> level 0..5
  hoursPerWeek: number;
  timelineWeeks: number;
  onboarded: boolean;
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  detail: string;
  skillId: string;
  type: "learn" | "practice" | "build";
  week: number;
  xp: number;
  hours: number;
};

export type Phase = {
  index: number;
  title: string;
  startWeek: number;
  endWeek: number;
  focusSkills: string[];
  outcome: string;
  milestoneProjectId: string | null;
  tasks: Task[];
};

export type Roadmap = {
  careerId: string;
  totalWeeks: number;
  hoursPerWeek: number;
  generatedBy: "ai" | "engine";
  summary: string;
  phases: Phase[];
};

export type Gap = {
  skillId: string;
  skill: Skill;
  current: number;
  required: number;
  gap: number;
  importance: number;
  priority: number;
  status: "missing" | "weak" | "strong";
};

export type Progress = {
  completedTasks: string[];
  completedProjects: string[];
  xp: number;
  sessions: string[]; // ISO dates of activity
};

export const EMPTY_PROFILE: Profile = {
  name: "",
  education: "",
  year: "",
  interests: [],
  goalText: "",
  targetCareerId: null,
  skills: {},
  hoursPerWeek: 8,
  timelineWeeks: 12,
  onboarded: false,
  createdAt: new Date().toISOString(),
};

export const EMPTY_PROGRESS: Progress = { completedTasks: [], completedProjects: [], xp: 0, sessions: [] };

export const LEVEL_LABELS = ["Not started", "Beginner", "Learning", "Comfortable", "Proficient", "Advanced"];

export function levelLabel(level: number): string {
  return LEVEL_LABELS[Math.max(0, Math.min(5, Math.round(level)))];
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

const TASK_HOURS: Record<Task["type"], number> = { learn: 3, practice: 2, build: 6 };

/* ------------------------------------------------------------------ */
/* Career matching                                                     */
/* ------------------------------------------------------------------ */

export type CareerMatch = {
  career: Career;
  score: number; // 0-100, relative fit
  interestOverlap: string[];
  reason: string;
};

const DEMAND_BONUS: Record<Career["demand"], number> = { "Very High": 3, High: 1.5, Steady: 0 };

export function matchCareers(profile: Profile): CareerMatch[] {
  const goalText = `${profile.goalText}`.toLowerCase();
  const words = goalText.split(/[^a-z]+/).filter((w) => w.length > 3);
  const knownSkills = Object.values(profile.skills || {}).filter((v) => v > 0).length;

  // Not enough signal to rank anything honestly — return a neutral set instead of fake 0%/100%.
  const hasSignal = profile.interests.length > 0 || knownSkills > 0 || words.length > 0;

  const raw = CAREERS.map((career) => {
    const interestOverlap = career.interests.filter((i) => profile.interests.includes(i));

    const interestScore = (interestOverlap.length / Math.max(1, Math.min(4, career.interests.length))) * 55;

    const keySkills = career.skills.filter((s) => s.importance >= 2);
    const skillFit =
      keySkills.reduce((sum, s) => sum + Math.min(profile.skills[s.id] ?? 0, s.level) / s.level, 0) /
      Math.max(1, keySkills.length);
    const skillScore = skillFit * 30;

    const haystack = `${career.title} ${career.tagline} ${career.description} ${career.tools.join(" ")} ${career.category}`.toLowerCase();
    const hits = words.filter((w) => haystack.includes(w)).length;
    const textScore = Math.min(15, hits * 5);

    const value = interestScore + skillScore + textScore + DEMAND_BONUS[career.demand];

    let reason: string;
    if (interestOverlap.length > 0) reason = `Matches your interest in ${interestOverlap.slice(0, 2).join(" and ")}`;
    else if (skillScore > 8) reason = `You already have some of the core skills for this role`;
    else if (textScore > 0) reason = `Aligned with what you described as your goal`;
    else reason = `A strong adjacent option worth exploring`;

    return { career, interestOverlap, raw: value, reason };
  });

  const best = Math.max(...raw.map((r) => r.raw), 0);

  const scored = raw.map((r) => {
    // Relative fit: the top match reads as a strong 88%, never a suspicious 100%.
    const score = !hasSignal ? 50 : best <= 0 ? 45 : clamp(Math.round((r.raw / best) * 88), 5, 88);
    return { career: r.career, score, interestOverlap: r.interestOverlap, reason: hasSignal ? r.reason : "Not enough signal yet — add interests to sharpen this" };
  });

  // Tie-break toward roles with fewer required core skills: a beginner is better served
  // by an easier on-ramp than by an arbitrary alphabetical winner.
  return scored.sort(
    (a, b) => b.score - a.score || a.career.skills.length - b.career.skills.length || a.career.title.localeCompare(b.career.title)
  );
}

/* ------------------------------------------------------------------ */
/* Gap analysis                                                        */
/* ------------------------------------------------------------------ */

export function analyzeGaps(profile: Profile, career: Career): Gap[] {
  return career.skills
    .map((cs: CareerSkill) => {
      const current = clamp(profile.skills[cs.id] ?? 0, 0, 5);
      const gap = Math.max(0, cs.level - current);
      const skill = SKILL_MAP[cs.id];
      return {
        skillId: cs.id,
        skill,
        current,
        required: cs.level,
        gap,
        importance: cs.importance,
        priority: gap * cs.importance,
        status: (current === 0 ? "missing" : gap > 0 ? "weak" : "strong") as Gap["status"],
      };
    })
    .filter((g) => Boolean(g.skill))
    .sort((a, b) => b.priority - a.priority || b.importance - a.importance);
}

export function readinessScore(profile: Profile, career: Career): number {
  const totalWeight = career.skills.reduce((s, k) => s + k.importance, 0);
  if (!totalWeight) return 0;
  const have = career.skills.reduce(
    (s, k) => s + (Math.min(profile.skills[k.id] ?? 0, k.level) / k.level) * k.importance,
    0
  );
  return Math.round((have / totalWeight) * 100);
}

/* ------------------------------------------------------------------ */
/* Skill resources                                                     */
/* ------------------------------------------------------------------ */

export const SKILL_RESOURCES: Record<string, { title: string; url: string }[]> = {
  python: [{ title: "Python for Everybody (free)", url: "https://www.py4e.com/" }],
  "js-core": [{ title: "javascript.info", url: "https://javascript.info/" }],
  dsa: [{ title: "NeetCode Roadmap", url: "https://neetcode.io/roadmap" }],
  oop: [{ title: "Refactoring Guru — Design Patterns", url: "https://refactoring.guru/design-patterns" }],
  "problem-solving": [{ title: "How to Solve It (Polya) — summary", url: "https://en.wikipedia.org/wiki/How_to_Solve_It" }],
  "html-css": [{ title: "web.dev Learn CSS", url: "https://web.dev/learn/css" }],
  react: [{ title: "React docs — Learn", url: "https://react.dev/learn" }],
  typescript: [{ title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" }],
  "ui-engineering": [{ title: "Inclusive Components", url: "https://inclusive-components.design/" }],
  "state-management": [{ title: "React docs — Managing State", url: "https://react.dev/learn/managing-state" }],
  node: [{ title: "Node.js Learn", url: "https://nodejs.org/en/learn" }],
  "api-design": [{ title: "Microsoft REST API Guidelines", url: "https://github.com/microsoft/api-guidelines" }],
  databases: [{ title: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com/" }],
  auth: [{ title: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" }],
  testing: [{ title: "Testing JavaScript", url: "https://testingjavascript.com/" }],
  sql: [{ title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial" }],
  pandas: [{ title: "Kaggle — Pandas", url: "https://www.kaggle.com/learn/pandas" }],
  stats: [{ title: "StatQuest", url: "https://www.youtube.com/@statquest" }],
  dataviz: [{ title: "Data Viz Catalogue", url: "https://datavizcatalogue.com/" }],
  maths: [{ title: "3Blue1Brown — Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra" }],
  "ml-basics": [{ title: "Kaggle — Intro to Machine Learning", url: "https://www.kaggle.com/learn/intro-to-machine-learning" }],
  "deep-learning": [{ title: "fast.ai — Practical Deep Learning", url: "https://course.fast.ai/" }],
  nlp: [{ title: "Hugging Face NLP Course", url: "https://huggingface.co/learn/nlp-course" }],
  mlops: [{ title: "Made With ML", url: "https://madewithml.com/" }],
  git: [{ title: "Git — Learn by doing", url: "https://learngitbranching.js.org/" }],
  linux: [{ title: "Linux Journey", url: "https://linuxjourney.com/" }],
  docker: [{ title: "Docker — Get Started", url: "https://docs.docker.com/get-started/" }],
  "ci-cd": [{ title: "GitHub Actions Docs", url: "https://docs.github.com/en/actions" }],
  "cloud-platforms": [{ title: "AWS Skill Builder (free)", url: "https://skillbuilder.aws/" }],
  communication: [{ title: "Toastmasters — speaking basics", url: "https://www.toastmasters.org/resources/public-speaking-tips" }],
  "product-thinking": [{ title: "Lenny's Newsletter", url: "https://www.lennysnewsletter.com/" }],
  "ux-research": [{ title: "Nielsen Norman Group — Research methods", url: "https://www.nngroup.com/articles/which-ux-research-methods/" }],
  agile: [{ title: "Atlassian — Agile Coach", url: "https://www.atlassian.com/agile" }],
};

export function resourceFor(skillId: string): { title: string; url: string } {
  const list = SKILL_RESOURCES[skillId];
  if (list && list.length) return list[0];
  const name = SKILL_MAP[skillId]?.name ?? skillId;
  return {
    title: `Search a beginner course for ${name}`,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(name + " beginner course")}`,
  };
}

/* ------------------------------------------------------------------ */
/* Roadmap generation (deterministic engine)                           */
/* ------------------------------------------------------------------ */

const TASK_TEMPLATES: Record<Task["type"], (skill: string) => { title: string; detail: string }> = {
  learn: (skill) => ({
    title: `Foundations of ${skill}`,
    detail: `Work through one focused course or chapter on ${skill}. Write a 5-bullet summary in your own words — if you can't, you don't know it yet.`,
  }),
  practice: (skill) => ({
    title: `${skill} drills`,
    detail: `Do 10 small exercises or rebuild 2 examples from scratch without copying. Focus on speed and correctness.`,
  }),
  build: (skill) => ({
    title: `Ship something with ${skill}`,
    detail: `Build a small, working artefact that uses ${skill}. Push it to GitHub with a short README explaining the trade-offs you hit.`,
  }),
};

function makeTask(
  careerId: string,
  phaseIdx: number,
  skillIdx: number,
  taskIdx: number,
  type: Task["type"],
  skillName: string,
  skillId: string,
  week: number
): Task {
  const tpl = TASK_TEMPLATES[type](skillName);
  return {
    id: `${careerId}-p${phaseIdx}-s${skillIdx}-t${taskIdx}`,
    title: tpl.title,
    detail: tpl.detail,
    skillId,
    type,
    week,
    xp: type === "build" ? 60 : type === "practice" ? 40 : 30,
    hours: TASK_HOURS[type],
  };
}

/** When a student already meets the bar, the plan should be proof + interviews, not more tutorials. */
function buildPortfolioRoadmap(profile: Profile, career: Career, gaps: Gap[], totalWeeks: number): Roadmap {
  const strongest = gaps.filter((g) => g.status === "strong").slice(0, 3).map((g) => g.skillId);
  const skills = strongest.length ? strongest : career.skills.slice(0, 2).map((s) => s.id);
  const projects = recommendProjects(career.id, profile).slice(0, 2);
  const half = Math.max(1, Math.round(totalWeeks / 2));

  // Every task is clamped inside its own phase's week span: a 4-week plan must not
  // schedule proof work in week 5, and a short timeline must not double-book a week.
  const proofSkills = skills.slice(0, 2);
  const proofSlotCount = proofSkills.length + 1; // + the case-study task below
  const proofWeek = (i: number) => 1 + Math.min(half - 1, Math.floor((i / proofSlotCount) * half));

  const proofTasks: Task[] = proofSkills.map((id, i) =>
    makeTask(career.id, 0, i, 0, "build", SKILL_MAP[id]?.name ?? id, id, proofWeek(i))
  );
  proofTasks.push({
    id: `${career.id}-p0-portfolio`,
    title: "Publish one project as a case study",
    detail: `Pick your strongest project (${projects[0]?.title ?? "any shipped build"}), write problem → approach → trade-off → result, and put it at the top of your résumé and portfolio.`,
    skillId: skills[0] ?? career.skills[0].id,
    type: "build",
    week: proofWeek(proofSkills.length),
    xp: 80,
    hours: 5,
  });

  const interviewStart = half + 1;
  const interviewSpan = Math.max(1, totalWeeks - half);
  const interviewWeek = (i: number) => interviewStart + Math.min(interviewSpan - 1, Math.floor((i / 3) * interviewSpan));

  const interviewTasks: Task[] = [
    {
      id: `${career.id}-p1-resume`,
      title: "Rewrite your résumé around outcomes",
      detail: "Every bullet becomes: built X using Y, which achieved Z. No responsibilities, only results. Keep it to one page.",
      skillId: skills[0] ?? career.skills[0].id,
      type: "practice",
      week: interviewWeek(0),
      xp: 50,
      hours: 3,
    },
    {
      id: `${career.id}-p1-mocks`,
      title: "Run 3 mock interviews out loud",
      detail: `Use the questions in Interview Prep for ${career.title}. Record yourself, watch it back, and fix one thing each round.`,
      skillId: "communication",
      type: "practice",
      week: interviewWeek(1),
      xp: 70,
      hours: 4,
    },
    {
      id: `${career.id}-p1-apply`,
      title: "Apply to 10 realistic roles",
      detail: "Track them in a sheet. Prioritise referrals over cold applications — one warm intro beats twenty portals.",
      skillId: "communication",
      type: "build",
      week: interviewWeek(2),
      xp: 90,
      hours: 4,
    },
  ];

  // Same budget rule as the learning plan: never schedule more hours than the student
  // actually has. Priority is proof of work, then résumé, applications, mocks, extra builds.
  const hoursPerWeek = clamp(Math.round(profile.hoursPerWeek || 8), 2, 40);
  const budgetHours = totalWeeks * hoursPerWeek;
  const priority = [
    proofTasks[proofTasks.length - 1], // case study
    interviewTasks[0], // résumé
    interviewTasks[2], // applications
    interviewTasks[1], // mocks
    ...proofTasks.slice(0, -1), // extra skill builds
  ];
  let spent = 0;
  const chosen = new Set<string>();
  for (const task of priority) {
    if (!task || spent + task.hours > budgetHours) continue;
    spent += task.hours;
    chosen.add(task.id);
  }

  const keptProof = proofTasks.filter((t) => chosen.has(t.id));
  const keptInterview = interviewTasks.filter((t) => chosen.has(t.id));
  const trimmed = keptProof.length + keptInterview.length < proofTasks.length + interviewTasks.length;

  const phases: Phase[] = [];
  if (keptProof.length) {
    phases.push({
      index: phases.length,
      title: "Portfolio proof",
      startWeek: 1,
      endWeek: keptInterview.length ? half : totalWeeks,
      focusSkills: skills,
      outcome: "One project that a recruiter can click and understand in 60 seconds.",
      milestoneProjectId: projects[0]?.id ?? null,
      tasks: keptProof,
    });
  }
  if (keptInterview.length) {
    phases.push({
      index: phases.length,
      title: "Interview readiness",
      startWeek: half + 1,
      endWeek: totalWeeks,
      focusSkills: ["communication"],
      outcome: "You can explain your work clearly and you are actually in pipelines.",
      milestoneProjectId: null,
      tasks: keptInterview,
    });
  }

  return {
    careerId: career.id,
    totalWeeks,
    hoursPerWeek,
    generatedBy: "engine",
    summary:
      `You already meet the core bar for ${career.title} (${readinessScore(profile, career)}% readiness), so this plan is not more tutorials — it is proof and interviews. Ship one case study, fix your résumé, rehearse out loud, then apply.` +
      (trimmed
        ? ` Your ${hoursPerWeek}h/week budget leaves no room for the rest, so those tasks are deliberately left out.`
        : ""),
    phases,
  };
}

export function buildRoadmap(profile: Profile, career: Career): Roadmap {
  const totalWeeks = clamp(Math.round(profile.timelineWeeks || 12), 4, 24);
  const hoursPerWeek = clamp(Math.round(profile.hoursPerWeek || 8), 2, 40);
  const budgetHours = totalWeeks * hoursPerWeek;

  const gaps = analyzeGaps(profile, career);
  const toLearn = gaps.filter((g) => g.gap > 0);

  if (toLearn.length === 0) return buildPortfolioRoadmap(profile, career, gaps, totalWeeks);

  // How many skills can we honestly cover in the available time? (~14h per skill)
  const maxSkills = clamp(Math.floor(budgetHours / 14), 1, 8);
  const focus = toLearn.slice(0, maxSkills);
  const perSkill = budgetHours / focus.length;

  // Task mix scaled to the real budget instead of a fixed 3-tasks-per-skill.
  let mix: Task["type"][];
  if (perSkill >= 16) mix = ["learn", "practice", "build"];
  else if (perSkill >= 9) mix = ["learn", "build"];
  else if (perSkill >= 5) mix = ["build"];
  else mix = ["learn"];

  const phaseCount = clamp(Math.ceil(focus.length / 2), 1, Math.min(5, totalWeeks));
  const buckets: Gap[][] = Array.from({ length: phaseCount }, () => []);
  focus.forEach((gap, i) => {
    buckets[Math.min(phaseCount - 1, Math.floor((i / focus.length) * phaseCount))].push(gap);
  });

  // Floor, not round: rounding up here used to push the last phase past the plan's end
  // (a 6-week plan with 4 phases produced a "week 7–6" phase).
  const weeksPerPhase = Math.max(1, Math.floor(totalWeeks / phaseCount));
  const phases: Phase[] = [];

  buckets.forEach((bucket, idx) => {
    if (!bucket.length) return;
    const startWeek = idx * weeksPerPhase + 1;
    const endWeek = idx === buckets.length - 1 ? totalWeeks : Math.min(totalWeeks, startWeek + weeksPerPhase - 1);
    const span = Math.max(1, endWeek - startWeek + 1);

    const tasks: Task[] = [];
    bucket.forEach((gap, skillIdx) => {
      mix.forEach((type, tIdx) => {
        const weekOffset = Math.min(span - 1, Math.floor((tIdx / mix.length) * span));
        tasks.push(
          makeTask(career.id, idx, skillIdx, tIdx, type, gap.skill.name, gap.skillId, startWeek + weekOffset)
        );
      });
    });

    const phaseSkillNames = new Set(bucket.map((b) => b.skill.name));
    const candidates = PROJECTS.filter(
      (p) => p.roles.includes(career.id) || p.stack.some((t) => phaseSkillNames.has(t))
    );
    const milestone = candidates[Math.min(idx, Math.max(0, candidates.length - 1))] ?? null;

    phases.push({
      index: idx,
      title: bucket.map((b) => b.skill.name).join(" + "),
      startWeek,
      endWeek,
      focusSkills: bucket.map((b) => b.skillId),
      outcome: `Be able to use ${bucket.map((b) => b.skill.name).join(" and ")} without hand-holding.`,
      milestoneProjectId: milestone ? milestone.id : null,
      tasks,
    });
  });

  let estimated = phases.reduce((s, p) => s + p.tasks.reduce((a, t) => a + t.hours, 0), 0);

  // If the plan leaves most of the budget unused (an advanced student with one small gap),
  // spend it on proof and interviews instead of pretending they need more tutorials.
  if (estimated < budgetHours * 0.5) {
    const proofs = recommendProjects(career.id, profile);
    const proofCandidates: Task[] = [
      {
        id: `${career.id}-proof-case`,
        title: "Publish one project as a case study",
        detail: `Write problem → approach → trade-off → result for ${proofs[0]?.title ?? "your best project"}. Put it at the top of your résumé and portfolio.`,
        skillId: career.skills[0].id,
        type: "build",
        week: 1,
        xp: 80,
        hours: 5,
      },
      {
        id: `${career.id}-proof-mocks`,
        title: "Run 3 mock interviews out loud",
        detail: `Use the question bank in Interview Prep for ${career.title}. Record yourself, watch it back, fix one thing each round.`,
        skillId: "communication",
        type: "practice",
        week: 1,
        xp: 70,
        hours: 4,
      },
      {
        id: `${career.id}-proof-apply`,
        title: "Apply to 10 realistic roles",
        detail: "Track them in a sheet. Prioritise referrals over cold applications — one warm intro beats twenty portals.",
        skillId: "communication",
        type: "build",
        week: 1,
        xp: 90,
        hours: 4,
      },
    ];

    // Only spend time that is actually left in the budget. A 2h/week learner on a
    // 12-week plan has no room for 13 extra hours of proof work, so skip what won't fit.
    let remaining = Math.max(0, budgetHours - estimated);
    const proofTasks: Task[] = [];
    for (const task of proofCandidates) {
      if (task.hours > remaining) continue;
      remaining -= task.hours;
      proofTasks.push(task);
    }

    if (proofTasks.length) {
      const last = phases[phases.length - 1];
      const lastEnd = last?.endWeek ?? 0;
      const freeWeeks = totalWeeks - lastEnd;

      if (freeWeeks >= 2) {
        // A real proof phase gets its own weeks — it never sits on top of the skill phase.
        const fromWeek = lastEnd + 1;
        proofTasks.forEach((task, i) => {
          task.week = fromWeek + Math.min(freeWeeks - 1, Math.floor((i / 3) * freeWeeks));
        });
        phases.push({
          index: phases.length,
          title: "Proof & interview readiness",
          startWeek: fromWeek,
          endWeek: totalWeeks,
          focusSkills: ["communication"],
          outcome: "Your work is visible and explainable, and you are actually in hiring pipelines.",
          milestoneProjectId: proofs[0]?.id ?? null,
          tasks: proofTasks,
        });
      } else if (last) {
        // No spare weeks (a very short plan): fold the proof tasks into the last phase
        // instead of inventing a phase that overlaps it.
        const span = Math.max(1, last.endWeek - last.startWeek + 1);
        proofTasks.forEach((task, i) => {
          task.week = last.startWeek + Math.min(span - 1, Math.floor((i / 3) * span));
        });
        last.tasks.push(...proofTasks);
      }
      estimated = phases.reduce((s, p) => s + p.tasks.reduce((a, t) => a + t.hours, 0), 0);
    }
  }

  const names = focus.slice(0, 3).map((g) => g.skill.name);
  const dropped = toLearn.length - focus.length;

  const summary =
    `A ${totalWeeks}-week plan at ~${hoursPerWeek} hrs/week (about ${budgetHours}h in total, ${estimated}h of planned work). ` +
    `You start with ${names.join(", ")} because those are the highest-leverage gaps for ${career.title} given where you are today.` +
    (dropped > 0
      ? ` ${dropped} lower-priority gap${dropped === 1 ? "" : "s"} deliberately left out — there is not enough time, and pretending otherwise would set you up to fail.`
      : "");

  return {
    careerId: career.id,
    totalWeeks,
    hoursPerWeek,
    generatedBy: "engine",
    summary,
    phases,
  };
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export function recommendProjects(careerId: string, profile: Profile): Project[] {
  const levels = Object.values(profile.skills).filter((v) => v > 0);
  const avgLevel = levels.length ? levels.reduce((a, b) => a + b, 0) / levels.length : 0;
  const target = clamp(Math.round(avgLevel * 0.7), 1, 3);

  return PROJECTS.filter((p) => p.roles.includes(careerId)).sort(
    (a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target)
  );
}

/* ------------------------------------------------------------------ */
/* Progress helpers                                                    */
/* ------------------------------------------------------------------ */

export function roadmapTaskCount(roadmap: Roadmap | null): number {
  if (!roadmap) return 0;
  return roadmap.phases.reduce((s, p) => s + p.tasks.length, 0);
}

export function completedCount(roadmap: Roadmap | null, progress: Progress): number {
  if (!roadmap) return 0;
  const ids = new Set(roadmap.phases.flatMap((p) => p.tasks.map((t) => t.id)));
  return progress.completedTasks.filter((id) => ids.has(id)).length;
}

export function currentWeek(roadmap: Roadmap | null, progress: Progress): number {
  if (!roadmap) return 1;
  const total = roadmapTaskCount(roadmap);
  if (!total) return 1;
  const ratio = completedCount(roadmap, progress) / total;
  return clamp(Math.ceil(ratio * roadmap.totalWeeks) || 1, 1, roadmap.totalWeeks);
}

export function tasksThisWeek(roadmap: Roadmap | null, progress: Progress, max = 4): Task[] {
  if (!roadmap) return [];
  const week = currentWeek(roadmap, progress);
  const all = roadmap.phases.flatMap((p) => p.tasks);
  const unfinished = all.filter((t) => !progress.completedTasks.includes(t.id));
  const thisWeek = unfinished.filter((t) => t.week <= week);
  return (thisWeek.length ? thisWeek : unfinished).slice(0, max);
}

export function streakDays(sessions: string[]): number {
  if (!sessions.length) return 0;
  const days = new Set(sessions.map((s) => s.slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 400; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // today not logged yet — a streak through yesterday is still alive
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
