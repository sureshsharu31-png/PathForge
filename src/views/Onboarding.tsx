import { useMemo, useState } from "react";
import { CAREER_MAP, DOMAINS, INTERESTS, SKILLS } from "../data/catalog";
import { buildRoadmap, levelLabel, matchCareers } from "../lib/engine";
import type { Profile } from "../lib/engine";
import { useApp } from "../lib/store";
import { Bar } from "../components/ui";

const EDUCATION = [
  "B.Tech / B.E. — Computer Science",
  "B.Tech / B.E. — IT / ECE / other branch",
  "BCA / B.Sc — Computer Science",
  "B.Sc — Maths / Statistics",
  "MCA / M.Tech",
  "Diploma / Polytechnic",
  "Other / self-taught",
];

const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduated", "Working professional"];

export default function Onboarding({ onDone, editMode = false }: { onDone: () => void; editMode?: boolean }) {
  const { state, saveProfile, saveSkills, setTargetCareer, setRoadmap } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name);
  const [education, setEducation] = useState(state.profile.education || EDUCATION[0]);
  const [year, setYear] = useState(state.profile.year || YEARS[1]);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [goalText, setGoalText] = useState(state.profile.goalText);
  const [hours, setHours] = useState(state.profile.hoursPerWeek);
  const [weeks, setWeeks] = useState(state.profile.timelineWeeks);
  const [careerId, setCareerId] = useState<string | null>(state.profile.targetCareerId);
  // Skills are staged locally so "Cancel" in edit mode cannot silently change the profile.
  const [skills, setLocalSkills] = useState<Record<string, number>>(state.profile.skills);

  // Includes the staged skills: role recommendations must reflect what the student
  // just selected, not the (possibly empty) skills still saved in the store.
  const draft: Profile = useMemo(
    () => ({ ...state.profile, name, education, year, interests, goalText, skills, hoursPerWeek: hours, timelineWeeks: weeks }),
    [state.profile, name, education, year, interests, goalText, skills, hours, weeks]
  );

  const matches = useMemo(() => matchCareers(draft).slice(0, 4), [draft]);
  const skillCount = Object.values(skills).filter((v) => v > 0).length;

  const toggleInterest = (i: string) =>
    setInterests((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));

  const cycleSkill = (id: string) => {
    setLocalSkills((cur) => {
      const level = cur[id] ?? 0;
      const next = level === 0 ? 1 : level <= 1 ? 3 : level <= 3 ? 5 : 0;
      return { ...cur, [id]: next };
    });
  };

  const steps = ["About you", "Interests", "Your skills", "Your goal"];

  const finish = () => {
    const finalProfile: Profile = {
      ...state.profile,
      name: name.trim() || "Student",
      education,
      year,
      interests,
      goalText,
      skills,
      hoursPerWeek: hours,
      timelineWeeks: weeks,
      targetCareerId: careerId,
      onboarded: true,
    };

    saveProfile({
      name: finalProfile.name,
      education,
      year,
      interests,
      goalText,
      hoursPerWeek: hours,
      timelineWeeks: weeks,
      onboarded: true,
    });
    saveSkills(skills);
    setTargetCareer(careerId);

    // Rebuild whenever the profile changes, so an edited timeline or skill level is
    // reflected in the plan immediately instead of leaving a stale roadmap behind.
    const career = careerId ? CAREER_MAP[careerId] : null;
    setRoadmap(career ? buildRoadmap(finalProfile, career) : null);
    onDone();
  };

  const canNext = step === 0 ? name.trim().length > 0 : step === 1 ? interests.length > 0 : true;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:px-6">
      <header className="mb-8 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-400 font-display text-xl font-bold text-ink-950">
          P
        </span>
        <div>
          <div className="font-display text-lg font-bold text-white">PathForge</div>
          <div className="text-[11px] uppercase tracking-widest text-slate-500">
            {editMode ? "Edit profile" : "Your AI career companion"}
          </div>
        </div>
        {editMode && (
          <button onClick={onDone} className="ml-auto text-xs font-semibold text-slate-400 hover:text-white">
            Cancel
          </button>
        )}
      </header>

      <div className="mb-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                i <= step ? "bg-brand-500 text-white" : "bg-white/10 text-slate-500"
              }`}
            >
              {i < step ? "✓" : i + 1}
            </div>
            <span className={`hidden text-xs font-medium sm:block ${i <= step ? "text-slate-200" : "text-slate-500"}`}>{s}</span>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${i < step ? "bg-brand-500/60" : "bg-white/10"}`} />}
          </div>
        ))}
      </div>

      <div className="card flex-1 p-6 sm:p-8">
        {step === 0 && (
          <div className="fade-in space-y-5">
            <div>
              <h1 className="h1">Let's start with you</h1>
              <p className="muted mt-1">PathForge uses this to tailor everything — careers, gaps and your plan.</p>
            </div>
            <div>
              <label className="label">Your name</label>
              <input
                className="input"
                placeholder="e.g. Aditi Sharma"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="label">What are you studying?</label>
              <select className="input" value={education} onChange={(e) => setEducation(e.target.value)}>
                {EDUCATION.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Where are you right now?</label>
              <div className="flex flex-wrap gap-2">
                {YEARS.map((y) => (
                  <button
                    key={y}
                    onClick={() => setYear(y)}
                    className={`rounded-xl border px-3 py-2 text-sm transition ${
                      year === y
                        ? "border-brand-500/60 bg-brand-500/15 text-white"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="fade-in space-y-5">
            <div>
              <h1 className="h1">What genuinely interests you?</h1>
              <p className="muted mt-1">Pick everything that sounds fun — not just what sounds employable. Choose at least one.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className={`rounded-xl border px-3.5 py-2 text-sm transition ${
                    interests.includes(i)
                      ? "border-brand-500/60 bg-brand-500/15 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {interests.includes(i) ? "✓ " : ""}
                  {i}
                </button>
              ))}
            </div>
            <div>
              <label className="label mt-2">In one line, what do you want to be doing in 2 years? (optional)</label>
              <input
                className="input"
                placeholder="e.g. building AI products, or honestly — I have no idea yet"
                maxLength={160}
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
              />
              <p className="mt-2 text-xs text-slate-500">"I don't know yet" is a completely valid answer. We'll find options for you.</p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in space-y-5">
            <div>
              <h1 className="h1">What do you already know?</h1>
              <p className="muted mt-1">
                Tap a skill to set your level: once = beginner, twice = comfortable, three times = advanced. Don't over-rate — an honest
                baseline makes your gap analysis useful.
              </p>
            </div>
            <div className="space-y-4">
              {DOMAINS.map((d) => {
                const domainSkills = SKILLS.filter((s) => s.domain === d.id);
                const picked = domainSkills.filter((s) => (skills[s.id] ?? 0) > 0).length;
                return (
                  <div key={d.id}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{d.name}</span>
                      <span className="text-[11px] text-slate-500">
                        {picked}/{domainSkills.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {domainSkills.map((s) => {
                        const lvl = skills[s.id] ?? 0;
                        return (
                          <button
                            key={s.id}
                            onClick={() => cycleSkill(s.id)}
                            aria-pressed={lvl > 0}
                            className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                              lvl === 0
                                ? "border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/10"
                                : lvl <= 1
                                  ? "border-amber/40 bg-amber/10 text-amber"
                                  : lvl <= 3
                                    ? "border-brand-400/40 bg-brand-500/15 text-brand-300"
                                    : "border-mint/40 bg-mint/10 text-mint"
                            }`}
                          >
                            {s.name}
                            {lvl > 0 && <span className="ml-1.5 opacity-70">{levelLabel(lvl)}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              {skillCount} skill{skillCount === 1 ? "" : "s"} selected. You can run the in-app skill assessment later to validate this.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="fade-in space-y-6">
            <div>
              <h1 className="h1">Where do you want to go?</h1>
              <p className="muted mt-1">Based on your interests and skills, these fit you best. Pick one — or leave it and explore later.</p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {matches.map((m) => (
                <button
                  key={m.career.id}
                  onClick={() => setCareerId(m.career.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    careerId === m.career.id
                      ? "border-brand-500/60 bg-brand-500/10"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      {m.career.emoji} {m.career.title}
                    </span>
                    <span className="text-xs font-bold text-brand-300">{m.score}%</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{m.reason}</div>
                </button>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="hours-per-week">
                  Hours per week you can realistically study
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="hours-per-week"
                    type="range"
                    min={2}
                    max={30}
                    step={1}
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full accent-brand-500"
                  />
                  <span className="w-16 shrink-0 text-right font-display font-bold text-white">{hours}h</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Be honest. A 30h plan you abandon is worse than a 6h plan you finish.</p>
              </div>
              <div>
                <label className="label" htmlFor="timeline-weeks">
                  Timeline to become job-ready
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="timeline-weeks"
                    type="range"
                    min={4}
                    max={24}
                    step={1}
                    value={weeks}
                    onChange={(e) => setWeeks(Number(e.target.value))}
                    className="w-full accent-brand-500"
                  />
                  <span className="w-16 shrink-0 text-right font-display font-bold text-white">{weeks}w</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Most students need 12–16 weeks to be interview-ready.</p>
              </div>
            </div>

            <div className="rounded-xl border border-brand-500/20 bg-brand-500/5 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Estimated effort</span>
                <span className="text-brand-300">{hours * weeks} hours total</span>
              </div>
              <Bar value={Math.min(100, (hours * weeks) / 3)} />
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          className="btn-ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          style={{ visibility: step === 0 ? "hidden" : "visible" }}
        >
          Back
        </button>
        {step < 3 ? (
          <button className="btn-primary" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
            Continue →
          </button>
        ) : (
          <button className="btn-primary" onClick={finish}>
            {editMode ? "Save changes" : "Build my career plan ✦"}
          </button>
        )}
      </div>
    </div>
  );
}
