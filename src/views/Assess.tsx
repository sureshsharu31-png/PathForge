import { useState } from "react";
import { DOMAINS, SKILLS } from "../data/catalog";
import { QUESTIONS_BY_DOMAIN, type Question } from "../data/assessment";
import { levelLabel } from "../lib/engine";
import { useApp } from "../lib/store";
import { Badge, Bar, Card, SectionHeader } from "../components/ui";

export default function Assess() {
  const { state, setSkill, recordAssessment } = useApp();
  const [domainId, setDomainId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ domain: string; correct: number; total: number; level: number } | null>(null);

  const questions: Question[] = domainId ? QUESTIONS_BY_DOMAIN[domainId] ?? [] : [];
  const current = questions[index];

  const start = (id: string) => {
    setDomainId(id);
    setIndex(0);
    setPicked(null);
    setAnswers({});
    setResult(null);
  };

  const submitAnswer = () => {
    if (picked === null || !current) return;
    const nextAnswers = { ...answers, [current.id]: picked };
    setAnswers(nextAnswers);

    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }

    const correct = questions.filter((q) => nextAnswers[q.id] === q.answer).length;
    const measured = Math.max(1, Math.min(5, 1 + correct));
    const domain = domainId!;
    const skills = SKILLS.filter((s) => s.domain === domain);

    // Blend with the student's self-rating instead of overwriting it — a 4-question
    // quiz should not wipe out a skill they genuinely already have at level 5.
    skills.forEach((s) => {
      const existing = state.profile.skills[s.id] ?? 0;
      const blended = existing > 0 ? Math.round((existing + measured) / 2) : measured;
      setSkill(s.id, blended);
    });

    recordAssessment({ domain, correct, total: questions.length, level: measured, date: new Date().toISOString() });
    setResult({ domain, correct, total: questions.length, level: measured });
  };

  /* ------------------------------ quiz ------------------------------ */
  if (domainId && !result) {
    const progressPct = (index / questions.length) * 100;
    return (
      <div className="mx-auto max-w-2xl space-y-4 fade-in">
        <div className="flex items-center justify-between">
          <button
            className="text-xs font-semibold text-slate-400 hover:text-white"
            onClick={() => {
              setDomainId(null);
              setIndex(0);
              setPicked(null);
            }}
          >
            ← Exit
          </button>
          <span className="text-xs text-slate-500">
            {DOMAINS.find((d) => d.id === domainId)?.name} · {index + 1} of {questions.length}
          </span>
        </div>
        <Bar value={progressPct} />

        <Card className="space-y-5">
          <h2 className="text-lg font-semibold leading-snug text-white">{current.prompt}</h2>
          <div className="space-y-2">
            {current.options.map((opt, i) => {
              const selected = picked === i;
              return (
                <button
                  key={opt}
                  onClick={() => setPicked(i)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                    selected
                      ? "border-brand-500/60 bg-brand-500/15 text-white"
                      : "border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]"
                  }`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-bold ${
                      selected ? "border-brand-400 bg-brand-500 text-white" : "border-white/20 text-slate-500"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button className="btn-primary" disabled={picked === null} onClick={submitAnswer}>
              {index + 1 === questions.length ? "See my result" : "Next question →"}
            </button>
          </div>
        </Card>
        <p className="text-center text-[11px] text-slate-500">Answer honestly. Guessing makes your roadmap worse, not better.</p>
      </div>
    );
  }

  /* ----------------------------- results ---------------------------- */
  if (result) {
    const domain = DOMAINS.find((d) => d.id === result.domain);
    const skills = SKILLS.filter((s) => s.domain === result.domain);
    return (
      <div className="mx-auto max-w-2xl space-y-4 fade-in">
        <Card className="space-y-4 text-center">
          <div className="text-4xl">{result.correct >= 3 ? "🎯" : result.correct >= 2 ? "📈" : "🌱"}</div>
          <h2 className="h1">Level {result.level} — {levelLabel(result.level)}</h2>
          <p className="muted">
            You got <span className="font-semibold text-white">{result.correct}</span> of {result.total} right in{" "}
            {domain?.name.toLowerCase()}. We measured <span className="font-semibold text-white">Level {result.level}</span> and
            blended it with your self-rated skills — so anything you had already marked higher is protected.
          </p>
          <div className="mx-auto max-w-md">
            <Bar value={result.level} max={5} tone={result.level >= 4 ? "mint" : "brand"} />
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {skills.map((s) => (
              <span key={s.id} className="chip">
                {/* Show the level actually stored (blended with the self-rating), not the raw quiz score. */}
                {s.name} · {levelLabel(state.profile.skills[s.id] ?? result.level)}
              </span>
            ))}
          </div>
          <div className="flex justify-center gap-2 pt-2">
            <button
              className="btn-ghost"
              onClick={() => {
                setResult(null);
                setDomainId(null);
              }}
            >
              Back to skill check
            </button>
            <button className="btn-primary" onClick={() => start(result.domain)}>
              Retake
            </button>
          </div>
        </Card>
        <p className="text-center text-xs text-slate-500">
          Tip: your levels also feed the gap analysis and roadmap. More assessments = a more accurate plan.
        </p>
      </div>
    );
  }

  /* --------------------------- domain list -------------------------- */
  const done = state.assessments.length;
  return (
    <div className="space-y-5 fade-in">
      <SectionHeader
        title="Skill check"
        subtitle="Four quick questions per area. Instead of guessing your level, PathForge measures it — then uses the result to build a plan that actually fits you."
        right={<Badge tone={done === DOMAINS.length ? "good" : "brand"}>{done}/{DOMAINS.length} areas checked</Badge>}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {DOMAINS.map((d) => {
          const res = state.assessments.find((a) => a.domain === d.id);
          const skills = SKILLS.filter((s) => s.domain === d.id);
          const known = skills.filter((s) => (state.profile.skills[s.id] ?? 0) > 0).length;
          return (
            <Card key={d.id} className="flex flex-col card-hover">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-white">{d.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{d.blurb}</p>
                </div>
                {res ? <Badge tone={res.level >= 4 ? "good" : res.level >= 3 ? "brand" : "warn"}>L{res.level}</Badge> : <Badge>{known}/{skills.length} skills</Badge>}
              </div>
              <div className="mt-3">
                <Bar value={res ? res.level : known} max={res ? 5 : skills.length} tone={res ? (res.level >= 4 ? "mint" : "brand") : "amber"} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  {res ? `${res.correct}/${res.total} correct · ${levelLabel(res.level)}` : `${QUESTIONS_BY_DOMAIN[d.id]?.length ?? 0} questions`}
                </span>
                <button className="btn-ghost !px-3 !py-1.5 !text-xs" onClick={() => start(d.id)}>
                  {res ? "Retake" : "Start check"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="border-brand-500/20 bg-brand-500/[0.06]">
        <h3 className="h2 mb-1">Why this matters</h3>
        <p className="muted">
          Most platforms ask you to self-report. Students consistently over- and under-rate themselves, which produces roadmaps that are
          either insulting or impossible. A 2-minute measured check gives a far better starting point — and every answer here changes what
          your roadmap tells you to do next.
        </p>
      </Card>
    </div>
  );
}
