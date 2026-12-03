import type { Metadata } from "next";
import { Card, PageHeader, StatusLabel, Td, Tabel } from "@/components/ui";
import { getKoppelingen } from "@/lib/data";

export const metadata: Metadata = { title: "Koppelingen" };

export default function Koppelingen() {
  return (
    <>
      <PageHeader titel="Koppelingen" intro="Waar de cijfers vandaan komen. In fase 1 draait alles op voorbeelddata; per bron wordt een echte koppeling aangesloten." />
      <Card>
        <Tabel kop={["Bron", "Levert", "Status"]}>
          {getKoppelingen().map((k) => (
            <tr key={k.bron}>
              <Td className="font-medium">{k.naam}</Td>
              <Td className="text-ink-2">{k.levert}</Td>
              <Td>{k.gekoppeld ? <StatusLabel ernst="goed" label="Gekoppeld" /> : <StatusLabel ernst="waarschuwing" label="Nog niet gekoppeld (voorbeelddata)" />}</Td>
            </tr>
          ))}
        </Tabel>
      </Card>
    </>
  );
}
