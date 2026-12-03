"use client";

import { useEffect, useRef, useState } from "react";
import { euro, getal, procent } from "@/lib/format";

export interface Reeks {
  naam: string;
  kleur: string;
  waarden: number[];
}

/**
 * Lijngrafiek met crosshair en tooltip die alle reeksen op die X toont.
 * Eén y-as; een tabelweergave staat altijd in de DOM voor schermlezers.
 */
export function LineChart({
  labels,
  reeksen,
  eenheid,
  hoogte = 220,
  titel,
}: {
  labels: string[];
  reeksen: Reeks[];
  eenheid: "euro" | "aantal" | "procent";
  hoogte?: number;
  titel: string;
}) {
  const format = (n: number) => (eenheid === "euro" ? euro(n, { compact: true }) : eenheid === "procent" ? procent(n) : getal(n, { compact: true }));
  const ref = useRef<HTMLDivElement>(null);
  const [breedte, setBreedte] = useState(640);
  const [actief, setActief] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBreedte(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const links = 52;
  const rechts = 12;
  const boven = 10;
  const onder = 26;
  const w = breedte - links - rechts;
  const h = hoogte - boven - onder;

  const alles = reeksen.flatMap((r) => r.waarden);
  const ruweMax = Math.max(...alles, 1);
  const ticks = niceTicks(0, ruweMax, 4);
  const max = ticks[ticks.length - 1];
  const n = labels.length;
  const x = (i: number) => links + (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => boven + h - (v / max) * h;

  const labelStap = Math.ceil(n / Math.max(2, Math.floor(w / 70)));

  function zoek(clientX: number) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const rel = clientX - rect.left - links;
    const i = Math.round((rel / w) * (n - 1));
    setActief(Math.max(0, Math.min(n - 1, i)));
  }

  return (
    <div>
      {reeksen.length > 1 && (
        <ul className="mb-3 flex flex-wrap gap-4 text-xs text-ink-2" aria-hidden>
          {reeksen.map((r) => (
            <li key={r.naam} className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded" style={{ background: r.kleur }} />
              {r.naam}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={ref}
        className="relative select-none"
        style={{ height: hoogte }}
        onPointerMove={(e) => zoek(e.clientX)}
        onPointerLeave={() => setActief(null)}
        tabIndex={0}
        role="img"
        aria-label={titel}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setActief((a) => Math.min(n - 1, (a ?? -1) + 1));
          if (e.key === "ArrowLeft") setActief((a) => Math.max(0, (a ?? n) - 1));
        }}
        onBlur={() => setActief(null)}
      >
        <svg width={breedte} height={hoogte} className="block overflow-visible">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={links} x2={links + w} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--color-axis)" : "var(--color-line)"} strokeWidth={1} />
              <text x={links - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-2 text-[11px] tabular">
                {format(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) =>
            i % labelStap === 0 ? (
              <text key={l + i} x={x(i)} y={hoogte - 6} textAnchor="middle" className="fill-ink-2 text-[11px]">
                {l}
              </text>
            ) : null,
          )}
          {reeksen.map((r, ri) => {
            const d = r.waarden.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
            return (
              <g key={r.naam}>
                {ri === 0 && (
                  <path d={`${d} L${x(r.waarden.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={r.kleur} opacity={0.1} />
                )}
                <path d={d} fill="none" stroke={r.kleur} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}
          {actief !== null && (
            <g>
              <line x1={x(actief)} x2={x(actief)} y1={boven} y2={boven + h} stroke="var(--color-axis)" strokeWidth={1} />
              {reeksen.map((r) => (
                <circle key={r.naam} cx={x(actief)} cy={y(r.waarden[actief])} r={4} fill={r.kleur} stroke="#fff" strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
        {actief !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 min-w-36 rounded-lg border border-black/10 bg-surface px-3 py-2 text-xs shadow-lg"
            style={{ left: Math.min(x(actief) + 12, breedte - 160) }}
          >
            <div className="mb-1 text-ink-2">{labels[actief]}</div>
            {reeksen.map((r) => (
              <div key={r.naam} className="flex items-center gap-2">
                <span className="inline-block h-0.5 w-3 rounded" style={{ background: r.kleur }} />
                <span className="tabular font-semibold text-ink">{format(r.waarden[actief])}</span>
                <span className="text-ink-2">{r.naam}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <table className="sr-only">
        <caption>{titel}</caption>
        <thead>
          <tr>
            <th>Datum</th>
            {reeksen.map((r) => (
              <th key={r.naam}>{r.naam}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l + i}>
              <td>{l}</td>
              {reeksen.map((r) => (
                <td key={r.naam}>{format(r.waarden[i])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function niceTicks(min: number, max: number, aantal: number): number[] {
  const ruw = (max - min) / aantal;
  const macht = Math.pow(10, Math.floor(Math.log10(ruw)));
  const f = ruw / macht;
  const stap = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * macht;
  const ticks: number[] = [];
  for (let t = 0; t <= max + stap * 0.001; t += stap) ticks.push(Math.round(t * 1000) / 1000);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + stap);
  return ticks;
}
