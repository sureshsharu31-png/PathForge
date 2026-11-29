import { useMemo, useState } from "react";
import { CAREER_MAP, PROJECTS } from "../data/catalog";
import { recommendProjects } from "../lib/engine";
import { useApp } from "../lib/store";
import { Badge, Card, SectionHeader } from "../components/ui";

const DIFF_LABEL = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" } as const;

export default function Projects() {
  const { state, completeProject } = useApp();
  const { profile, progress } = state;
  const career = profile.targetCareerId ? CAREER_MAP[profile.targetCareerId] : null;
  const [onlyMyRole, setOnlyMyRole] = useState(Boolean(career));
  const [diff, setDiff] = useState<0 | 1 | 2 | 3>(0);
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => {
    let base = career && onlyMyRole ? recommendProjects(career.id, profile) : PROJECTS;
    if (diff) base = base.filter((p) => p.difficulty === diff);
    return base;
  }, [career, onlyMyRole, diff, profile]);

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader
        title="Portfolio projects"
        subtitle="A certificate proves you attended. A deployed project proves you can build. Pick something at your level and finish it properly."
        right={
          <div className="flex flex-wrap gap-1.5">
            {career && (
              <button
                onClick={() => setOnlyMyRole((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                  onlyMyRole ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                For {career.title.split(" ")[0]}
              </button>
            )}
            {([0, 1, 2, 3] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDiff(d)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                  diff === d ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                }`}
              >
                {d === 0 ? "All levels" : DIFF_LABEL[d]}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((p) => {
          const done = progress.completedProjects.includes(p.id);
          const open = openId === p.id;
          return (
            <Card key={p.id} className={`flex flex-col transition ${done ? "border-mint/30 bg-mint/[0.04]" : "card-hover"}`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-snug text-white">{p.title}</h3>
                <Badge tone={p.difficulty === 1 ? "good" : p.difficulty === 2 ? "warn" : "bad"}>{DIFF_LABEL[p.difficulty]}</Badge>
              </div>
              <p className="muted mt-1.5">{p.description}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span key={s} className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-slate-400">
                    {s}
                  </span>
                ))}
              </div>

              <button onClick={() => setOpenId(open ? null : p.id)} className="mt-3 self-start text-xs font-semibold text-brand-300 hover:text-brand-400">
                {open ? "Hide details −" : "What you'll build +"}
              </button>

              {open && (
                <div className="mt-3 space-y-3 border-t border-white/10 pt-3 fade-in">
                  <div>
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Core features</div>
                    <ul className="space-y-1">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2 text-xs text-slate-400">
                          <span className="text-brand-400">▸</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Stretch goal</div>
                    <p className="text-xs text-slate-400">{p.stretch}</p>
                  </div>
                  <div className="text-[11px] text-slate-500">Estimated effort: {p.hours}</div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-[11px] text-slate-500">{p.roles.map((r) => CAREER_MAP[r]?.title).filter(Boolean).slice(0, 2).join(" · ")}</span>
                <button
                  onClick={() => completeProject(p.id)}
                  className={`text-xs font-semibold ${done ? "text-mint" : "text-slate-400 hover:text-white"}`}
                >
                  {done ? "✓ Completed" : "Mark complete"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {list.length === 0 && (
        <Card>
          <p className="muted">No projects at this level for this filter. Try "All levels".</p>
        </Card>
      )}

      <Card className="border-brand-500/20 bg-brand-500/[0.06]">
        <h3 className="h2 mb-1">The 3-project portfolio rule</h3>
        <p className="muted">
          Recruiters skim. Two to three finished, deployed projects with a README that explains your trade-offs will beat ten tutorial clones.
          For every project here: deploy it, write a 10-line README (problem, stack, what was hard, what you'd change), and add the live link to
          your résumé.
        </p>
      </Card>
    </div>
  );
}
