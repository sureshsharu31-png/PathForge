import { SKILL_MAP, type Career } from "../data/catalog";
import type { Gap, Profile, Roadmap, Task } from "./engine";

export type AIStatus = { ai: boolean; provider: string | null; model: string | null };

const TIMEOUT_MS = 30_000;

async function post<T>(path: string, body: unknown): Promise<T | null> {
  // Never let a hung model leave the UI spinning forever mid-demo.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`/api/ai/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.ok === false) return null;
    return data as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkAI(): Promise<AIStatus> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6_000);
  try {
    const res = await fetch("/api/ai/health", { signal: controller.signal });
    if (!res.ok) return { ai: false, provider: null, model: null };
    return (await res.json()) as AIStatus;
  } catch {
    return { ai: false, provider: null, model: null };
  } finally {
    clearTimeout(timer);
  }
}

export type AIRoadmap = {
  summary: string;
  phases: {
    title: string;
    startWeek: number;
    endWeek: number;
    focusSkills: string[];
    outcome: string;
    tasks: { title: string; detail: string; skillId: string; type: string; week: number; xp: number }[];
  }[];
};

export async function aiRoadmap(profile: Profile, career: Career, gaps: Gap[], availableSkills: string[]) {
  return post<{ roadmap: AIRoadmap; provider: string }>("roadmap", {
    profile,
    career: { title: career.title, tagline: career.tagline },
    gaps: gaps.map((g) => ({ skillId: g.skillId, current: g.current, required: g.required })),
    availableSkills,
  });
}

export async function aiMentor(
  messages: { role: string; content: string }[],
  profile: Profile,
  career: Career | null,
  readiness: number,
  gapNames: string[]
) {
  return post<{ reply: string }>("mentor", {
    messages,
    profile,
    career: { title: career?.title ?? "" },
    readiness,
    gapNames,
  });
}

export async function aiInsight(profile: Profile, career: Career, readiness: number, gaps: Gap[]) {
  return post<{ insight: string }>("insight", {
    profile,
    career: { title: career.title },
    readiness,
    gaps: gaps.map((g) => ({
      skill: { name: g.skill.name },
      current: g.current,
      required: g.required,
      gap: g.gap,
      status: g.status,
    })),
  });
}

/**
 * Merge an AI roadmap into our typed shape. Model output is untrusted data:
 * phases are clamped into the timeline and cannot overlap, unknown skill ids are
 * replaced, duplicate tasks dropped, tasks are capped to the stated hours budget,
 * and every phase keeps at least one build task. Anything unusable falls back.
 */
