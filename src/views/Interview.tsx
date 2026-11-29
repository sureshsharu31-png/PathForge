import { useState } from "react";
import { CAREER_MAP } from "../data/catalog";
import { INTERVIEW_PREP } from "../data/catalog";
import type { Tab } from "../App";
import { useApp } from "../lib/store";
import { Badge, Card, EmptyState, SectionHeader } from "../components/ui";

export default function Interview({ go }: { go: (t: Tab) => void }) {
  const { state } = useApp();
  const career = state.profile.targetCareerId ? CAREER_MAP[state.profile.targetCareerId] : null;
  const prep = career ? INTERVIEW_PREP[career.id] : null;
  const [openQ, setOpenQ] = useState<string | null>(null);

  if (!career || !prep) {
    return (
      <EmptyState
        title="Interview prep needs a target role"
        body="Pick a career path and this page fills with the exact interview rounds, questions and free resources for that role."
        action={
          <button className="btn-primary" onClick={() => go("explore")}>
            Choose a career
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-5 fade-in">
      <SectionHeader
        title={`Interview prep · ${career.title}`}
        subtitle="What actually happens in the hiring loop for this role, the questions that come up, and where to learn the answers for free."
        right={<Badge tone="brand">{prep.rounds.length} rounds</Badge>}
      />

      <Card>
        <h2 className="h2 mb-4">The hiring loop</h2>
        <div className="relative space-y-4 border-l border-white/10 pl-5">
          {prep.rounds.map((r, i) => (
            <div key={r.name} className="relative">
              <span className="absolute -left-[26px] top-1 grid h-3 w-3 place-items-center rounded-full bg-brand-500 ring-4 ring-ink-900" />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-white">
                  {i + 1}. {r.name}
                </span>
                <Badge>{i === 0 ? "screen" : i === prep.rounds.length - 1 ? "final" : "technical"}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">{r.focus}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="h2 mb-3">Questions you will be asked</h2>
          <ul className="space-y-2">
            {prep.questions.map((q) => {
              const open = openQ === q.q;
              return (
                <li key={q.q} className="rounded-xl border border-white/10 bg-white/[0.02]">
                  <button
                    onClick={() => setOpenQ(open ? null : q.q)}
                    className="flex w-full items-start justify-between gap-3 p-3 text-left"
                  >
                    <span className="text-sm font-medium text-slate-100">{q.q}</span>
                    <span className={`shrink-0 text-slate-500 transition ${open ? "rotate-45" : ""}`}>+</span>
                  </button>
                  {open && (
                    <div className="border-t border-white/5 px-3 py-2.5 fade-in">
                      <p className="text-xs leading-relaxed text-slate-400">
                        <span className="font-semibold text-brand-300">How to answer: </span>
                        {q.hint}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="h2 mb-3">Free resources</h2>
            <ul className="space-y-2">
              {prep.resources.map((r) => (
                <li key={r.url}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-slate-200 transition hover:border-brand-500/40 hover:bg-brand-500/[0.08]"
                  >
                    <span className="truncate">{r.title}</span>
                    <span className="ml-2 shrink-0 text-brand-300">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-amber/20 bg-amber/[0.05]">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber">⚡ 20-minute rehearsal</h3>
            <p className="muted">
              Pick one question above, answer it out loud in 90 seconds while recording on your phone. Watch it back. You will immediately see
              three things to fix: filler words, missing structure, and no concrete example. Repeat daily for a week — this alone moves most
              candidates up a band.
            </p>
          </Card>

          <Card>
            <h3 className="mb-1 text-sm font-semibold text-white">Résumé line formula</h3>
            <p className="muted">
              <span className="font-mono text-[11px] text-brand-300">Built X using Y, which achieved Z.</span>
              <br />
              Example: "Built a RAG study assistant using Python and FAISS, cutting answer lookup time from 4 minutes to 20 seconds."
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
