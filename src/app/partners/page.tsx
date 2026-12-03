import type { Metadata } from "next";
import { Card, Meter, PageHeader, Pill, StatusLabel, Td, Tabel } from "@/components/ui";
import { dagOffset, getPartnerOpdrachten, getPartners } from "@/lib/data";
import { datumLang, euro } from "@/lib/format";

export const metadata: Metadata = { title: "Partners" };

const statusErnst = { "op schema": "goed", risico: "waarschuwing", achter: "kritiek" } as const;
const taakLabel = { open: "Open", bezig: "Bezig", wacht: "Wacht", klaar: "Klaar" } as const;

export default function Partners() {
  const partners = getPartners();
  const opdrachten = getPartnerOpdrachten();
  const vandaag = dagOffset(0);
  const budget = partners.reduce((t, p) => t + p.budgetMaand, 0);
  const besteed = partners.reduce((t, p) => t + p.besteedMaand, 0);

  return (
    <>
      <PageHeader titel="Partners" intro="Leveranciers, freelancers en externe partners aansturen." />

      <Card titel="Partnerregister en scorecard" sub="Op tijd, kwaliteit en budget deze maand">
        <Tabel kop={["Partner", "Soort", "Status", "Op tijd", "Kwaliteit", "Budget deze maand", "Open facturen"]} uitlijning={["l", "l", "l", "r", "r", "l", "r"]}>
          {partners.map((p) => (
            <tr key={p.id}>
              <Td>
                <span className="font-medium">{p.naam}</span>
                <span className="block text-xs text-ink-2">
                  {p.rol} · via {p.contact}
                </span>
              </Td>
              <Td>
                <Pill>{p.soort}</Pill>
              </Td>
              <Td>
                <StatusLabel ernst={statusErnst[p.status]} label={p.status} />
              </Td>
              <Td r>{p.opTijd}%</Td>
              <Td r>{p.kwaliteit.toFixed(1).replace(".", ",")} / 5</Td>
              <Td className="min-w-44">
                <div className="mb-1 flex justify-between text-xs">
                  <span>{euro(p.besteedMaand)}</span>
                  <span className="text-ink-2">van {euro(p.budgetMaand)}</span>
                </div>
                <Meter waarde={p.besteedMaand} max={p.budgetMaand} ernst={p.besteedMaand > p.budgetMaand ? "kritiek" : undefined} />
              </Td>
              <Td r>{p.openFacturen}</Td>
            </tr>
          ))}
        </Tabel>
        <p className="mt-4 text-sm">
          Totaal deze maand: <span className="font-semibold">{euro(besteed)}</span> van {euro(budget)} besteed.
        </p>
      </Card>

      <div className="mt-6">
        <Card titel="Lopende opdrachten" sub="Wie moet wat opleveren, en wanneer">
          <Tabel kop={["Opdracht", "Partner", "Deadline", "Budget", "Status"]} uitlijning={["l", "l", "l", "r", "l"]}>
            {[...opdrachten]
              .sort((a, b) => a.deadline.localeCompare(b.deadline))
              .map((o) => {
                const telaat = o.deadline < vandaag && o.status !== "klaar";
                return (
                  <tr key={o.opdracht}>
                    <Td className="font-medium">{o.opdracht}</Td>
                    <Td>{o.partner}</Td>
                    <Td className="whitespace-nowrap">{telaat ? <StatusLabel ernst="kritiek" label={`Te laat (${datumLang(o.deadline)})`} /> : datumLang(o.deadline)}</Td>
                    <Td r>{euro(o.budget)}</Td>
                    <Td>{taakLabel[o.status]}</Td>
                  </tr>
                );
              })}
          </Tabel>
        </Card>
      </div>
    </>
  );
}
