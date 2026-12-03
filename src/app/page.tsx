import Link from "next/link";
import { Suspense } from "react";
import { Card, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import { StatTile } from "@/components/charts";
import { SignaalLijst, TakenLijst } from "@/components/taken";
import { PeriodePicker } from "@/components/shell";
import { LineChart } from "@/components/line-chart";
import { dagOffset, getDagcijfers, getKpis, getPartners, getSignalen, getTaken, leesPeriode } from "@/lib/data";
import { datumKort } from "@/lib/format";

export default async function Cockpit({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const periode = leesPeriode((await searchParams).periode);
  const kpis = getKpis(periode);
  const { huidig, vorig } = getDagcijfers(periode);
  const signalen = getSignalen();
  const partners = getPartners();
  const vandaag = dagOffset(0);
  const statusErnst = { "op schema": "goed", risico: "waarschuwing", achter: "kritiek" } as const;

  return (
    <>
      <PageHeader titel="Cockpit" intro="Hoe staat de shop ervoor, wat vraagt vandaag je aandacht, en wie moet wat doen?">
        <Suspense>
          <PeriodePicker />
        </Suspense>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((k) => (
          <StatTile key={k.id} kpi={k} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card titel="Aandacht vandaag" sub={`${signalen.length} signalen uit alle modules — zet ze direct om in een taak`}>
          <SignaalLijst signalen={signalen} />
        </Card>
        <Card titel="Mijn taken en deadlines" sub="Over alle modules heen, gesorteerd op deadline">
          <TakenLijst basis={getTaken()} vandaag={vandaag} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card titel="Omzet per dag" sub="Huidige periode vs. dezelfde periode ervoor (euro, incl. btw)">
          <LineChart
            titel="Omzet per dag"
            labels={huidig.map((d) => datumKort(d.datum))}
            reeksen={[
              { naam: "Deze periode", kleur: "var(--color-series-1)", waarden: huidig.map((d) => d.omzet) },
              { naam: "Vorige periode", kleur: "#a3a3a3", waarden: vorig.map((d) => d.omzet) },
            ]}
            eenheid="euro"
          />
        </Card>
        <Card titel="Externe partijen" sub="Status van lopende afspraken" actie={<Link href="/partners" className="text-xs text-ink-2 underline">Alle partners</Link>}>
          <Tabel kop={["Partij", "Status", "Op tijd"]} uitlijning={["l", "l", "r"]} compact>
            {partners.map((p) => (
              <tr key={p.id}>
                <Td>
                  <span className="font-medium">{p.naam}</span>
                  <span className="block text-xs text-ink-2">{p.rol}</span>
                </Td>
                <Td>
                  <StatusLabel ernst={statusErnst[p.status]} label={p.status} />
                </Td>
                <Td r>{p.opTijd}%</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
      </div>
    </>
  );
}
