"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Briefing, BriefingStatus } from "@/lib/data";
import { datumLang, euro } from "@/lib/format";

const FASES: BriefingStatus[] = ["concept", "verstuurd", "in uitvoering", "opgeleverd", "geëvalueerd"];

/** Briefings als bord per status. Fase 1: nieuwe briefings leven in de browsersessie. */
export function BriefingBord({ start }: { start: Briefing[] }) {
  const [lijst, setLijst] = useState(start);
  const [open, setOpen] = useState(false);

  function verplaats(id: string, richting: 1 | -1) {
    setLijst((l) =>
      l.map((b) => {
        if (b.id !== id) return b;
        const i = FASES.indexOf(b.status) + richting;
        return i < 0 || i >= FASES.length ? b : { ...b, status: FASES[i] };
      }),
    );
  }

  function opslaan(form: FormData) {
    const s = (k: string) => String(form.get(k) ?? "").trim();
    setLijst((l) => [
      ...l,
      {
        id: `b-${Date.now()}`,
        titel: s("titel"),
        kanaal: s("kanaal"),
        doel: s("doel"),
        budget: Number(s("budget")) || 0,
        deadline: s("deadline"),
        kpi: s("kpi"),
        status: "concept",
      },
    ]);
    setOpen(false);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white"
        >
          {open ? <X size={15} aria-hidden /> : <Plus size={15} aria-hidden />}
          {open ? "Annuleren" : "Nieuwe briefing"}
        </button>
      </div>

      {open && (
        <form action={opslaan} className="mb-6 grid gap-3 rounded-xl border border-black/10 bg-surface p-4 sm:grid-cols-2">
          {[
            { naam: "titel", label: "Titel", type: "text", req: true },
            { naam: "kanaal", label: "Kanaal", type: "text", req: true },
            { naam: "doel", label: "Doel", type: "text", req: true },
            { naam: "kpi", label: "Meetbare KPI", type: "text", req: true },
            { naam: "budget", label: "Budget (€)", type: "number", req: false },
            { naam: "deadline", label: "Deadline", type: "date", req: true },
          ].map((v) => (
            <label key={v.naam} className="flex flex-col gap-1 text-xs text-ink-2">
              {v.label}
              <input name={v.naam} type={v.type} required={v.req} className="rounded-lg border border-black/15 bg-surface px-3 py-2 text-sm text-ink" />
            </label>
          ))}
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white">
              Briefing opslaan als concept
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
        {FASES.map((f) => {
          const items = lijst.filter((b) => b.status === f);
          return (
            <div key={f} className="rounded-xl bg-black/[0.03] p-3">
              <h3 className="mb-2 text-xs font-semibold capitalize text-ink-2">
                {f} · {items.length}
              </h3>
              <ul className="flex flex-col gap-2">
                {items.map((b) => (
                  <li key={b.id} className="rounded-lg border border-black/10 bg-surface p-3 text-sm">
                    <p className="font-medium">{b.titel}</p>
                    <p className="mt-1 text-xs text-ink-2">
                      {b.kanaal} · {euro(b.budget)}
                    </p>
                    <p className="text-xs text-ink-2">Doel: {b.doel}</p>
                    <p className="text-xs text-ink-2">KPI: {b.kpi}</p>
                    {b.deadline && <p className="text-xs text-ink-2">Deadline {datumLang(b.deadline)}</p>}
                    <div className="mt-2 flex gap-1">
                      <button type="button" onClick={() => verplaats(b.id, -1)} disabled={f === FASES[0]} className="rounded border border-black/10 px-2 py-0.5 text-xs disabled:opacity-30" aria-label={`${b.titel} een fase terug`}>
                        ←
                      </button>
                      <button type="button" onClick={() => verplaats(b.id, 1)} disabled={f === FASES[FASES.length - 1]} className="rounded border border-black/10 px-2 py-0.5 text-xs disabled:opacity-30" aria-label={`${b.titel} een fase verder`}>
                        →
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
