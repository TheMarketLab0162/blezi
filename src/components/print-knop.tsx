"use client";

import { Printer } from "lucide-react";

export function PrintKnop() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white print:hidden">
      <Printer size={15} aria-hidden /> Afdrukken / opslaan als PDF
    </button>
  );
}
