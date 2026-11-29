import { useEffect, useMemo, useRef, useState } from "react";
import { CAREER_MAP } from "../data/catalog";
import { analyzeGaps, readinessScore } from "../lib/engine";
import { aiMentor, offlineMentor } from "../lib/ai";
import { useApp } from "../lib/store";
import { Badge, Card, Spinner } from "../components/ui";

const SUGGESTIONS = [
  "What should I focus on this week?",
  "Which project should I build next?",
  "How do I prepare for interviews?",
  "I feel overwhelmed — where do I start?",
  "Is my target role realistic for my level?",
];

export default function Mentor() {
  const { state, addMessage } = useApp();
  const { profile, messages } = state;
  const career = profile.targetCareerId ? CAREER_MAP[profile.targetCareerId] : null;
  const gaps = useMemo(() => (career ? analyzeGaps(profile, career) : []), [profile, career]);
  const readiness = career ? readinessScore(profile, career) : 0;

  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [fellBack, setFellBack] = useState(false);
  const bottom = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, busy]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    addMessage({ role: "user", content: message });
    setBusy(true);

    const history = [...messages, { role: "user", content: message }].map((m) => ({ role: m.role, content: m.content }));
    const res = await aiMentor(history, profile, career, readiness, gaps.filter((g) => g.gap > 0).slice(0, 4).map((g) => g.skill.name));

    const reply = res?.reply || offlineMentor(message, profile, career, gaps);
    setFellBack(!res?.reply && state.aiEnabled);
    addMessage({ role: "assistant", content: reply });
    setBusy(false);
  };

  return (
    <div className="space-y-4 fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">Mentor</p>
          <h1 className="h1 mt-1">Your AI career mentor</h1>
          <p className="muted mt-1">
            It knows your profile, your gaps and your plan — so ask it the specific question, not a generic one.
          </p>
        </div>
        <Badge tone={state.aiEnabled ? "good" : "warn"}>{state.aiEnabled ? "LLM connected" : "Offline mentor mode"}</Badge>
      </div>

      {fellBack && (
        <p className="rounded-lg border border-amber/25 bg-amber/5 px-3 py-2 text-[11px] text-amber">
          The live model did not answer, so this reply came from the offline mentor. Your profile and progress are unaffected.
        </p>
      )}

      <Card className="flex h-[62vh] min-h-[420px] flex-col !p-0">
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation with your career mentor"
          className="flex-1 space-y-4 overflow-y-auto p-4"
        >
          {messages.length === 0 && (
            <div className="mx-auto max-w-lg py-6 text-center">
              <div className="text-3xl">✳</div>
              <p className="mt-2 text-sm text-slate-300">
                Hi {profile.name.split(" ")[0] || "there"}. I can see you're targeting{" "}
                <span className="font-semibold text-white">{career?.title ?? "a role you haven't picked yet"}</span>
                {career && (
                  <>
                    {" "}
                    at <span className="font-semibold text-white">{readiness}% readiness</span>
                  </>
                )}
                . What's really on your mind?
              </p>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "rounded-br-md bg-brand-500 text-white"
                    : "rounded-bl-md border border-white/10 bg-ink-850 text-slate-200"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Spinner /> thinking…
            </div>
          )}
          <div ref={bottom} />
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS.slice(0, messages.length ? 3 : 5).map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={busy}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2"
          >
            <input
              className="input !py-2.5"
              aria-label="Message your career mentor"
              placeholder="Ask about your roadmap, projects, interviews…"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
            />
            <button type="submit" className="btn-primary shrink-0" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
