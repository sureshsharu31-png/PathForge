import React from "react";

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

export function SectionHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="h1">{title}</h2>
        {subtitle && <p className="muted mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "good" | "warn" | "bad" | "brand" }) {
  const tones: Record<string, string> = {
    default: "border-white/10 bg-white/5 text-slate-300",
    good: "border-mint/30 bg-mint/10 text-mint",
    warn: "border-amber/30 bg-amber/10 text-amber",
    bad: "border-rose/30 bg-rose/10 text-rose",
    brand: "border-brand-400/30 bg-brand-500/15 text-brand-300",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Bar({ value, max = 100, tone = "brand" }: { value: number; max?: number; tone?: "brand" | "mint" | "amber" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const colors: Record<string, string> = {
    brand: "from-brand-500 to-brand-300",
    mint: "from-emerald-500 to-mint",
    amber: "from-amber-500 to-amber",
  };
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full bg-gradient-to-r ${colors[tone]} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Ring({
  value,
  size = 132,
  stroke = 10,
  label,
  sub,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sub?: string;
}) {
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold text-white">{Math.round(value)}%</span>
        {label && <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>}
        {sub && <span className="mt-0.5 text-[10px] text-slate-500">{sub}</span>}
      </div>
    </div>
  );
}

export type RadarPoint = { label: string; value: number; max?: number };

export function Radar({ points, size = 260 }: { points: RadarPoint[]; size?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 34;
  const n = points.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;

  const pt = (i: number, ratio: number) => {
    const a = angle(i);
    return [cx + Math.cos(a) * r * ratio, cy + Math.sin(a) * r * ratio] as const;
  };

  const poly = points
    .map((p, i) => {
      const ratio = Math.max(0.04, Math.min(1, p.value / (p.max ?? 5)));
      const [x, y] = pt(i, ratio);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={size} height={size} className="overflow-visible">
      {[0.25, 0.5, 0.75, 1].map((ring) => (
        <polygon
          key={ring}
          points={points.map((_, i) => pt(i, ring).join(",")).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
        />
      ))}
      {points.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.06)" />;
      })}
      <polygon points={poly} fill="rgba(99,102,241,0.28)" stroke="#818cf8" strokeWidth={2} />
      {points.map((p, i) => {
        const ratio = Math.max(0.04, Math.min(1, p.value / (p.max ?? 5)));
        const [x, y] = pt(i, ratio);
        return <circle key={i} cx={x} cy={y} r={3} fill="#a5b4fc" />;
      })}
      {points.map((p, i) => {
        const [x, y] = pt(i, 1.19);
        const anchor = Math.abs(x - cx) < 6 ? "middle" : x > cx ? "start" : "end";
        return (
          <text key={p.label} x={x} y={y} fontSize={9} fill="#94a3b8" textAnchor={anchor} dominantBaseline="middle">
            {p.label.length > 16 ? p.label.slice(0, 15) + "…" : p.label}
          </text>
        );
      })}
    </svg>
  );
}

export function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="card p-4">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-1 font-display text-2xl font-bold text-white">{value}</div>
      {note && <div className="mt-0.5 text-xs text-slate-500">{note}</div>}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 p-10 text-center">
      <div className="text-3xl">🧭</div>
      <h3 className="h2">{title}</h3>
      <p className="muted max-w-md">{body}</p>
      {action}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white ${className}`}
    />
  );
}
