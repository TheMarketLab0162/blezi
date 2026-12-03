// De datalaag van het portal. Pagina's en componenten halen hun cijfers
// uitsluitend hier op. Vervang per functie de mockbron door een echte koppeling.

import * as mock from "./mock";
import type {
  DagCijfers,
  FunnelStap,
  Gezondheid,
  KanaalCijfers,
  Kpi,
  Periode,
  Signaal,
} from "./types";

export * from "./types";
export { dagOffset } from "./mock";

export const PERIODES: { id: Periode; label: string; dagen: number }[] = [
  { id: "7d", label: "7 dagen", dagen: 7 },
  { id: "30d", label: "30 dagen", dagen: 30 },
  { id: "90d", label: "90 dagen", dagen: 90 },
];

export function leesPeriode(waarde: string | string[] | undefined): Periode {
  const v = Array.isArray(waarde) ? waarde[0] : waarde;
  return v === "7d" || v === "90d" ? v : "30d";
}

function dagenVan(periode: Periode) {
  return PERIODES.find((p) => p.id === periode)!.dagen;
}

/** Dagcijfers voor de periode en de even lange periode ervoor. */
export function getDagcijfers(periode: Periode): { huidig: DagCijfers[]; vorig: DagCijfers[] } {
  const n = dagenVan(periode);
  const reeks = mock.dagreeks();
  return { huidig: reeks.slice(-n), vorig: reeks.slice(-2 * n, -n) };
}

const som = (r: DagCijfers[], k: keyof Omit<DagCijfers, "datum">) => r.reduce((t, d) => t + d[k], 0);

function totalen(r: DagCijfers[]) {
  const bezoekers = som(r, "bezoekers");
  const orders = som(r, "orders");
  const omzet = som(r, "omzet");
  return {
    bezoekers,
    orders,
    omzet,
    marge: som(r, "marge"),
    spend: som(r, "adSpend"),
    retouren: som(r, "retouren"),
    conversie: (orders / bezoekers) * 100,
    aov: omzet / orders,
    roas: omzet / som(r, "adSpend"),
    retourPct: (som(r, "retouren") / orders) * 100,
  };
}

export function getKpis(periode: Periode): Kpi[] {
  const { huidig, vorig } = getDagcijfers(periode);
  const h = totalen(huidig);
  const v = totalen(vorig);
  const n = huidig.length;
  return [
    { id: "omzet", label: "Omzet", waarde: h.omzet, vorige: v.omzet, doel: 1400 * n, eenheid: "euro", hogerIsBeter: true, trend: huidig.map((d) => d.omzet) },
    { id: "orders", label: "Orders", waarde: h.orders, vorige: v.orders, eenheid: "aantal", hogerIsBeter: true, trend: huidig.map((d) => d.orders) },
    { id: "conversie", label: "Conversieratio", waarde: h.conversie, vorige: v.conversie, doel: 2.5, eenheid: "procent", hogerIsBeter: true, trend: huidig.map((d) => (d.orders / d.bezoekers) * 100) },
    { id: "aov", label: "Gem. orderwaarde", waarde: h.aov, vorige: v.aov, doel: 75, eenheid: "euro", hogerIsBeter: true, trend: huidig.map((d) => d.omzet / d.orders) },
    { id: "bezoekers", label: "Bezoekers", waarde: h.bezoekers, vorige: v.bezoekers, eenheid: "aantal", hogerIsBeter: true, trend: huidig.map((d) => d.bezoekers) },
    { id: "roas", label: "ROAS", waarde: h.roas, vorige: v.roas, doel: 5, eenheid: "factor", hogerIsBeter: true, trend: huidig.map((d) => d.omzet / d.adSpend) },
    { id: "marge", label: "Brutomarge", waarde: h.marge, vorige: v.marge, eenheid: "euro", hogerIsBeter: true, trend: huidig.map((d) => d.marge) },
    { id: "retour", label: "Retourpercentage", waarde: h.retourPct, vorige: v.retourPct, doel: 5, eenheid: "procent", hogerIsBeter: false, trend: huidig.map((d) => (d.retouren / d.orders) * 100) },
  ];
}

export function getKanalen(periode: Periode): KanaalCijfers[] {
  const h = totalen(getDagcijfers(periode).huidig);
  const gewogen = mock.kanaalVerdeling.reduce((t, k) => t + k.sessie * k.conversie, 0);
  return mock.kanaalVerdeling.map((k) => {
    const aandeelOrders = (k.sessie * k.conversie) / gewogen;
    return {
      kanaal: k.kanaal,
      sessies: Math.round(h.bezoekers * k.sessie),
      orders: Math.round(h.orders * aandeelOrders),
      omzet: Math.round(h.omzet * aandeelOrders),
      spend: Math.round(h.spend * k.spend),
    };
  });
}

export function getFunnel(periode: Periode): FunnelStap[] {
  const h = totalen(getDagcijfers(periode).huidig);
  return [
    { stap: "Sessies", aantal: h.bezoekers },
    { stap: "Product bekeken", aantal: Math.round(h.bezoekers * 0.54) },
    { stap: "In winkelwagen", aantal: Math.round(h.bezoekers * 0.105) },
    { stap: "Checkout gestart", aantal: Math.round(h.bezoekers * 0.052) },
    { stap: "Order geplaatst", aantal: h.orders },
  ];
}

export function getProducten() {
  return mock.producten;
}

