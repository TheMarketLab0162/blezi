import { AlertOctagon, AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import type { Ernst } from "@/lib/data";

export function PageHeader({ titel, intro, children }: { titel: string; intro?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{titel}</h1>
        {intro && <p className="mt-1 max-w-2xl text-sm text-ink-2">{intro}</p>}
      </div>
      {children}
    </header>
  );
}

export function Card({
  titel,
  sub,
  actie,
  children,
  className = "",
}: {
  titel?: string;
  sub?: string;
  actie?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded-xl border border-black/10 bg-surface p-5 ${className}`}>
      {(titel || actie) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {titel && <h2 className="text-sm font-semibold">{titel}</h2>}
            {sub && <p className="mt-0.5 text-xs text-ink-2">{sub}</p>}
          </div>
          {actie}
        </div>
      )}
      {children}
    </section>
  );
}

const ernstStijl: Record<Ernst, { kleur: string; label: string; Icon: typeof AlertOctagon }> = {
  kritiek: { kleur: "var(--color-critical)", label: "Kritiek", Icon: AlertOctagon },
  ernstig: { kleur: "var(--color-serious)", label: "Ernstig", Icon: AlertTriangle },
  waarschuwing: { kleur: "var(--color-warning)", label: "Let op", Icon: CircleAlert },
  goed: { kleur: "var(--color-good)", label: "Goed", Icon: CheckCircle2 },
};

/** Status altijd als icoon + label, nooit alleen kleur. */
export function StatusLabel({ ernst, label }: { ernst: Ernst; label?: string }) {
  const s = ernstStijl[ernst];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
      <s.Icon aria-hidden size={14} style={{ color: s.kleur }} strokeWidth={2.5} />
      {label ?? s.label}
    </span>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-black/10 bg-page px-2 py-0.5 text-xs text-ink-2">
      {children}
    </span>
  );
}

/** Meter: vulling = waarde, spoor = lichtere stap van dezelfde tint. */
export function Meter({ waarde, max, ernst }: { waarde: number; max: number; ernst?: Ernst }) {
  const pct = Math.max(0, Math.min(100, (waarde / max) * 100));
  const kleur = ernst ? ernstStijl[ernst].kleur : "var(--color-series-1)";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "#e3eefb" }}>
      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: kleur }} />
    </div>
  );
}

export function Tabel({ kop, children, uitlijning, compact }: { kop: string[]; children: React.ReactNode; uitlijning?: ("l" | "r")[]; compact?: boolean }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className={`w-full text-sm ${compact ? "" : "min-w-[520px]"}`}>
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-2">
            {kop.map((k, i) => (
              <th key={k} className={`py-2 pr-4 font-medium ${uitlijning?.[i] === "r" ? "text-right" : ""}`}>
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, r, className = "" }: { children: React.ReactNode; r?: boolean; className?: string }) {
  return <td className={`border-b border-line py-2.5 pr-4 align-top ${r ? "text-right" : ""} ${className}`}>{children}</td>;
}

export function Delta({ waarde, hogerIsBeter = true, suffix = "" }: { waarde: number; hogerIsBeter?: boolean; suffix?: string }) {
  const goed = hogerIsBeter ? waarde >= 0 : waarde <= 0;
  const tekst = `${waarde > 0 ? "▲" : waarde < 0 ? "▼" : "•"} ${new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(waarde)}%${suffix}`;
  return (
    <span className="text-xs font-medium" style={{ color: Math.abs(waarde) < 0.5 ? "var(--color-ink-2)" : goed ? "var(--color-good-text)" : "var(--color-critical-text)" }}>
      {tekst}
    </span>
  );
}
