import type { Metadata } from "next";
import { Suspense } from "react";
import { BarList, Funnel, StatTile } from "@/components/charts";
import { LineChart } from "@/components/line-chart";
import { PeriodePicker } from "@/components/shell";
import { Checklist } from "@/components/checklist";
import { TakenLijst } from "@/components/taken";
import { Card, Delta, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import {
  dagOffset,
  getChecklist,
  getDagcijfers,
  getFunnel,
  getGezondheid,
  getKanalen,
  getKpis,
  getProducten,
  getRetourredenen,
  getSeo,
  getTaken,
  leesPeriode,
} from "@/lib/data";
import { datumKort, delta, euro, getal, procent } from "@/lib/format";

export const metadata: Metadata = { title: "Webshop" };

export default async function Webshop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const periode = leesPeriode((await searchParams).periode);
  const kpis = getKpis(periode).filter((k) => ["omzet", "orders", "conversie", "aov"].includes(k.id));
  const { huidig } = getDagcijfers(periode);
  const kanalen = getKanalen(periode);
  const producten = getProducten();
  const seo = getSeo(periode);
  const retouren = getRetourredenen();
  const totaalRetour = retouren.reduce((t, r) => t + r.aantal, 0);

  return (
    <>
      <PageHeader titel="Webshop" intro="Dagelijkse e-commerce coördineren en de prestaties van de webshop bewaken.">
        <Suspense>
          <PeriodePicker />
        </Suspense>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((k) => (
          <StatTile key={k.id} kpi={k} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Bezoekers per dag" sub="Alle kanalen">
          <LineChart
            titel="Bezoekers per dag"
            labels={huidig.map((d) => datumKort(d.datum))}
            reeksen={[{ naam: "Bezoekers", kleur: "var(--color-series-1)", waarden: huidig.map((d) => d.bezoekers) }]}
            eenheid="aantal"
          />
        </Card>
        <Card titel="Conversieratio per dag" sub="Orders ÷ bezoekers, in procenten">
          <LineChart
            titel="Conversieratio per dag"
            labels={huidig.map((d) => datumKort(d.datum))}
            reeksen={[{ naam: "Conversie", kleur: "var(--color-series-1)", waarden: huidig.map((d) => (d.orders / d.bezoekers) * 100) }]}
            eenheid="procent"
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Conversiefunnel" sub="Van sessie tot order, met doorstroom per stap">
          <Funnel stappen={getFunnel(periode)} />
        </Card>
        <Card titel="Omzet per kanaal" sub="Toegeschreven omzet (last click)">
          <BarList
            items={[...kanalen].sort((a, b) => b.omzet - a.omzet).map((k) => ({ label: k.kanaal, waarde: k.omzet, sub: `${getal(k.orders)} orders` }))}
            format={(n) => euro(n, { compact: true })}
          />
          <div className="mt-5">
            <Tabel kop={["Kanaal", "Sessies", "Conversie", "Spend", "ROAS"]} uitlijning={["l", "r", "r", "r", "r"]}>
              {kanalen.map((k) => (
                <tr key={k.kanaal}>
                  <Td>{k.kanaal}</Td>
                  <Td r>{getal(k.sessies)}</Td>
                  <Td r>{procent((k.orders / k.sessies) * 100)}</Td>
                  <Td r>{k.spend ? euro(k.spend) : "—"}</Td>
                  <Td r>{k.spend ? (k.omzet / k.spend).toFixed(1).replace(".", ",") : "—"}</Td>
                </tr>
              ))}
            </Tabel>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card titel="Producten" sub="Omzet, voorraad en trend t.o.v. vorige periode">
          <Tabel kop={["Product", "Omzet", "Stuks", "Conversie", "Trend", "Voorraad"]} uitlijning={["l", "r", "r", "r", "r", "l"]}>
            {producten.map((p) => (
              <tr key={p.sku}>
                <Td>
                  <span className="font-medium">{p.naam}</span>
                  <span className="block text-xs text-ink-2">{p.sku}</span>
                </Td>
                <Td r>{euro(p.omzet)}</Td>
                <Td r>{getal(p.stuks)}</Td>
                <Td r>{procent(p.conversie)}</Td>
                <Td r>
                  <Delta waarde={p.trend} />
                </Td>
                <Td>
                  {p.voorraad < 15 ? (
                    <StatusLabel ernst="kritiek" label={`${p.voorraad} st. — bijna op`} />
                  ) : p.voorraad < 50 ? (
                    <StatusLabel ernst="waarschuwing" label={`${p.voorraad} st.`} />
                  ) : (
                    <span className="text-xs">{p.voorraad} st.</span>
                  )}
                </Td>
              </tr>
            ))}
          </Tabel>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card titel="Technische gezondheid">
          <ul className="flex flex-col gap-3">
            {getGezondheid().map((g) => (
              <li key={g.label} className="flex items-start justify-between gap-3 text-sm">
                <div>
                  <p>{g.label}</p>
                  <p className="text-xs text-ink-2">{g.uitleg}</p>
                </div>
                <div className="text-right">
                  <p className="tabular font-semibold">{g.waarde}</p>
                  <StatusLabel ernst={g.status} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card titel="Vindbaarheid (Search Console)" sub="Organisch verkeer uit Google">
          <dl className="mb-4 grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-xs text-ink-2">Klikken</dt>
              <dd className="font-semibold">{getal(seo.klikken)}</dd>
              <dd><Delta waarde={delta(seo.klikken, seo.klikkenVorig)} /></dd>
            </div>
            <div>
              <dt className="text-xs text-ink-2">Vertoningen</dt>
              <dd className="font-semibold">{getal(seo.vertoningen, { compact: true })}</dd>
              <dd><Delta waarde={delta(seo.vertoningen, seo.vertoningenVorig)} /></dd>
            </div>
            <div>
              <dt className="text-xs text-ink-2">Gem. positie</dt>
              <dd className="font-semibold">{seo.positie.toFixed(1).replace(".", ",")}</dd>
              <dd><Delta waarde={delta(seo.positie, seo.positieVorig)} hogerIsBeter={false} /></dd>
            </div>
          </dl>
          <Tabel kop={["Zoekterm", "Klikken", "Positie"]} uitlijning={["l", "r", "r"]} compact>
            {seo.topZoektermen.map((z) => (
              <tr key={z.term}>
                <Td>{z.term}</Td>
                <Td r>{getal(z.klikken)}</Td>
                <Td r>{z.positie.toFixed(1).replace(".", ",")}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
        <Card titel="Retouren" sub={`${totaalRetour} retouren, naar reden`}>
          <BarList items={retouren.map((r) => ({ label: r.reden, waarde: r.aantal }))} format={(n) => getal(n)} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Dagelijkse checklist" sub="Wordt elke dag opnieuw afgevinkt">
          <Checklist items={getChecklist()} />
        </Card>
        <Card titel="Taken webshop">
          <TakenLijst basis={getTaken()} module="webshop" vandaag={dagOffset(0)} />
        </Card>
      </div>
    </>
  );
}
