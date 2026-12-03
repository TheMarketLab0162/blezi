import type { Metadata } from "next";
import { PrintKnop } from "@/components/print-knop";
import { Card, Delta, PageHeader } from "@/components/ui";
import { dagOffset, getBesluiten, getBureauCampagnes, getKpis, getSignalen, getVerbeteringen } from "@/lib/data";
import { datumLang, delta, waarde } from "@/lib/format";

export const metadata: Metadata = { title: "Weekrapport" };

export default function Weekrapport() {
  const kpis = getKpis("7d");
  const signalen = getSignalen();
  const top = [...kpis].sort((a, b) => delta(b.waarde, b.vorige) - delta(a.waarde, a.vorige));
  const besluitNodig = getBureauCampagnes().filter((c) => c.roas < c.doelRoas * 0.75);
  const doorgevoerd = getVerbeteringen().filter((v) => v.fase === "doorgevoerd" || v.fase === "in uitvoering");

  return (
    <article className="mx-auto max-w-3xl">
      <PageHeader titel="Weekrapport" intro={`Week tot en met ${datumLang(dagOffset(-1))} · automatisch samengesteld uit het portal`}>
        <PrintKnop />
      </PageHeader>

      <Card titel="Kerncijfers (7 dagen vs. week ervoor)">
        <table className="w-full text-sm">
          <tbody className="tabular">
            {kpis.map((k) => (
              <tr key={k.id} className="border-b border-line last:border-0">
                <td className="py-2">{k.label}</td>
                <td className="py-2 text-right font-semibold">{waarde(k.waarde, k.eenheid)}</td>
                <td className="w-28 py-2 text-right">
                  <Delta waarde={delta(k.waarde, k.vorige)} hogerIsBeter={k.hogerIsBeter} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Card titel="Hoogtepunten">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {top.slice(0, 2).map((k) => (
              <li key={k.id}>
                {k.label}: {waarde(k.waarde, k.eenheid)} ({delta(k.waarde, k.vorige) >= 0 ? "+" : ""}
                {delta(k.waarde, k.vorige).toFixed(1).replace(".", ",")}%)
              </li>
            ))}
            {doorgevoerd.map((v) => (
              <li key={v.id}>Verbetering {v.fase}: {v.titel}</li>
            ))}
          </ul>
        </Card>
        <Card titel="Risico's">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {signalen
              .filter((s) => s.ernst === "kritiek" || s.ernst === "ernstig")
              .map((s) => (
                <li key={s.id}>{s.titel}</li>
              ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Card titel="Besluit nodig van de eigenaar">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {besluitNodig.map((c) => (
              <li key={c.naam}>
                {c.naam} ({c.kanaal}): ROAS {c.roas.toFixed(1).replace(".", ",")} bij doel {c.doelRoas.toFixed(1).replace(".", ",")}. Stoppen, verlagen of nieuwe creatives?
              </li>
            ))}
          </ul>
        </Card>
        <Card titel="Recente besluiten">
          <ul className="space-y-1.5 text-sm">
            {getBesluiten().map((b) => (
              <li key={b.besluit}>
                <span className="text-ink-2">{datumLang(b.datum)}</span> — {b.besluit}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </article>
  );
}