export function getRetourredenen() {
  return mock.retourredenen;
}

export function getChecklist() {
  return mock.checklistVandaag;
}

export function getGezondheid(): Gezondheid[] {
  return [
    { label: "Laadtijd mobiel (LCP)", waarde: "3,1 s", status: "waarschuwing", uitleg: "Doel ≤ 2,5 s; productfoto's te groot" },
    { label: "Uptime 30 dagen", waarde: "99,96%", status: "goed", uitleg: "1 storing van 17 min" },
    { label: "Checkoutfouten (7 d)", waarde: "38", status: "kritiek", uitleg: "Fout bij betalen achteraf sinds 6 dagen" },
    { label: "404-pagina's", waarde: "12", status: "waarschuwing", uitleg: "Oude productlinks na assortimentswissel" },
  ];
}

export function getSeo(periode: Periode) {
  const n = dagenVan(periode);
  return {
    klikken: Math.round(n * 312),
    klikkenVorig: Math.round(n * 287),
    vertoningen: Math.round(n * 14800),
    vertoningenVorig: Math.round(n * 13900),
    positie: 14.2,
    positieVorig: 15.1,
    topZoektermen: [
      { term: "make-up 50 plus", klikken: Math.round(n * 22), positie: 3.1 },
      { term: "oogschaduw rijpere huid", klikken: Math.round(n * 17), positie: 4.4 },
      { term: "blèzi", klikken: Math.round(n * 41), positie: 1.0 },
      { term: "make-up voor 60+", klikken: Math.round(n * 9), positie: 7.8 },
      { term: "parfumvrije make-up", klikken: Math.round(n * 6), positie: 11.2 },
    ],
  };
}

/** Signalen voor de cockpit: deels afgeleid uit de cijfers, deels uit modules. */
export function getSignalen(): Signaal[] {
  const reeks = mock.dagreeks();
  const laatste = totalen(reeks.slice(-6));
  const ervoor = totalen(reeks.slice(-34, -6));
  const conversieDelta = ((laatste.conversie - ervoor.conversie) / ervoor.conversie) * 100;

  const signalen: Signaal[] = [];
  if (conversieDelta < -10) {
    signalen.push({
      id: "s-conv",
      module: "webshop",
      ernst: "kritiek",
      titel: `Conversie ${Math.round(conversieDelta)}% de laatste 6 dagen`,
      toelichting: "Valt samen met checkoutfouten bij betalen achteraf.",
      eigenaar: "Jij + webdeveloper",
      bron: "ga4",
    });
  }
  const laagVoorraad = mock.producten.filter((p) => p.voorraad < 15);
  if (laagVoorraad.length) {
    signalen.push({
      id: "s-voorraad",
      module: "webshop",
      ernst: "ernstig",
      titel: `${laagVoorraad.length} producten bijna uitverkocht`,
      toelichting: laagVoorraad.map((p) => p.naam).join(", "),
      eigenaar: "Jij",
      bron: "voorraad",
    });
  }
  const overBudget = mock.bureauCampagnes.filter((c) => c.spend > c.budget);
  if (overBudget.length) {
    signalen.push({
      id: "s-budget",
      module: "bureau",
      ernst: "ernstig",
      titel: `${overBudget.length} campagnes over budget`,
      toelichting: overBudget.map((c) => c.naam).join(", "),
      eigenaar: "Bureau",
      bron: "google-ads",
    });
  }
  const flowFout = mock.crmFlows().filter((f) => f.status === "fout");
  for (const f of flowFout) {
    signalen.push({
      id: `s-flow-${f.naam}`,
      module: "crm",
      ernst: "kritiek",
      titel: `E-mailflow "${f.naam}" verstuurt niet`,
      toelichting: `Goed voor ca. €${Math.round(f.omzet30d / 100) * 100} omzet per 30 dagen.`,
      eigenaar: "Freelancer Sanne",
      bron: "email",
    });
  }
  const telaat = mock.partnerOpdrachten().filter((o) => o.deadline < mock.dagOffset(0) && o.status !== "klaar");
  for (const o of telaat) {
    signalen.push({
      id: `s-laat-${o.opdracht}`,
      module: "partners",
      ernst: "waarschuwing",
      titel: `Deadline gemist: ${o.opdracht}`,
      toelichting: o.partner,
      eigenaar: "Jij",
      bron: "crm",
    });
  }
  return signalen;
}

export const getTaken = mock.taken;
export const getBriefings = mock.briefings;
export const getBureauCampagnes = () => mock.bureauCampagnes;
export const getFeedbacklog = mock.feedbacklog;
export const getBureauScore = () => mock.bureauScore;
export const getCampagnes = mock.campagnes;
export const getEmailStats = () => mock.emailStats;
export const getLijstgroei = () => mock.lijstgroei;
export const getSegmenten = () => mock.segmenten;
export const getCrmFlows = mock.crmFlows;
export const getCrmKerncijfers = () => mock.crmKerncijfers;
export const getDatakwaliteit = () => mock.datakwaliteit;
export const getExperimenten = () => mock.experimenten;
export const getPartners = mock.partners;
export const getPartnerOpdrachten = mock.partnerOpdrachten;
export const getVerbeteringen = mock.verbeteringen;
export const getBesluiten = mock.besluiten;
export const getProcessen = mock.processen;
export const getKoppelingen = () => mock.koppelingen;
