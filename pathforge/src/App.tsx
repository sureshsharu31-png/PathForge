import { useEffect, useState } from "react";
import { useApp } from "./lib/store";
import { checkAI } from "./lib/ai";
import Onboarding from "./views/Onboarding";
import Dashboard from "./views/Dashboard";
import Explore from "./views/Explore";
import Assess from "./views/Assess";
import RoadmapView from "./views/RoadmapView";
import Projects from "./views/Projects";
import Interview from "./views/Interview";
import Mentor from "./views/Mentor";

export type Tab = "dashboard" | "explore" | "assess" | "roadmap" | "projects" | "interview" | "mentor";

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "◈" },
  { id: "explore", label: "Careers", icon: "◎" },
  { id: "assess", label: "Skill Check", icon: "◇" },
  { id: "roadmap", label: "Roadmap", icon: "▤" },
  { id: "projects", label: "Projects", icon: "▢" },
  { id: "interview", label: "Interview", icon: "✦" },
  { id: "mentor", label: "AI Mentor", icon: "✳" },
];

export default function App() {
  const { state, reset, setAiEnabled } = useApp();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [editing, setEditing] = useState(false);
  const [ai, setAi] = useState<{ ok: boolean; provider: string | null }>({ ok: false, provider: null });

  useEffect(() => {
    let alive = true;
    checkAI().then((s) => {
      if (!alive) return;
      setAi({ ok: s.ai, provider: s.provider });
      setAiEnabled(s.ai);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (editing) {
    return (
      <Onboarding
        editMode
        onDone={() => {
          setEditing(false);
          setTab("dashboard");
        }}
      />
    );
  }

  if (!state.profile.onboarded) {
    return <Onboarding onDone={() => setTab("dashboard")} />;
  }

  return (
    <div className="min-h-screen md:flex">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {/* Sidebar */}
      <aside className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/85 backdrop-blur md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <button onClick={() => setTab("dashboard")} className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-400 font-display text-lg font-bold text-ink-950">
              P
            </span>
            <span className="text-left">
              <span className="block font-display text-base font-bold leading-tight text-white">PathForge</span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">Career OS</span>
            </span>
          </button>
          <div className="md:hidden">
            <span className={`chip ${ai.ok ? "!border-mint/30 !text-mint" : ""}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${ai.ok ? "bg-mint" : "bg-slate-500"}`} />
              {ai.ok ? "AI live" : "Engine"}
            </span>
          </div>
        </div>

        <nav
          aria-label="Main"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:gap-1 md:overflow-visible md:px-3 md:pb-0"
        >
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition md:w-full ${
                tab === item.id
                  ? "bg-brand-500/15 text-white ring-1 ring-inset ring-brand-500/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <span className={`text-base ${tab === item.id ? "text-brand-300" : "text-slate-500"}`}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden px-4 py-4 md:block md:absolute md:bottom-0 md:w-full">
          <div className="card p-3">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-500/20 font-semibold text-brand-300">
                {(state.profile.name || "S").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{state.profile.name || "Student"}</div>
                <div className="truncate text-[11px] text-slate-500">{state.profile.year || "Learner"}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px]">
              <span className={ai.ok ? "text-mint" : "text-slate-500"}>
                {ai.ok ? `AI: ${ai.provider}` : "Built-in engine"}
              </span>
              <button onClick={() => setEditing(true)} className="text-slate-400 hover:text-white">
                Edit
              </button>
              <button
                onClick={() => {
                  if (confirm("Reset your profile, roadmap and progress? This cannot be undone.")) reset();
                }}
                className="text-slate-500 underline-offset-2 hover:text-rose hover:underline"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-8">
          {tab === "dashboard" && <Dashboard go={setTab} onEdit={() => setEditing(true)} />}
          {tab === "explore" && <Explore go={setTab} />}
          {tab === "assess" && <Assess />}
          {tab === "roadmap" && <RoadmapView go={setTab} />}
          {tab === "projects" && <Projects />}
          {tab === "interview" && <Interview go={setTab} />}
          {tab === "mentor" && <Mentor />}
        </div>
      </main>
    </div>
  );
}
