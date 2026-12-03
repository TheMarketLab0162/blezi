import type { Metadata } from "next";
import { Checklist } from "@/components/checklist";
import { BarList } from "@/components/charts";
import { Card, PageHeader, Pill, StatusLabel, Td, Tabel } from "@/components/ui";
import { dagOffset, getCampagnes, getEmailStats, getLijstgroei } from "@/lib/data";
import { datumKort, euro, getal, procent } from "@/lib/format";

export const metadata: Metadata = { title: "Campagnes & e-mail" };

const DAG = 86_400_000;
const VAN = -15;
const TOT = 105;

export default function Campagnes() {
  const campagnes = getCampagnes();
  const mails = getEmailStats();
  const groei = getLijstgroei();
  const vandaag = new Date(dagOffset(0)).getTime();
  const pos = (iso: string) => ((new Date(iso).getTime() - vandaag) / DAG - VAN) / (TOT - VAN);
  const maanden: { label: string; x: number }[] = [];
  for (let d = VAN; d <= TOT; d++) {
    const iso = dagOffset(d);
    if (iso.endsWith("-01")) maanden.push({ label: new Intl.DateTimeFormat("nl-NL", { month: "short", timeZone: "UTC" }).format(new Date(iso)), x: pos(iso) });
  }
  const flows = mails.filter((m) => m.soort === "flow");
  const losse = mails.filter((m) => m.soort === "campagne");
  const omzetPerMail = (l: typeof mails) => l.reduce((t, m) => t + m.omzet, 0) / l.reduce((t, m) => t + m.verzonden, 0);

  return (
    <>
      <PageHeader titel="Campagnes & e-mail" intro="E-mailmarketing, campagnes en online acties coördineren." />

      <Card titel="Campagnekalender" sub="Twee weken terug tot ruim drie maanden vooruit">
        <div className="relative -mx-5 overflow-x-auto px-5">
          <div className="min-w-[720px]">
            <div className="relative mb-2 ml-56 h-5 border-b border-line text-xs text-ink-2">
              {maanden.map((m) => (
                <span key={m.label + m.x} className="absolute top-0 -translate-x-1/2" style={{ left: `${m.x * 100}%` }}>
                  {m.label}
                </span>
              ))}
            </div>
            <ul className="relative flex flex-col gap-2">
              <li aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-56">
                <span className="absolute inset-y-0 w-px bg-critical" style={{ left: `${pos(dagOffset(0)) * 100}%` }} />
              </li>
              {campagnes.map((c) => {
                const l = Math.max(0, pos(c.start));
                const r = Math.min(1, pos(c.eind) + 1 / (TOT - VAN));
                return (
                  <li key={c.id} className="flex items-center text-sm">
                    <div className="w-56 shrink-0 pr-3">
                      <p className="truncate font-medium" title={c.naam}>{c.naam}</p>
                      <p className="truncate text-xs text-ink-2">
                        {c.type} · {c.eigenaar}
                      </p>
                    </div>
                    <div className="relative h-7 flex-1">
                      <div
                        className="absolute top-1.5 h-4 rounded-[4px]"
                        title={`${c.naam}: ${datumKort(c.start)} – ${datumKort(c.eind)} · ${c.status}`}
                        style={{
                          left: `${l * 100}%`,
                          width: `${Math.max(0.8, (r - l) * 100)}%`,
                          background: c.status === "afgerond" ? "#a3a3a3" : "var(--color-series-1)",
                          opacity: c.status === "gepland" ? 0.55 : 1,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-2">Rode lijn = vandaag · grijs = afgerond · licht = gepland · blauw = in voorbereiding of live</p>
      </Card>

      <div className="mt-6">
        <Card titel="Campagnes" sub="Status, kanalen en resultaat">
          <Tabel kop={["Campagne", "Periode", "Kanalen", "Status", "Omzet"]} uitlijning={["l", "l", "l", "l", "r"]}>
            {campagnes.map((c) => (
              <tr key={c.id}>
                <Td>
                  <span className="font-medium">{c.naam}</span>
                  <span className="block text-xs text-ink-2">{c.type}</span>
                </Td>
                <Td className="whitespace-nowrap">
                  {datumKort(c.start)} – {datumKort(c.eind)}
                </Td>
                <Td>
                  <span className="flex flex-wrap gap-1">
                    {c.kanalen.map((k) => (
                      <Pill key={k}>{k}</Pill>
                    ))}
                  </span>
                </Td>
                <Td>
                  <StatusLabel ernst={c.status === "live" || c.status === "afgerond" ? "goed" : "waarschuwing"} label={c.status} />
                </Td>
                <Td r>{c.omzet ? euro(c.omzet) : "—"}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card titel="E-mailstatistieken" sub="Laatste 30 dagen">
          <Tabel kop={["Mail", "Verzonden", "Open", "CTR", "Conversie", "Omzet", "Afgemeld"]} uitlijning={["l", "r", "r", "r", "r", "r", "r"]}>
            {mails.map((m) => (
              <tr key={m.naam}>
                <Td>
                  <span className="font-medium">{m.naam}</span>
                  <span className="block text-xs text-ink-2">{m.soort}</span>
                </Td>
                <Td r>{getal(m.verzonden)}</Td>
                <Td r>{procent(m.open)}</Td>
                <Td r>{procent(m.ctr)}</Td>
                <Td r>{procent(m.conversie)}</Td>
                <Td r>{euro(m.omzet)}</Td>
                <Td r>{m.afmeldingen}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
        <div className="flex flex-col gap-6">
          <Card titel="Omzet per verzonden mail" sub="Geautomatiseerde flows vs. losse campagnes">
            <BarList
              items={[
                { label: "Flows", waarde: omzetPerMail(flows) },
                { label: "Campagnes", waarde: omzetPerMail(losse) },
              ]}
              format={(n) => euro(n)}
            />
          </Card>
          <Card titel="Lijstgroei" sub="Laatste 30 dagen">
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-xs text-ink-2">Abonnees</dt>
                <dd className="text-lg font-semibold">{getal(groei.abonnees)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-2">Nieuw</dt>
                <dd className="text-lg font-semibold">+{getal(groei.nieuw30d)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-2">Afgemeld</dt>
                <dd className="text-lg font-semibold">−{getal(groei.afgemeld30d)}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      <div className="mt-6">
        <Card titel="Go-live checklist" sub="Volgende actie: Kerstcadeaus – gratis Beautybag">
          <Checklist
            items={[
              { id: "g1", label: "Kortingscode / actie getest in checkout", gedaan: true },
              { id: "g2", label: "Landingspagina live en mobiel gecontroleerd", gedaan: false },
              { id: "g3", label: "Voorraad actieproducten voldoende", gedaan: false },
              { id: "g4", label: "Tracking (UTM, conversies) gecontroleerd", gedaan: false },
              { id: "g5", label: "Bureau gebriefd en advertenties goedgekeurd", gedaan: true },
              { id: "g6", label: "Klantenservice geïnformeerd", gedaan: false },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
