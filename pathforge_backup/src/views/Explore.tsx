import { useMemo, useState } from "react";
import { CAREERS, SKILL_MAP } from "../data/catalog";
import { buildRoadmap, matchCareers, readinessScore } from "../lib/engine";
import type { Tab } from "../App";
import { useApp } from "../lib/store";
import { Badge, Bar, Card, SectionHeader } from "../components/ui";

export default function Explore({ go }: { go: (t: Tab) => void }) {
  const { state, setTargetCareer, setRoadmap } = useApp();
  const { profile } = state;
  const matches = useMemo(() => matchCareers(profile), [profile]);
  const [openId, setOpenId] = useState<string | null>(profile.targetCareerId);
  const [category, setCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(CAREERS.map((c) => c.category)))];
  const list = matches.filter((m) => category === "All" || m.career.category === category);
  const open = CAREERS.find((c) => c.id === openId) || null;
  const openMatch = matches.find((m) => m.career.id === openId);

  const choose = (id: string) => {
    const career = CAREERS.find((c) => c.id === id);
    if (!career) return;
    setTargetCareer(id);
    setRoadmap(buildRoadmap({ ...profile, targetCareerId: id }, career));
    go("roadmap");
  };

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader
        title="Career paths"
        subtitle="Twelve realistic tech career directions, ranked against your interests, skills and goals. These numbers update as you learn."
        right={
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                  category === c ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-2">
          {list.map((m) => {
            const active = openId === m.career.id;
            const isTarget = profile.targetCareerId === m.career.id;
            return (
              <button
                key={m.career.id}
                onClick={() => setOpenId(m.career.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  active ? "border-brand-500/50 bg-brand-500/10" : "border-white/10 bg-ink-900/60 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <span>{m.career.emoji}</span>
                      <span className="truncate">{m.career.title}</span>
                      {isTarget && <Badge tone="good">target</Badge>}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">{m.career.tagline}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-lg font-bold text-brand-300">{m.score}%</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">fit</div>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Bar value={m.score} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span>{m.career.demand} demand</span>
                  <span>·</span>
                  <span>{m.career.salary.entry}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          {open ? (
            <Card className="space-y-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-3xl">{open.emoji}</div>
                    <h2 className="h1 mt-2">{open.title}</h2>
                    <p className="mt-1 text-sm text-brand-300">{open.tagline}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-2xl font-bold text-white">{openMatch?.score ?? 0}%</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500">your fit</div>
                  </div>
                </div>
                <p className="muted mt-3">{open.description}</p>
                {openMatch?.reason && <p className="mt-2 text-xs text-brand-300">✦ {openMatch.reason}</p>}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.04] p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Entry</div>
                  <div className="mt-0.5 text-xs font-semibold text-white">{open.salary.entry}</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Mid</div>
                  <div className="mt-0.5 text-xs font-semibold text-white">{open.salary.mid}</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Demand</div>
                  <div className="mt-0.5 text-xs font-semibold text-white">{open.demand}</div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Skills that matter</h3>
                <div className="space-y-2">
                  {open.skills.map((s) => {
                    const skill = SKILL_MAP[s.id];
                    const cur = profile.skills[s.id] ?? 0;
                    return (
                      <div key={s.id}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300">
                            {skill?.name ?? s.id}
                            {s.importance === 3 && <span className="ml-1.5 text-[10px] text-brand-400">core</span>}
                          </span>
                          <span className={cur >= s.level ? "text-mint" : "text-slate-500"}>
                            {cur}/{s.level}
                          </span>
                        </div>
                        <div className="mt-1">
                          <Bar value={cur} max={s.level} tone={cur >= s.level ? "mint" : "brand"} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">A normal day</h3>
                <ul className="space-y-1.5">
                  {open.dayInLife.map((d) => (
                    <li key={d} className="flex gap-2 text-xs text-slate-400">
                      <span className="text-brand-400">▸</span>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Growth ladder</h3>
                <div className="flex flex-wrap gap-2">
                  {open.ladder.map((l) => (
                    <span key={l.title} className="chip">
                      {l.title} <span className="text-slate-500">· {l.years}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Tools you'd use</h3>
                <div className="flex flex-wrap gap-1.5">
                  {open.tools.map((t) => (
                    <span key={t} className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-slate-400">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 pt-4">
                <button className="btn-primary flex-1" onClick={() => choose(open.id)}>
                  {profile.targetCareerId === open.id ? "Rebuild my roadmap" : "Set as my goal →"}
                </button>
                {profile.targetCareerId === open.id && (
                  <Badge tone="good">Readiness {readinessScore(profile, open)}%</Badge>
                )}
              </div>
            </Card>
          ) : (
            <Card>
              <p className="muted">Select a career to see the full breakdown.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