export function mergeAIRoadmap(raw: AIRoadmap, career: Career, fallback: Roadmap): Roadmap {
  const input = raw && Array.isArray(raw.phases) ? raw.phases : [];
  if (!input.length) return fallback;

  const totalWeeks = Math.max(1, Math.round(Number(fallback.totalWeeks) || 12));
  const hoursPerWeek = Math.max(1, Math.round(Number(fallback.hoursPerWeek) || 8));
  const careerSkill = career.skills[0]?.id ?? "communication";
  const isSkill = (id: unknown): id is string => typeof id === "string" && Boolean(SKILL_MAP[id]);
  const clean = (value: unknown, max: number) =>
    String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const hoursFor = (type: string) => (type === "build" ? 6 : type === "practice" ? 2 : 3);
  const xpFor = (type: string) => (type === "build" ? 60 : type === "practice" ? 40 : 30);

  const ordered = input
    .filter((phase) => phase && Array.isArray(phase.tasks) && phase.tasks.length > 0)
    .slice(0, 6)
    .sort((a, b) => (Number(a.startWeek) || 0) - (Number(b.startWeek) || 0));

  // Tile the timeline across the phases instead of letting the first one swallow it.
  // Each phase gets at least one week, phases stay in order and never overlap.
  const phases: Roadmap["phases"] = [];
  const usable = ordered.slice(0, Math.min(5, totalWeeks));
  let cursor = 1;

  usable.forEach((phase, phaseIndex) => {
    const remaining = usable.length - phaseIndex - 1;
    const rawStart = Math.round(Number(phase.startWeek) || 1);
    const rawEnd = Math.round(Number(phase.endWeek) || rawStart);
    const requested = Math.max(1, rawEnd - rawStart + 1);
    const room = Math.max(1, totalWeeks - cursor - remaining);
    const length =
      phaseIndex === usable.length - 1 ? Math.max(1, totalWeeks - cursor + 1) : Math.min(requested, room);
    const startWeek = cursor;
    const endWeek = Math.min(totalWeeks, startWeek + length - 1);

    const focusSkills = (Array.isArray(phase.focusSkills) ? phase.focusSkills : [])
      .filter(isSkill)
      .slice(0, 3);
    const phaseSkill = focusSkills[0] ?? careerSkill;

    const seen = new Set<string>();
    const tasks: Task[] = [];

    phase.tasks.slice(0, 10).forEach((task, taskIdx) => {
      const title = clean(task?.title, 90);
      if (!title) return;
      const key = `${title.toLowerCase()}@${Math.round(Number(task?.week) || startWeek)}`;
      if (seen.has(key)) return;
      seen.add(key);

      const rawType = String(task?.type ?? "");
      const type = (rawType === "build" || rawType === "practice" ? rawType : "learn") as Task["type"];
      const week = Math.min(endWeek, Math.max(startWeek, Math.round(Number(task?.week) || startWeek)));
      const rawXp = Number(task?.xp);

      tasks.push({
        id: `${career.id}-ai-p${phases.length}-t${taskIdx}`,
        title,
        detail: clean(task?.detail, 320),
        skillId: isSkill(task?.skillId) ? task.skillId : phaseSkill,
        type,
        week,
        xp: Number.isFinite(rawXp) ? Math.min(120, Math.max(10, Math.round(rawXp))) : xpFor(type),
        hours: hoursFor(type),
      });
    });

    if (!tasks.length) return;

    // Enforce the student's time budget per phase. Learn/practice tasks are dropped
    // first; the build that produces evidence is always kept.
    const budget = Math.max(1, (endWeek - startWeek + 1) * hoursPerWeek);
    const cost = () => tasks.reduce((sum, task) => sum + task.hours, 0);
    for (const droppable of ["learn", "practice"] as const) {
      while (cost() > budget) {
        const index = tasks.map((task) => task.type).lastIndexOf(droppable);
        if (index === -1) break;
        tasks.splice(index, 1);
      }
    }

    if (!tasks.some((task) => task.type === "build")) {
      const name = SKILL_MAP[phaseSkill]?.name ?? phaseSkill;
      tasks.push({
        id: `${career.id}-ai-p${phases.length}-t${tasks.length}`,
        title: `Ship a small build with ${name}`,
        detail: `Build one working artefact that uses ${name}, push it to GitHub, then write a three-line README explaining what was hard and what you would change.`,
        skillId: phaseSkill,
        type: "build",
        week: endWeek,
        xp: 60,
        hours: 6,
      });
    }

    phases.push({
      index: phases.length,
      title: clean(phase.title, 80) || `Phase ${phases.length + 1}`,
      startWeek,
      endWeek,
      focusSkills: focusSkills.length ? focusSkills : [phaseSkill],
      outcome: clean(phase.outcome, 240),
      milestoneProjectId:
        fallback.phases[phases.length]?.milestoneProjectId ?? fallback.phases[0]?.milestoneProjectId ?? null,
      tasks,
    });
    cursor = endWeek + 1;
  });

  if (!phases.length) return fallback;

  // The plan must end on the student's timeline, never early or late.
  phases[phases.length - 1].endWeek = totalWeeks;
  phases.forEach((phase) => {
    phase.tasks.forEach((task) => {
      task.week = Math.min(phase.endWeek, Math.max(phase.startWeek, task.week));
    });
  });

  return {
    careerId: career.id,
    totalWeeks,
    hoursPerWeek: fallback.hoursPerWeek,
    generatedBy: "ai",
    summary: clean(raw.summary, 400) || fallback.summary,
    phases,
  };
}

/* ------------------------------------------------------------------ */
/* Offline mentor — keeps the chat useful with no API key              */
/* ------------------------------------------------------------------ */

