import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_PROFILE, EMPTY_PROGRESS, type Profile, type Progress, type Roadmap } from "./engine";

export type AssessmentResult = {
  domain: string;
  correct: number;
  total: number;
  level: number;
  date: string;
};

export type Message = { role: "user" | "assistant"; content: string };

export type AppState = {
  profile: Profile;
  progress: Progress;
  roadmap: Roadmap | null;
  assessments: AssessmentResult[];
  messages: Message[];
  aiEnabled: boolean;
};

const STORAGE_KEY = "pathforge.state.v1";

const INITIAL: AppState = {
  profile: EMPTY_PROFILE,
  progress: EMPTY_PROGRESS,
  roadmap: null,
  assessments: [],
  messages: [],
  aiEnabled: false,
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL,
      ...parsed,
      profile: { ...EMPTY_PROFILE, ...(parsed.profile || {}) },
      progress: { ...EMPTY_PROGRESS, ...(parsed.progress || {}) },
    };
  } catch {
    return INITIAL;
  }
}

type Ctx = {
  state: AppState;
  saveProfile: (p: Partial<Profile>) => void;
  setSkill: (id: string, level: number) => void;
  saveSkills: (skills: Record<string, number>) => void;
  setTargetCareer: (id: string | null) => void;
  setRoadmap: (r: Roadmap | null) => void;
  toggleTask: (taskId: string, xp: number) => void;
  completeProject: (projectId: string) => void;
  recordAssessment: (r: AssessmentResult) => void;
  addMessage: (m: Message) => void;
  setMessages: (m: Message[]) => void;
  setAiEnabled: (v: boolean) => void;
  reset: () => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => (typeof window === "undefined" ? INITIAL : load()));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked — app still works in memory */
    }
  }, [state]);

  const touch = (): string[] => {
    const today = new Date().toISOString();
    return [today];
  };

  const value = useMemo<Ctx>(
    () => ({
      state,
      saveProfile: (p) =>
        setState((s) => ({ ...s, profile: { ...s.profile, ...p }, progress: { ...s.progress, sessions: [...new Set([...s.progress.sessions, ...touch()])] } })),
      setSkill: (id, level) =>
        setState((s) => ({ ...s, profile: { ...s.profile, skills: { ...s.profile.skills, [id]: level } } })),
      saveSkills: (skills) =>
        setState((s) => ({ ...s, profile: { ...s.profile, skills: { ...skills } } })),
      setTargetCareer: (id) =>
        setState((s) => ({ ...s, profile: { ...s.profile, targetCareerId: id }, roadmap: s.profile.targetCareerId === id ? s.roadmap : null })),
      // A new plan invalidates old task progress — otherwise the progress bar counts
      // tasks that no longer exist and can exceed 100%.
      setRoadmap: (r) =>
        setState((s) => {
          if (!r) return { ...s, roadmap: null };
          const ids = new Set(r.phases.flatMap((p) => p.tasks.map((t) => t.id)));
          return {
            ...s,
            roadmap: r,
            progress: { ...s.progress, completedTasks: s.progress.completedTasks.filter((id) => ids.has(id)) },
          };
        }),
      toggleTask: (taskId, xp) =>
        setState((s) => {
          const done = s.progress.completedTasks.includes(taskId);
          const completedTasks = done
            ? s.progress.completedTasks.filter((t) => t !== taskId)
            : [...s.progress.completedTasks, taskId];
          return {
            ...s,
            progress: {
              ...s.progress,
              completedTasks,
              xp: Math.max(0, s.progress.xp + (done ? -xp : xp)),
              sessions: done ? s.progress.sessions : [...s.progress.sessions, new Date().toISOString()],
            },
          };
        }),
      completeProject: (projectId) =>
        setState((s) => {
          const done = s.progress.completedProjects.includes(projectId);
          return {
            ...s,
            progress: {
              ...s.progress,
              completedProjects: done
                ? s.progress.completedProjects.filter((p) => p !== projectId)
                : [...s.progress.completedProjects, projectId],
              xp: Math.max(0, s.progress.xp + (done ? -150 : 150)),
              sessions: done ? s.progress.sessions : [...s.progress.sessions, new Date().toISOString()],
            },
          };
        }),
      recordAssessment: (r) => setState((s) => ({ ...s, assessments: [...s.assessments.filter((a) => a.domain !== r.domain), r] })),
      addMessage: (m) => setState((s) => ({ ...s, messages: [...s.messages, m] })),
      setMessages: (m) => setState((s) => ({ ...s, messages: m })),
      setAiEnabled: (v) => setState((s) => ({ ...s, aiEnabled: v })),
      reset: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(INITIAL);
      },
    }),
    [state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
