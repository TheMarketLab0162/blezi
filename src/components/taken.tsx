"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import type { Ernst, Module, Prioriteit, Signaal, Taak } from "@/lib/data";
import { datumLang } from "@/lib/format";
import { StatusLabel } from "./ui";

// Fase 1: taken die je zelf aanmaakt en afvinkt worden in de browser bewaard
// (localStorage). Met Supabase wordt dit de tabel `tasks`.

const SLEUTEL = "blezi-portal-taken-v1";
interface Opslag {
  extra: Taak[];
  klaar: string[];
}
const LEEG = '{"extra":[],"klaar":[]}';
const luisteraars = new Set<() => void>();

function lees(): string {
  try {
    return localStorage.getItem(SLEUTEL) ?? LEEG;
  } catch {
    return LEEG;
  }
}

function schrijf(o: Opslag) {
  localStorage.setItem(SLEUTEL, JSON.stringify(o));
  luisteraars.forEach((l) => l());
}

function abonneer(l: () => void) {
  luisteraars.add(l);
  const opStorage = (e: StorageEvent) => e.key === SLEUTEL && l();
  window.addEventListener("storage", opStorage);
  return () => {
    luisteraars.delete(l);
    window.removeEventListener("storage", opStorage);
  };
}

function useOpslag(): Opslag {
  const ruw = useSyncExternalStore(abonneer, lees, () => LEEG);
  return useMemo(() => {
    try {
      return JSON.parse(ruw) as Opslag;
    } catch {
      return { extra: [], klaar: [] };
    }
  }, [ruw]);
}

const prioVanErnst: Record<Ernst, Prioriteit> = { kritiek: "hoog", ernstig: "hoog", waarschuwing: "middel", goed: "laag" };

function morgen(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function SignaalLijst({ signalen }: { signalen: Signaal[] }) {
  const opslag = useOpslag();
  if (!signalen.length) {
    return <p className="text-sm text-ink-2">Geen signalen. Alles loopt volgens plan.</p>;
  }
  return (
    <ul className="divide-y divide-line">
      {signalen.map((s) => {
        const taakId = `sig-${s.id}`;
        const bestaat = opslag.extra.some((t) => t.id === taakId);
        return (
          <li key={s.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0 flex-1">
              <StatusLabel ernst={s.ernst} />
              <p className="mt-1 text-sm font-medium">{s.titel}</p>
              <p className="mt-0.5 text-xs text-ink-2">
                {s.toelichting} · Eigenaar: {s.eigenaar}
              </p>
            </div>
            <button
              type="button"
              disabled={bestaat}
              onClick={() =>
                schrijf({
                  ...opslag,
                  extra: [
                    ...opslag.extra,
                    { id: taakId, titel: s.titel, module: s.module, eigenaar: s.eigenaar, deadline: morgen(), prioriteit: prioVanErnst[s.ernst], status: "open" },
                  ],
                })
              }
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-black/10 px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 disabled:cursor-default disabled:border-transparent disabled:text-good-text disabled:hover:bg-transparent"
            >
              {bestaat ? <CheckCircle2 size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
              {bestaat ? "Taak aangemaakt" : "Maak taak"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const moduleLabel: Record<Module, string> = {
  webshop: "Webshop",
  bureau: "Bureau",
  campagnes: "Campagnes",
  crm: "CRM",
  partners: "Partners",
  verbeteren: "Verbeteren",
};

export function TakenLijst({ basis, module, vandaag }: { basis: Taak[]; module?: Module; vandaag: string }) {
  const opslag = useOpslag();
  const taken = [...opslag.extra, ...basis]
    .filter((t) => !module || t.module === module)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  function wissel(id: string) {
    const klaar = opslag.klaar.includes(id) ? opslag.klaar.filter((k) => k !== id) : [...opslag.klaar, id];
    schrijf({ ...opslag, klaar });
  }

  if (!taken.length) return <p className="text-sm text-ink-2">Geen taken.</p>;

  return (
    <ul className="divide-y divide-line">
      {taken.map((t) => {
        const klaar = opslag.klaar.includes(t.id) || t.status === "klaar";
        const telaat = !klaar && t.deadline < vandaag;
        return (
          <li key={t.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
            <input
              type="checkbox"
              checked={klaar}
              onChange={() => wissel(t.id)}
              aria-label={`${t.titel} afgerond`}
              className="mt-0.5 size-4 accent-[var(--color-brand)]"
            />
            <div className="min-w-0 flex-1">
              <p className={`text-sm ${klaar ? "text-ink-2 line-through" : ""}`}>{t.titel}</p>
              <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-ink-2">
                <span>{moduleLabel[t.module]}</span>
                <span>· {t.eigenaar}</span>
                <span>· prio {t.prioriteit}</span>
                {t.status === "wacht" && !klaar && <span>· wacht op ander</span>}
              </p>
            </div>
            <span className="shrink-0 text-xs">
              {telaat ? <StatusLabel ernst="kritiek" label={`Te laat (${datumLang(t.deadline)})`} /> : <span className="text-ink-2">{t.deadline === vandaag ? "Vandaag" : datumLang(t.deadline)}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
