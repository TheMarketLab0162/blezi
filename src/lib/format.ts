const nl = "nl-NL";

export function euro(n: number, opties: { compact?: boolean } = {}): string {
  if (opties.compact && Math.abs(n) >= 10_000) {
    return new Intl.NumberFormat(nl, { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  const decimalen = n !== 0 && Math.abs(n) < 100 ? 2 : 0;
  return new Intl.NumberFormat(nl, { style: "currency", currency: "EUR", minimumFractionDigits: decimalen, maximumFractionDigits: decimalen }).format(n);
}

export function getal(n: number, opties: { compact?: boolean } = {}): string {
  if (opties.compact && Math.abs(n) >= 10_000) {
    return new Intl.NumberFormat(nl, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat(nl, { maximumFractionDigits: 0 }).format(n);
}

export function procent(n: number, decimalen = 1): string {
  return `${new Intl.NumberFormat(nl, { minimumFractionDigits: decimalen, maximumFractionDigits: decimalen }).format(n)}%`;
}

export function factor(n: number): string {
  return new Intl.NumberFormat(nl, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
}

export function waarde(n: number, eenheid: "euro" | "aantal" | "procent" | "factor", compact = false): string {
  switch (eenheid) {
    case "euro":
      return euro(n, { compact });
    case "procent":
      return procent(n);
    case "factor":
      return factor(n);
    default:
      return getal(n, { compact });
  }
}

export function delta(huidig: number, vorig: number): number {
  if (!vorig) return 0;
  return ((huidig - vorig) / Math.abs(vorig)) * 100;
}

export function signed(n: number, decimalen = 1): string {
  const s = new Intl.NumberFormat(nl, { minimumFractionDigits: decimalen, maximumFractionDigits: decimalen, signDisplay: "exceptZero" }).format(n);
  return `${s}%`;
}

export function datumKort(iso: string): string {
  return new Intl.DateTimeFormat(nl, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
}

export function datumLang(iso: string): string {
  return new Intl.DateTimeFormat(nl, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
}
