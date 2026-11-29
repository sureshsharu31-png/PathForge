import type { Career } from "../data/catalog";
import type { Gap, Profile, Roadmap } from "./engine";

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

/** Merge an AI roadmap into our typed shape, falling back on bad data. */
export function mergeAIRoadmap(raw: AIRoadmap, career: Career, fallback: Roadmap): Roadmap {
  if (!raw || !Array.isArray(raw.phases) || raw.phases.length === 0) return fallback;

  const phases = raw.phases
    .filter((p) => Array.isArray(p.tasks) && p.tasks.length > 0)
    .map((p, idx) => {
      const tasks = p.tasks.slice(0, 10).map((t, tIdx) => {
        const type = (["learn", "practice", "build"].includes(String(t.type)) ? t.type : "learn") as
          | "learn"
          | "practice"
          | "build";
        return {
          id: `${career.id}-ai-p${idx}-t${tIdx}`,
          title: String(t.title || "Untitled task"),
          detail: String(t.detail || ""),
          skillId: String(t.skillId || p.focusSkills?.[0] || career.skills[0].id),
          type,
          week: Number.isFinite(Number(t.week)) ? Number(t.week) : Number(p.startWeek) || 1,
          xp: Number.isFinite(Number(t.xp)) ? Number(t.xp) : 30,
          hours: type === "build" ? 6 : type === "practice" ? 2 : 3,
        };
      });

      return {
        index: idx,
        title: String(p.title || `Phase ${idx + 1}`),
        startWeek: Number(p.startWeek) || 1,
        endWeek: Number(p.endWeek) || Number(p.startWeek) || 1,
        focusSkills: Array.isArray(p.focusSkills) ? p.focusSkills.map(String) : [],
        outcome: String(p.outcome || ""),
        milestoneProjectId: fallback.phases[idx]?.milestoneProjectId ?? null,
        tasks,
      };
    });

  if (!phases.length) return fallback;

  return {
    careerId: career.id,
    totalWeeks: Number(fallback.totalWeeks) || 12,
    hoursPerWeek: fallback.hoursPerWeek,
    generatedBy: "ai",
    summary: String(raw.summary || fallback.summary),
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

  if (/roadmap|plan|week|schedule|order/.test(text)) {
    return `Your roadmap is built around ${role} and your ${profile.hoursPerWeek}h/week budget. Start at week 1 and do not skip ahead to the build tasks before the practice ones — that is where most people stall. Your first three priorities are ${gapList || "depth plus one public project"}. If a week slips, cut tasks, don't extend the plan.`;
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
