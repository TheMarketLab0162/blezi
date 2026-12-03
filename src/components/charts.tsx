import type { Kpi } from "@/lib/data";
import { delta, waarde as fmt } from "@/lib/format";
import { Delta } from "./ui";

/** Kleine trendlijn: de-emphasis grijs, laatste punt in accent. */
export function Sparkline({ punten, hoogte = 28 }: { punten: number[]; hoogte?: number }) {
  const b = 120;
  if (punten.length < 2) return null;
  const min = Math.min(...punten);
  const max = Math.max(...punten);
  const schaal = (v: number) => hoogte - 3 - ((v - min) / (max - min || 1)) * (hoogte - 6);
  const stap = b / (punten.length - 1);
  const d = punten.map((p, i) => `${i ? "L" : "M"}${(i * stap).toFixed(1)},${schaal(p).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${b} ${hoogte}`} className="h-7 w-full" preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="none" stroke="#a3a3a3" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={b} cy={schaal(punten[punten.length - 1])} r={2.5} fill="var(--color-series-1)" />
    </svg>
  );
}

export function StatTile({ kpi }: { kpi: Kpi }) {
  const d = delta(kpi.waarde, kpi.vorige);
  const doelGehaald = kpi.doel === undefined ? undefined : kpi.hogerIsBeter ? kpi.waarde >= kpi.doel : kpi.waarde <= kpi.doel;
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-black/10 bg-surface p-4">
      <span className="text-xs text-ink-2">{kpi.label}</span>
      <span className="text-2xl font-semibold tracking-tight">{fmt(kpi.waarde, kpi.eenheid, true)}</span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <Delta waarde={d} hogerIsBeter={kpi.hogerIsBeter} />
        <span className="text-xs text-ink-2">vs. vorige periode</span>
      </div>
      {kpi.doel !== undefined && (
        <span className="text-xs text-ink-2">
          Doel {fmt(kpi.doel, kpi.eenheid, true)} · {doelGehaald ? "gehaald" : "niet gehaald"}
        </span>
      )}
      <div className="mt-1">
        <Sparkline punten={kpi.trend} />
      </div>
    </div>
  );
}

/** Horizontale balken met waarde aan het eind. Eén reeks, dus geen legenda. */
export function BarList({
  items,
  format,
  kleur = "var(--color-series-1)",
}: {
  items: { label: string; waarde: number; sub?: string }[];
  format: (n: number) => string;
  kleur?: string;
}) {
  const max = Math.max(...items.map((i) => i.waarde), 1);
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((i) => (
        <li key={i.label} className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3 text-sm sm:grid-cols-[minmax(0,13rem)_1fr]">
          <span className="truncate text-ink" title={i.label}>
            {i.label}
          </span>
          <span className="flex items-center gap-2" title={`${i.label}: ${format(i.waarde)}${i.sub ? ` · ${i.sub}` : ""}`}>
            <span
              className="h-3 rounded-r-[4px]"
              style={{ width: `${Math.max(1, (i.waarde / max) * 100) * 0.75}%`, background: kleur }}
            />
            <span className="tabular shrink-0 text-xs text-ink">
              {format(i.waarde)}
              {i.sub && <span className="text-ink-2"> · {i.sub}</span>}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Funnel: ordinale stappen, uitval per stap als tekst. */
export function Funnel({ stappen }: { stappen: { stap: string; aantal: number }[] }) {
  const max = stappen[0]?.aantal || 1;
  return (
    <ol className="flex flex-col gap-3">
      {stappen.map((s, i) => {
        const vorige = i > 0 ? stappen[i - 1].aantal : undefined;
        const door = vorige ? (s.aantal / vorige) * 100 : 100;
        return (
          <li key={s.stap} className="text-sm">
            <div className="mb-1 flex justify-between gap-2">
              <span>{s.stap}</span>
              <span className="tabular text-ink-2">
                <span className="text-ink">{new Intl.NumberFormat("nl-NL").format(s.aantal)}</span>
                {vorige !== undefined && <> · {door.toFixed(1).replace(".", ",")}% door</>}
              </span>
            </div>
            <div className="h-3 w-full rounded-r-[4px] bg-page">
              <div className="h-3 rounded-r-[4px]" style={{ width: `${Math.max(0.8, (s.aantal / max) * 100)}%`, background: "var(--color-series-1)" }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
