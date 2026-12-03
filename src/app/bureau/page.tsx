import type { Metadata } from "next";
import { BriefingBord } from "@/components/briefings";
import { TakenLijst } from "@/components/taken";
import { Card, Meter, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import { dagOffset, getBriefings, getBureauCampagnes, getBureauScore, getFeedbacklog, getTaken } from "@/lib/data";
import { datumLang, euro, procent } from "@/lib/format";

export const metadata: Metadata = { title: "Marketingbureau" };

const fmt1 = (n: number) => n.toFixed(1).replace(".", ",");

export default function Bureau() {
  const campagnes = getBureauCampagnes();
  const spend = campagnes.reduce((t, c) => t + c.spend, 0);
  const budget = campagnes.reduce((t, c) => t + c.budget, 0);
  const score = getBureauScore();
  const gemScore = score.reduce((t, s) => t + s.score, 0) / score.length;

  return (
    <>
      <PageHeader titel="Marketingbureau" intro="Het online marketingbureau aansturen: briefen, bewaken en terugkoppelen." />

      <Card titel="1 · Briefen" sub="Elke opdracht met doel, budget, deadline en meetbare KPI. Verschuif per fase.">
        <BriefingBord start={getBriefings()} />
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card titel="2 · Bewaken" sub="Lopende campagnes vs. afgesproken doelen (deze maand)">
          <div className="mb-5">
            <div className="mb-1 flex justify-between text-sm">
              <span>Budgetverbruik</span>
              <span className="tabular">
                {euro(spend)} van {euro(budget)} ({procent((spend / budget) * 100, 0)})
              </span>
            </div>
            <Meter waarde={spend} max={budget} ernst={spend > budget ? "kritiek" : spend > budget * 0.9 ? "waarschuwing" : undefined} />
          </div>
          <Tabel kop={["Campagne", "Spend / budget", "ROAS (doel)", "CPA", "CTR", "Status"]} uitlijning={["l", "r", "r", "r", "r", "l"]}>
            {campagnes.map((c) => {
              const ok = c.roas >= c.doelRoas && c.spend <= c.budget;
              return (
                <tr key={c.naam}>
                  <Td>
                    <span className="font-medium">{c.naam}</span>
                    <span className="block text-xs text-ink-2">{c.kanaal}</span>
                  </Td>
                  <Td r>
                    {euro(c.spend)} / {euro(c.budget)}
                  </Td>
                  <Td r>
                    {fmt1(c.roas)} ({fmt1(c.doelRoas)})
                  </Td>
                  <Td r>{euro(c.cpa)}</Td>
                  <Td r>{procent(c.ctr)}</Td>
                  <Td>
                    <StatusLabel
                      ernst={ok ? "goed" : c.roas < c.doelRoas * 0.75 ? "kritiek" : "waarschuwing"}
                      label={ok ? "Op koers" : c.spend > c.budget ? "Over budget" : "Onder doel"}
                    />
                  </Td>
                </tr>
              );
            })}
          </Tabel>
        </Card>

        <Card titel="Scorecard bureau" sub={`Gemiddeld ${fmt1(gemScore)} van 5 · maandelijkse beoordeling`}>
          <ul className="flex flex-col gap-3">
            {score.map((s) => (
              <li key={s.criterium} className="text-sm">
                <div className="mb-1 flex justify-between">
                  <span>{s.criterium}</span>
                  <span className="tabular font-medium">{fmt1(s.score)}</span>
                </div>
                <Meter waarde={s.score} max={5} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card titel="3 · Terugkoppelen" sub="Feedbacklog: wat is besproken, welke actie, wie is aan zet">
          <Tabel kop={["Datum", "Onderwerp", "Punt", "Actie", "Status"]}>
            {getFeedbacklog().map((f) => (
              <tr key={f.datum + f.onderwerp}>
                <Td className="whitespace-nowrap">{datumLang(f.datum)}</Td>
                <Td>{f.onderwerp}</Td>
                <Td>{f.punt}</Td>
                <Td>
                  {f.actie}
                  <span className="block text-xs text-ink-2">{f.eigenaar}</span>
                </Td>
                <Td>{f.afgerond ? <StatusLabel ernst="goed" label="Afgerond" /> : <StatusLabel ernst="waarschuwing" label="Open" />}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
        <Card titel="Taken bureau">
          <TakenLijst basis={getTaken()} module="bureau" vandaag={dagOffset(0)} />
        </Card>
      </div>
    </>
  );
}
