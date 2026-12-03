import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import { dagOffset, getBesluiten, getProcessen, getVerbeteringen, type VerbeterFase } from "@/lib/data";
import { datumLang } from "@/lib/format";

export const metadata: Metadata = { title: "Eigenaar & verbeteren" };

const FASES: VerbeterFase[] = ["gesignaleerd", "geanalyseerd", "in uitvoering", "doorgevoerd", "geëvalueerd"];
const niveau = ["", "laag", "middel", "hoog"];

export default function Verbeteren() {
  const verbeteringen = getVerbeteringen();
  const grens = dagOffset(-90);

  return (
    <>
      <PageHeader titel="Eigenaar & verbeteren" intro="De eigenaar ondersteunen, en verbeteringen in processen signaleren en doorvoeren.">
        <Link href="/verbeteren/weekrapport" className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white">
          <FileText size={15} aria-hidden /> Weekrapport voor eigenaar
        </Link>
      </PageHeader>

      <Card titel="Verbeterbord" sub="Van signaal tot geëvalueerde verbetering, met verwachte impact en inspanning">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
          {FASES.map((f) => (
            <div key={f} className="rounded-xl bg-black/[0.03] p-3">
              <h3 className="mb-2 text-xs font-semibold capitalize text-ink-2">{f}</h3>
              <ul className="flex flex-col gap-2">
                {verbeteringen
                  .filter((v) => v.fase === f)
                  .map((v) => (
                    <li key={v.id} className="rounded-lg border border-black/10 bg-surface p-3 text-sm">
                      <p className="font-medium">{v.titel}</p>
                      <p className="mt-1 text-xs text-ink-2">
                        Impact {niveau[v.impact]} · inspanning {niveau[v.inspanning]}
                      </p>
                      <p className="text-xs text-ink-2">{v.eigenaar}</p>
                      {v.impact === 3 && v.inspanning <= 2 && <p className="mt-1.5"><StatusLabel ernst="goed" label="Quick win" /></p>}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card titel="Besluitenlog" sub="Wat is besloten, door wie en waarom">
          <Tabel kop={["Datum", "Besluit", "Door", "Waarom"]}>
            {getBesluiten().map((b) => (
              <tr key={b.besluit}>
                <Td className="whitespace-nowrap">{datumLang(b.datum)}</Td>
                <Td className="font-medium">{b.besluit}</Td>
                <Td>{b.door}</Td>
                <Td className="text-ink-2">{b.waarom}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
        <Card titel="Procesbibliotheek" sub="Werkinstructies; elke 90 dagen controleren">
          <Tabel kop={["Proces", "Eigenaar", "Laatst gecontroleerd"]}>
            {getProcessen().map((p) => (
              <tr key={p.naam}>
                <Td className="font-medium">{p.naam}</Td>
                <Td>{p.eigenaar}</Td>
                <Td>{p.laatstGecontroleerd < grens ? <StatusLabel ernst="waarschuwing" label={`${datumLang(p.laatstGecontroleerd)} — herzien`} /> : datumLang(p.laatstGecontroleerd)}</Td>
              </tr>
            ))}
          </Tabel>
        </Card>
      </div>
    </>
  );
}
