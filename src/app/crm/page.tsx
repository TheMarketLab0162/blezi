import type { Metadata } from "next";
import { BarList } from "@/components/charts";
import { TakenLijst } from "@/components/taken";
import { Card, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import { dagOffset, getCrmFlows, getCrmKerncijfers, getDatakwaliteit, getExperimenten, getSegmenten, getTaken } from "@/lib/data";
import { datumLang, euro, getal, procent } from "@/lib/format";

export const metadata: Metadata = { title: "CRM" };

export default function Crm() {
  const k = getCrmKerncijfers();
  const segmenten = getSegmenten();
  const experimenten = getExperimenten();
  const fases = ["idee", "test", "resultaat"] as const;

  return (
    <>
      <PageHeader titel="CRM" intro="CRM-processen beheren en optimaliseren: segmenten, flows, datakwaliteit en tests." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          { label: "Klantwaarde (CLV)", waarde: euro(k.clv) },
          { label: "Herhaalaankopen", waarde: procent(k.herhaalratio) },
          { label: "Churn (12 mnd)", waarde: procent(k.churn) },
          { label: "NPS", waarde: String(k.nps) },
          { label: "Reviewscore", waarde: `${k.reviewScore.toFixed(1).replace(".", ",")} / 5` },
        ].map((t) => (
          <div key={t.label} className="rounded-xl border border-black/10 bg-surface p-4">
            <p className="text-xs text-ink-2">{t.label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{t.waarde}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Klantsegmenten" sub="Aandeel in de omzet van de laatste 12 maanden">
          <BarList items={segmenten.map((s) => ({ label: s.naam, waarde: s.aandeelOmzet, sub: `${getal(s.klanten)} klanten` }))} format={(n) => `${n}%`} />
          <div className="mt-5">
            <Tabel kop={["Segment", "Definitie", "Gem. waarde"]} uitlijning={["l", "l", "r"]}>
              {segmenten.map((s) => (
                <tr key={s.naam}>
                  <Td className="font-medium">{s.naam}</Td>
                  <Td className="text-ink-2">{s.beschrijving}</Td>
                  <Td r>{euro(s.gemWaarde)}</Td>
                </tr>
              ))}
            </Tabel>
          </div>
        </Card>
        <Card titel="Geautomatiseerde flows" sub="Status en opbrengst">
          <Tabel kop={["Flow", "Status", "Conversie", "Omzet 30 d", "Gewijzigd"]} uitlijning={["l", "l", "r", "r", "r"]}>
            {getCrmFlows().map((f) => (
              <tr key={f.naam}>
                <Td className="font-medium">{f.naam}</Td>
                <Td>
                  <StatusLabel ernst={f.status === "actief" ? "goed" : f.status === "fout" ? "kritiek" : "waarschuwing"} label={f.status} />
                </Td>
                <Td r>{procent(f.conversie)}</Td>
                <Td r>{euro(f.omzet30d)}</Td>
                <Td r className="whitespace-nowrap">{datumLang(f.laatsteWijziging)}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Datakwaliteit" sub="Opschonen en AVG-toestemming">
          <ul className="divide-y divide-line">
            {getDatakwaliteit().map((d) => (
              <li key={d.label} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                <span>{d.label}</span>
                <span className="text-right">
                  <span className="tabular font-semibold">{getal(d.aantal)}</span>
                  <span className="block text-xs text-ink-2">{d.actie}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card titel="Optimalisatie en A/B-tests" sub="Van idee via test naar resultaat">
          <div className="grid gap-3 sm:grid-cols-3">
            {fases.map((f) => (
              <div key={f} className="rounded-xl bg-black/[0.03] p-3">
                <h3 className="mb-2 text-xs font-semibold capitalize text-ink-2">{f}</h3>
                <ul className="flex flex-col gap-2">
                  {experimenten
                    .filter((e) => e.fase === f)
                    .map((e) => (
                      <li key={e.titel} className="rounded-lg border border-black/10 bg-surface p-2.5 text-xs">
                        <p className="text-sm font-medium">{e.titel}</p>
                        <p className="mt-1 text-ink-2">Hypothese: {e.hypothese}</p>
                        {e.resultaat && <p className="mt-1">{e.resultaat}</p>}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card titel="Taken CRM">
          <TakenLijst basis={getTaken()} module="crm" vandaag={dagOffset(0)} />
        </Card>
      </div>
    </>
  );
}
