"use client";

import { useState } from "react";
import type { ChecklistItem } from "@/lib/data";

/** Fase 1: lokale status. Later: tabel `daily_checklists` met historie per dag. */
export function Checklist({ items }: { items: ChecklistItem[] }) {
  const [gedaan, setGedaan] = useState(() => new Set(items.filter((i) => i.gedaan).map((i) => i.id)));
  const klaar = gedaan.size;
  return (
    <div>
      <p className="mb-3 text-xs text-ink-2">
        {klaar} van {items.length} gedaan
      </p>
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full" style={{ background: "#e3eefb" }}>
        <div className="h-full rounded-full bg-series-1" style={{ width: `${(klaar / items.length) * 100}%` }} />
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((i) => (
          <li key={i.id}>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--color-brand)]"
                checked={gedaan.has(i.id)}
                onChange={() =>
                  setGedaan((s) => {
                    const n = new Set(s);
                    if (n.has(i.id)) n.delete(i.id);
                    else n.add(i.id);
                    return n;
                  })
                }
              />
              <span className={gedaan.has(i.id) ? "text-ink-2 line-through" : ""}>{i.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
