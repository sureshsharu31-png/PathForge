import { useEffect, useMemo, useState } from "react";
import { CAREER_MAP, DOMAINS, PROJECTS, SKILLS } from "../data/catalog";
import { analyzeGaps, completedCount, matchCareers, readinessScore, recommendProjects, streakDays, tasksThisWeek, currentWeek } from "../lib/engine";
import type { Tab } from "../App";
import { aiInsight } from "../lib/ai";
import { useApp } from "../lib/store";
import { Badge, Bar, Card, EmptyState, Ring, Radar, Spinner } from "../components/ui";

export default function Dashboard({ go, onEdit }: { go: (t: Tab) => void; onEdit: () => void }) {
  const { state, toggleTask } = useApp();
  const { profile, progress, roadmap } = state;
  const career = profile.targetCareerId ? CAREER_MAP[profile.targetCareerId] : null;

  const gaps = useMemo(() => (career ? analyzeGaps(profile, career) : []), [profile, career]);
  const readiness = career ? readinessScore(profile, career) : 0;
  const streak = streakDays(progress.sessions);
  const week = currentWeek(roadmap, progress);
  const weekTasks = tasksThisWeek(roadmap, progress);
  const matches = useMemo(() => matchCareers(profile), [profile]);

  const [insight, setInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!career) return;
    setInsight(null);
    setInsightLoading(true);
    aiInsight(profile, career, readiness, gaps)
      .then((r) => {
        if (alive && r?.insight) setInsight(r.insight);
      })
      .finally(() => alive && setInsightLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [career?.id, readiness]);

  const engineInsight = (() => {
    if (!career) return "";
    const top = gaps.filter((g) => g.gap > 0)[0];
    if (!top) return `You cover the core of ${career.title}. Your fastest win now is a public project that proves it.`;
    return `Your biggest blocker for ${career.title} is ${top.skill.name} — you're at ${top.current}/5 and the role needs ${top.required}/5. Close that before adding anything new.`;
  })();

  const radarPoints = DOMAINS.map((d) => {
    const skills = SKILLS.filter((s) => s.domain === d.id);
    const avg = skills.reduce((sum, s) => sum + Math.min(5, profile.skills[s.id] ?? 0), 0) / Math.max(1, skills.length);
    return { label: d.name.split(" ")[0], value: avg, max: 5 };
  });

  const totalTasks = roadmap?.phases.reduce((s, p) => s + p.tasks.length, 0) ?? 0;
  const doneTasks = completedCount(roadmap, progress);
  const projects = career ? recommendProjects(career.id, profile).slice(0, 2) : PROJECTS.slice(0, 2);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-5 fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">Dashboard</p>
          <h1 className="h1 mt-1">
            {greeting}, {profile.name.split(" ")[0] || "there"} 👋
          </h1>
          <p className="muted mt-1">
            {career ? (
              <>
                Working towards <span className="font-semibold text-slate-200">{career.title}</span> · week {week} of{" "}
                {roadmap?.totalWeeks ?? profile.timelineWeeks}
              </>
            ) : (
              "Pick a career direction to unlock your personalised plan."
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={onEdit}>
            Edit profile
          </button>
          <button className="btn-ghost" onClick={() => go("explore")}>
            {career ? "Change target" : "Explore careers"}
          </button>
          <button className="btn-primary" onClick={() => go("roadmap")}>
            Open roadmap
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 flex-col items-center">
            <Ring value={readiness} label="readiness" sub={career ? career.title.split(" ")[0] : ""} />
            <span className="mt-2 text-[11px] text-slate-500">job-readiness for role</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <Badge tone="brand">{insight ? "AI insight" : "Engine insight"}</Badge>
              {insightLoading && <Spinner />}
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{insight || engineInsight}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {gaps
                .filter((g) => g.gap > 0)
                .slice(0, 3)
                .map((g) => (
                  <span key={g.skillId} className="chip">
                    {g.skill.name} · {g.current}→{g.required}
                  </span>
                ))}
              {gaps.filter((g) => g.gap > 0).length === 0 && <span className="chip !border-mint/30 !text-mint">No critical gaps</span>}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="!p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tasks done</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {doneTasks}
              <span className="text-base font-medium text-slate-500">/{totalTasks}</span>
            </div>
            <div className="mt-2">
              <Bar value={doneTasks} max={Math.max(1, totalTasks)} tone="mint" />
            </div>
          </Card>
          <Card className="!p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Streak</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {streak} <span className="text-base font-medium text-slate-500">day{streak === 1 ? "" : "s"}</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-500">{streak > 0 ? "Keep it alive — one task today." : "Log one task to start."}</div>
          </Card>
          <Card className="!p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">XP earned</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{progress.xp}</div>
            <div className="mt-2 text-[11px] text-slate-500">Level {Math.floor(progress.xp / 300) + 1}</div>
          </Card>
          <Card className="!p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Projects</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{progress.completedProjects.length}</div>
            <div className="mt-2 text-[11px] text-slate-500">portfolio pieces</div>
          </Card>
        </div>
      </div>

      {/* This week + radar */}
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="h2">This week</h2>
            <button onClick={() => go("roadmap")} className="text-xs font-semibold text-brand-300 hover:text-brand-400">
              Full plan →
            </button>
          </div>
          {weekTasks.length === 0 ? (
            <p className="muted">
              {roadmap ? "You're all caught up. Nice. Ask the AI Mentor what to do next." : "Generate your roadmap to see weekly tasks."}
            </p>
          ) : (
            <ul className="space-y-2">
              {weekTasks.map((t) => {
                const done = progress.completedTasks.includes(t.id);
                return (
                  <li
                    key={t.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                      done ? "border-mint/25 bg-mint/5" : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(t.id, t.xp)}
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[11px] transition ${
                        done ? "border-mint bg-mint text-ink-950" : "border-white/25 text-transparent hover:border-brand-400"
                      }`}
                      aria-label={done ? "Mark incomplete" : "Mark complete"}
                    >
                      ✓
                    </button>
                    <div className="min-w-0">
                      <div className={`text-sm font-medium ${done ? "text-slate-400 line-through" : "text-slate-100"}`}>{t.title}</div>
                      <div className="mt-0.5 line-clamp-2 text-xs text-slate-500">{t.detail}</div>
                      <div className="mt-1.5 flex gap-2">
                        <Badge>{t.type}</Badge>
                        <Badge tone="brand">+{t.xp} XP</Badge>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="h2 mb-1">Skill profile</h2>
          <p className="muted mb-2">Average level per domain</p>
          <div className="flex justify-center">
            <Radar points={radarPoints} size={250} />
          </div>
          <button onClick={() => go("assess")} className="btn-ghost mt-2 w-full">
            {state.assessments.length ? "Retake skill check" : "Validate with skill check"}
          </button>
        </Card>
      </div>

      {/* Gaps + projects */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="h2">Top skill gaps</h2>
            <Badge tone="warn">{gaps.filter((g) => g.gap > 0).length} to close</Badge>
          </div>
          <ul className="space-y-3">
            {gaps.slice(0, 5).map((g) => (
              <li key={g.skillId}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-200">{g.skill.name}</span>
                  <span className={`text-xs ${g.status === "strong" ? "text-mint" : g.status === "missing" ? "text-rose" : "text-amber"}`}>
                    {g.current}/{g.required}
                  </span>
                </div>
                <Bar value={g.current} max={g.required} tone={g.status === "strong" ? "mint" : "brand"} />
              </li>
            ))}
            {!gaps.length && <p className="muted">Choose a target role to see your gaps.</p>}
          </ul>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="h2">Build next</h2>
            <button onClick={() => go("projects")} className="text-xs font-semibold text-brand-300 hover:text-brand-400">
              All projects →
            </button>
          </div>
          <ul className="space-y-3">
            {projects.map((p) => (
              <li key={p.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-100">{p.title}</span>
                  <Badge tone={p.difficulty === 1 ? "good" : p.difficulty === 2 ? "warn" : "bad"}>
                    {p.difficulty === 1 ? "Beginner" : p.difficulty === 2 ? "Intermediate" : "Advanced"}
                  </Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{p.description}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Explore shortcut */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="h2">Other directions that fit you</h2>
          <button onClick={() => go("explore")} className="text-xs font-semibold text-brand-300 hover:text-brand-400">
            Compare all 12 →
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, 3).map((m) => (
            <div key={m.career.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                  {m.career.emoji} {m.career.title}
                </span>
                <span className="text-xs font-bold text-brand-300">{m.score}%</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{m.career.salary.entry} to start</p>
            </div>
          ))}
        </div>
      </Card>

      {!career && (
        <EmptyState
          title="No target role yet"
          body="Pick a direction and PathForge will generate your skill gaps, roadmap and project recommendations."
          action={
            <button className="btn-primary" onClick={() => go("explore")}>
              Explore career paths
            </button>
          }
        />
      )}
    </div>
  );
}