export function offlineMentor(
  message: string,
  profile: Profile,
  career: Career | null,
  gaps: Gap[]
): string {
  const text = message.toLowerCase();
  const role = career?.title || "your target role";
  const topGaps = gaps.filter((g) => g.gap > 0).slice(0, 3);
  const gapList = topGaps.map((g) => `${g.skill.name} (you're at ${g.current}/5, need ${g.required}/5)`).join(", ");

  if (/realistic|good enough|readiness|ready for|my level|chances/.test(text)) {
    const open = gaps.filter((g) => g.gap > 0);
    if (!career) return `Pick a target role in Careers first — then I can answer that against the role's actual requirements instead of guessing.`;
    if (!open.length) {
      return `Honestly: yes. Your measured skills already cover every core requirement for ${role}, so the bottleneck is evidence, not knowledge. At ${profile.hoursPerWeek}h/week, spend the next ${Math.min(6, profile.timelineWeeks)} weeks shipping two deployed projects and one written case study, then apply. More tutorials will not move you.`;
    }
    return `Honestly: yes, with a condition. ${open.length} gap${open.length === 1 ? "" : "s"} separate you from ${role}, and ${open[0].skill.name} matters most (you are at ${open[0].current}/5, the role needs ${open[0].required}/5). At ${profile.hoursPerWeek}h/week over ${profile.timelineWeeks} weeks you have roughly ${profile.hoursPerWeek * profile.timelineWeeks} hours — enough if you drop the low-priority gaps and finish one public project. The roadmap already makes that trade-off for you.`;
  }
  if (/roadmap|plan|week|schedule|order|focus/.test(text)) {
    const first = gaps.filter((g) => g.gap > 0)[0];
    return `Your roadmap is built around ${role} and your ${profile.hoursPerWeek}h/week budget. Start at week 1 and do not skip ahead to the build tasks before the practice ones — that is where most people stall. This week: ${first ? `close ground on ${first.skill.name} (${first.current}/5 → ${first.required}/5)` : "ship one public project"} in two ${Math.max(1, Math.round(profile.hoursPerWeek / 2))}-hour sessions. Your first three priorities are ${gapList || "depth plus one public project"}. If a week slips, cut tasks, don't extend the plan.`;
  }
  if (/project|portfolio|build|github/.test(text)) {
    return `For ${role}, two finished projects beat six half-built ones. Open the Projects tab and pick one at your level, then push it with a README that explains your decisions, not just your stack. The README is what actually gets read in a portfolio review.`;
  }
  if (/interview|job|resume|hire|intern/.test(text)) {
    return `For ${role} interviews: drill the fundamentals you already use, then rehearse explaining one project out loud in 90 seconds — problem, approach, trade-off, result. Recruiters remember the story far longer than the stack list. The Interview Prep tab has the usual rounds and questions per role.`;
  }
  if (/stuck|overwhelm|tired|lost|motivat|confus/.test(text)) {
    return `Pick one task for today, nothing else: ${topGaps[0] ? `spend 45 focused minutes on ${topGaps[0].skill.name}` : "open your roadmap and complete the next task"}. Momentum beats planning when you feel stuck. Write down one sentence about what you learned and stop — that is a win.`;
  }
  if (/skill|learn|language|framework/.test(text)) {
    return `You do not need more languages — you need depth in the ones ${role} actually uses. Right now your gaps are ${gapList || "minimal, so concentrate on portfolio proof"}. Learn one thing by building, not by watching: pick a task in the roadmap with type "build".`;
  }
  if (/salary|package|money/.test(text)) {
    return career
      ? `${career.title} typically starts around ${career.salary.entry} and reaches ${career.salary.mid} mid-career in India. The fastest lever is not the role, it is proof: two deployed projects plus an internship push you to the top of the entry band.`
      : `Tell me a role in the Explore tab and I will give you the salary band and what moves you up within it.`;
  }
  return `Here's what I'd focus on for ${role}: (1) close your top gap — ${topGaps[0]?.skill.name || "portfolio depth"}; (2) ship one public project this month; (3) write a two-line summary of what you learned after each session. Ask me about the roadmap, projects, interviews or feeling stuck and I'll go deeper.`;
}
