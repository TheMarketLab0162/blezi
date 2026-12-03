// Mockdata voor fase 1. Deterministisch (vaste seed), zodat cijfers bij elke
// render gelijk blijven, maar wel meebewegen met de huidige datum.

import type {
  Besluit,
  Briefing,
  BureauCampagne,
  Campagne,
  ChecklistItem,
  CrmFlow,
  DagCijfers,
  EmailStat,
  Experiment,
  Feedback,
  Koppeling,
  Partner,
  PartnerOpdracht,
  Proces,
  ProductCijfers,
  Retourreden,
  Segment,
  Taak,
  Verbetering,
} from "./types";

const DAG = 86_400_000;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function vandaag(): Date {
  const nu = new Date();
  return new Date(Date.UTC(nu.getUTCFullYear(), nu.getUTCMonth(), nu.getUTCDate()));
}

export function isoDag(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Datum relatief aan vandaag, als ISO-string. */
export function dagOffset(dagen: number): string {
  return isoDag(new Date(vandaag().getTime() + dagen * DAG));
}

/** 180 dagen aan dagcijfers, eindigend gisteren. */
export function dagreeks(): DagCijfers[] {
  const eind = vandaag().getTime() - DAG;
  const reeks: DagCijfers[] = [];
  for (let i = 179; i >= 0; i--) {
    const d = new Date(eind - i * DAG);
    // seed per kalenderdag: dezelfde dag geeft altijd dezelfde cijfers
    const rnd = mulberry32(Math.floor(d.getTime() / DAG));
    const weekdag = d.getUTCDay();
    const weekend = weekdag === 0 || weekdag === 6 ? 0.82 : 1;
    const maandag = weekdag === 1 ? 1.12 : 1;
    const groei = 1 + (179 - i) * 0.0012;
    const ruis = 0.85 + rnd() * 0.3;
    const bezoekers = Math.round(2150 * weekend * maandag * groei * ruis);
    // laatste 6 dagen: conversie zakt (zichtbaar als signaal in de cockpit)
    const conversieDip = i < 6 ? 0.78 : 1;
    const conversie = (0.021 + rnd() * 0.006) * conversieDip;
    const orders = Math.max(1, Math.round(bezoekers * conversie));
    const aov = 62 + rnd() * 20;
    const omzet = Math.round(orders * aov);
    reeks.push({
      datum: isoDag(d),
      bezoekers,
      orders,
      omzet,
      marge: Math.round(omzet * (0.31 + rnd() * 0.05)),
      adSpend: Math.round(omzet * (0.17 + rnd() * 0.06)),
      retouren: Math.round(orders * (0.04 + rnd() * 0.03)),
    });
  }
  return reeks;
}

export const kanaalVerdeling = [
  { kanaal: "Google Ads", sessie: 0.31, conversie: 1.15, spend: 0.52 },
  { kanaal: "Organisch", sessie: 0.27, conversie: 1.05, spend: 0 },
  { kanaal: "Meta Ads", sessie: 0.16, conversie: 0.7, spend: 0.34 },
  { kanaal: "E-mail", sessie: 0.09, conversie: 1.9, spend: 0.04 },
  { kanaal: "Direct", sessie: 0.11, conversie: 1.2, spend: 0 },
  { kanaal: "Overig", sessie: 0.06, conversie: 0.6, spend: 0.1 },
];

export const producten: ProductCijfers[] = [
  { sku: "BLZ-SK-M", naam: "Starterkit Medium", omzet: 18240, stuks: 240, voorraad: 86, conversie: 3.4, trend: 12 },
  { sku: "BLZ-EYE-BN", naam: "Brown Eyes Natural Eye Make-up Set", omzet: 13990, stuks: 200, voorraad: 12, conversie: 2.8, trend: 24 },
  { sku: "BLZ-PAL-NUDE", naam: "Nude Eyeshadow Palette", omzet: 11660, stuks: 220, voorraad: 140, conversie: 3.1, trend: 4 },
  { sku: "BLZ-FACE", naam: "Face Palette: Setting Powder + Bronzer", omzet: 9390, stuks: 190, voorraad: 41, conversie: 2.6, trend: 31 },
  { sku: "BLZ-BROW", naam: "Tinted Brow Fix", omzet: 6270, stuks: 220, voorraad: 300, conversie: 4.2, trend: -3 },
  { sku: "BLZ-PAL-FEST", naam: "Festive Eyeshadow Palette", omzet: 5830, stuks: 110, voorraad: 7, conversie: 2.9, trend: 46 },
  { sku: "BLZ-BRUSH", naam: "Make-up Brush Set", omzet: 2970, stuks: 30, voorraad: 160, conversie: 1.4, trend: -18 },
  { sku: "BLZ-PMK", naam: "Perfect Match Kit: Build your own", omzet: 1500, stuks: 60, voorraad: 3, conversie: 1.1, trend: -26 },
];

export const retourredenen: Retourreden[] = [
  { reden: "Voldoet niet aan verwachting", aantal: 41 },
  { reden: "Beschadigd geleverd", aantal: 23 },
  { reden: "Verkeerd artikel", aantal: 14 },
  { reden: "Te laat geleverd", aantal: 11 },
  { reden: "Overig", aantal: 9 },
];

export const checklistVandaag: ChecklistItem[] = [
  { id: "c1", label: "Prijzen en acties op de site gecontroleerd", gedaan: true },
  { id: "c2", label: "Voorraadstatus topproducten gecontroleerd", gedaan: true },
  { id: "c3", label: "Homepage-banners actueel", gedaan: false },
  { id: "c4", label: "Betaalmethoden getest (iDEAL, kaart, achteraf)", gedaan: false },
  { id: "c5", label: "Levertijden op productpagina's kloppen", gedaan: false },
  { id: "c6", label: "Klantvragen en reviews van gisteren beantwoord", gedaan: true },
];

export function taken(): Taak[] {
  return [
    { id: "t1", titel: "Conversiedip checkout onderzoeken met developer", module: "webshop", eigenaar: "Jij", deadline: dagOffset(0), prioriteit: "hoog", status: "bezig" },
    { id: "t2", titel: "Feedback op Meta-advertenties Q1 naar bureau", module: "bureau", eigenaar: "Jij", deadline: dagOffset(0), prioriteit: "middel", status: "open" },
    { id: "t3", titel: "Nieuwsbrief december finaal goedkeuren", module: "campagnes", eigenaar: "Jij", deadline: dagOffset(1), prioriteit: "hoog", status: "open" },
    { id: "t4", titel: "Verlaten-winkelwagenflow herstellen (API-fout)", module: "crm", eigenaar: "Freelancer Sanne", deadline: dagOffset(1), prioriteit: "hoog", status: "bezig" },
    { id: "t5", titel: "Nabestelling Brown Eyes Natural Set bevestigen", module: "partners", eigenaar: "Productiepartner", deadline: dagOffset(2), prioriteit: "middel", status: "wacht" },
    { id: "t6", titel: "Weekrapport naar eigenaar sturen", module: "verbeteren", eigenaar: "Jij", deadline: dagOffset(3), prioriteit: "middel", status: "open" },
    { id: "t7", titel: "Briefing voorjaarscampagne opstellen", module: "bureau", eigenaar: "Jij", deadline: dagOffset(5), prioriteit: "laag", status: "open" },
    { id: "t8", titel: "Productfoto's Festive Palette opleveren", module: "partners", eigenaar: "Fotograaf Daan", deadline: dagOffset(-1), prioriteit: "middel", status: "open" },
  ];
}

export function briefings(): Briefing[] {
  return [
    { id: "b1", titel: "Kerstcampagne Google Shopping", kanaal: "Google Ads", doel: "Omzet Q4 +20%", budget: 6500, deadline: dagOffset(-12), kpi: "ROAS ≥ 5", status: "in uitvoering" },
    { id: "b2", titel: "Retargeting Meta – kerstsets", kanaal: "Meta Ads", doel: "Herhaalbezoekers converteren", budget: 2800, deadline: dagOffset(-5), kpi: "CPA ≤ €18", status: "opgeleverd" },
    { id: "b3", titel: "SEO-landingspagina's make-up 50+", kanaal: "SEO", doel: "Organisch verkeer +15%", budget: 1900, deadline: dagOffset(9), kpi: "Top-10 op 8 zoektermen", status: "verstuurd" },
    { id: "b4", titel: "Voorjaarscampagne 2027", kanaal: "Google + Meta", doel: "Nieuwe klanten", budget: 8000, deadline: dagOffset(30), kpi: "200 nieuwe klanten", status: "concept" },
    { id: "b5", titel: "Black Friday", kanaal: "Google + Meta + e-mail", doel: "Piekomzet", budget: 9000, deadline: dagOffset(-8), kpi: "ROAS ≥ 6", status: "geëvalueerd" },
  ];
}

export const bureauCampagnes: BureauCampagne[] = [
  { naam: "Shopping – alle producten", kanaal: "Google Ads", spend: 3820, budget: 4500, roas: 5.6, doelRoas: 5, cpa: 14.2, ctr: 1.9 },
  { naam: "Search – merk", kanaal: "Google Ads", spend: 610, budget: 700, roas: 11.4, doelRoas: 8, cpa: 6.1, ctr: 9.8 },
  { naam: "Search – generiek", kanaal: "Google Ads", spend: 1540, budget: 1400, roas: 3.1, doelRoas: 4, cpa: 27.5, ctr: 3.2 },
  { naam: "Retargeting – kerstsets", kanaal: "Meta Ads", spend: 1320, budget: 1400, roas: 4.2, doelRoas: 4, cpa: 17.3, ctr: 1.4 },
  { naam: "Prospecting – lookalike", kanaal: "Meta Ads", spend: 1890, budget: 1600, roas: 1.9, doelRoas: 3, cpa: 38.4, ctr: 0.8 },
];

export function feedbacklog(): Feedback[] {
  return [
    { datum: dagOffset(-2), onderwerp: "Meta prospecting", punt: "ROAS ruim onder doel, budget overschreden", actie: "Budget terug naar €1.400, nieuwe creatives testen", eigenaar: "Bureau", afgerond: false },
    { datum: dagOffset(-6), onderwerp: "Search generiek", punt: "CPA te hoog op brede zoektermen", actie: "Negatieve zoekwoordenlijst uitbreiden", eigenaar: "Bureau", afgerond: true },
    { datum: dagOffset(-9), onderwerp: "Maandrapport november", punt: "Rapport mist marge per campagne", actie: "Margekolom toevoegen aan rapport", eigenaar: "Bureau", afgerond: false },
    { datum: dagOffset(-14), onderwerp: "Kerstcampagne", punt: "Advertentieteksten goedgekeurd met 2 aanpassingen", actie: "Aanpassingen verwerken vóór livegang", eigenaar: "Bureau", afgerond: true },
  ];
}

export const bureauScore = [
  { criterium: "Resultaat t.o.v. doelen", score: 3.6 },
  { criterium: "Communicatie en snelheid", score: 4.2 },
  { criterium: "Proactiviteit en ideeën", score: 3.1 },
  { criterium: "Rapportage", score: 3.4 },
  { criterium: "Binnen budget", score: 3.0 },
];

export function campagnes(): Campagne[] {
  return [
    { id: "k1", naam: "Black Friday-week", type: "actie", start: dagOffset(-14), eind: dagOffset(-8), kanalen: ["E-mail", "Google", "Meta"], eigenaar: "Jij", status: "afgerond", omzet: 31800 },
    { id: "k2", naam: "Sinterklaas last-minute", type: "seizoen", start: dagOffset(-6), eind: dagOffset(2), kanalen: ["E-mail", "Meta"], eigenaar: "Jij", status: "live" },
    { id: "k3", naam: "Nieuwsbrief december", type: "e-mail", start: dagOffset(2), eind: dagOffset(2), kanalen: ["E-mail"], eigenaar: "Jij", status: "in voorbereiding" },
    { id: "k4", naam: "Kerstcadeaus – gratis Beautybag", type: "actie", start: dagOffset(5), eind: dagOffset(20), kanalen: ["E-mail", "Google", "Meta", "Site"], eigenaar: "Bureau", status: "in voorbereiding" },
    { id: "k5", naam: "Uitverkoop januari", type: "korting", start: dagOffset(30), eind: dagOffset(45), kanalen: ["E-mail", "Site"], eigenaar: "Jij", status: "gepland" },
    { id: "k6", naam: "Valentijn", type: "seizoen", start: dagOffset(65), eind: dagOffset(73), kanalen: ["E-mail", "Meta", "Instagram"], eigenaar: "Bureau", status: "gepland" },
    { id: "k7", naam: "Voorjaarscollectie", type: "social", start: dagOffset(85), eind: dagOffset(110), kanalen: ["Instagram", "Meta", "Google"], eigenaar: "Bureau", status: "gepland" },
  ];
}

export const emailStats: EmailStat[] = [
  { naam: "Welkomstflow", soort: "flow", verzonden: 1840, open: 58.2, ctr: 9.4, conversie: 4.1, omzet: 6320, afmeldingen: 11 },
  { naam: "Verlaten winkelwagen", soort: "flow", verzonden: 2210, open: 47.5, ctr: 11.2, conversie: 6.3, omzet: 11840, afmeldingen: 9 },
  { naam: "Na aankoop – review", soort: "flow", verzonden: 1630, open: 51.0, ctr: 6.8, conversie: 1.2, omzet: 1450, afmeldingen: 4 },
  { naam: "Black Friday – aftrap", soort: "campagne", verzonden: 14200, open: 41.3, ctr: 4.9, conversie: 1.8, omzet: 14200, afmeldingen: 62 },
  { naam: "Sinterklaas tips", soort: "campagne", verzonden: 14350, open: 36.8, ctr: 3.1, conversie: 0.9, omzet: 6100, afmeldingen: 48 },
  { naam: "Nieuwsbrief november", soort: "campagne", verzonden: 13900, open: 33.5, ctr: 2.4, conversie: 0.6, omzet: 3900, afmeldingen: 55 },
];

export const lijstgroei = { abonnees: 14580, nieuw30d: 742, afgemeld30d: 189 };

export const segmenten: Segment[] = [
  { naam: "Nieuw", klanten: 1240, gemWaarde: 92, aandeelOmzet: 21, beschrijving: "Eerste aankoop in de laatste 60 dagen" },
  { naam: "Terugkerend", klanten: 2310, gemWaarde: 184, aandeelOmzet: 39, beschrijving: "2+ aankopen, laatste binnen 6 maanden" },
  { naam: "VIP", klanten: 320, gemWaarde: 512, aandeelOmzet: 22, beschrijving: "Top 5% op klantwaarde" },
  { naam: "Slapend", klanten: 1980, gemWaarde: 118, aandeelOmzet: 13, beschrijving: "Laatste aankoop 6–12 maanden geleden" },
  { naam: "Verloren", klanten: 2650, gemWaarde: 76, aandeelOmzet: 5, beschrijving: "Langer dan 12 maanden geen aankoop" },
];

export function crmFlows(): CrmFlow[] {
  return [
    { naam: "Welkomstserie (3 mails)", status: "actief", conversie: 4.1, omzet30d: 6320, laatsteWijziging: dagOffset(-41) },
    { naam: "Verlaten winkelwagen", status: "fout", conversie: 6.3, omzet30d: 11840, laatsteWijziging: dagOffset(-3) },
    { naam: "Na aankoop – review & cross-sell", status: "actief", conversie: 1.2, omzet30d: 1450, laatsteWijziging: dagOffset(-88) },
    { naam: "Win-back slapende klanten", status: "gepauzeerd", conversie: 0.8, omzet30d: 0, laatsteWijziging: dagOffset(-120) },
    { naam: "Verjaardag", status: "actief", conversie: 3.0, omzet30d: 940, laatsteWijziging: dagOffset(-200) },
  ];
}

export const crmKerncijfers = {
  clv: 168,
  herhaalratio: 31.5,
  churn: 18.2,
  nps: 46,
  reviewScore: 4.6,
};

export const datakwaliteit = [
  { label: "Mogelijke dubbele klanten", aantal: 214, actie: "Samenvoegen" },
  { label: "Zonder geldige marketingtoestemming", aantal: 1320, actie: "Uitsluiten van mailings" },
  { label: "Harde bounces (30 dagen)", aantal: 58, actie: "Opschonen" },
  { label: "Zonder postcode", aantal: 96, actie: "Aanvullen bij volgende order" },
];

export const experimenten: Experiment[] = [
  { titel: "Gratis verzending vanaf €50 i.p.v. €75", fase: "test", hypothese: "Hogere AOV en conversie" },
  { titel: "Onderwerpregel met naam in nieuwsbrief", fase: "resultaat", hypothese: "Hogere open rate", resultaat: "+3,1 procentpunt open rate, doorgevoerd" },
  { titel: "Win-back met 10% korting vs. gratis cadeau", fase: "idee", hypothese: "Cadeau converteert beter en kost minder marge" },
  { titel: "Reviewverzoek na 7 i.p.v. 14 dagen", fase: "idee", hypothese: "Meer reviews" },
];

export function partners(): Partner[] {
  return [
    { id: "p1", naam: "Online marketingbureau", soort: "bureau", rol: "SEA, social ads, rapportage", contact: "accountmanager", status: "risico", opTijd: 82, kwaliteit: 3.5, budgetMaand: 9600, besteedMaand: 9180, openFacturen: 1 },
    { id: "p2", naam: "Freelancer Sanne", soort: "freelancer", rol: "E-mail en CRM-automatisering", contact: "e-mail / Slack", status: "op schema", opTijd: 95, kwaliteit: 4.6, budgetMaand: 1800, besteedMaand: 1240, openFacturen: 0 },
    { id: "p3", naam: "Fotograaf Daan", soort: "freelancer", rol: "Productfotografie", contact: "telefoon", status: "achter", opTijd: 64, kwaliteit: 4.4, budgetMaand: 1200, besteedMaand: 800, openFacturen: 1 },
    { id: "p4", naam: "Productiepartner", soort: "leverancier", rol: "Productie make-up en sets", contact: "inkoop", status: "op schema", opTijd: 91, kwaliteit: 4.0, budgetMaand: 14000, besteedMaand: 11200, openFacturen: 2 },
    { id: "p5", naam: "Fulfilmentpartner", soort: "partner", rol: "Opslag, pick & pack, verzending", contact: "klantenservice", status: "op schema", opTijd: 97, kwaliteit: 4.2, budgetMaand: 6200, besteedMaand: 5950, openFacturen: 1 },
    { id: "p6", naam: "Webdeveloper", soort: "freelancer", rol: "Shop-onderhoud en snelheid", contact: "ticket", status: "risico", opTijd: 78, kwaliteit: 4.1, budgetMaand: 2400, besteedMaand: 2650, openFacturen: 0 },
  ];
}

export function partnerOpdrachten(): PartnerOpdracht[] {
  return [
    { partner: "Webdeveloper", opdracht: "Checkoutfout bij betalen achteraf oplossen", deadline: dagOffset(1), budget: 450, status: "bezig" },
    { partner: "Fotograaf Daan", opdracht: "Productfoto's Festive Palette (12 stuks)", deadline: dagOffset(-1), budget: 600, status: "open" },
    { partner: "Freelancer Sanne", opdracht: "Verlaten-winkelwagenflow herstellen", deadline: dagOffset(1), budget: 240, status: "bezig" },
    { partner: "Productiepartner", opdracht: "Nabestelling Brown Eyes Natural Set (300 st.)", deadline: dagOffset(2), budget: 9800, status: "wacht" },
    { partner: "Online marketingbureau", opdracht: "Nieuwe Meta-creatives prospecting", deadline: dagOffset(4), budget: 900, status: "open" },
    { partner: "Webdeveloper", opdracht: "Afbeeldingen comprimeren (snelheid)", deadline: dagOffset(10), budget: 380, status: "open" },
  ];
}

export function verbeteringen(): Verbetering[] {
  return [
    { id: "v1", titel: "Retourredenen verplicht laten kiezen in retourportaal", fase: "doorgevoerd", impact: 2, inspanning: 1, eigenaar: "Jij" },
    { id: "v2", titel: "Vast weekoverleg met bureau (30 min, vaste agenda)", fase: "geëvalueerd", impact: 3, inspanning: 1, eigenaar: "Jij" },
    { id: "v3", titel: "Voorraadalarm bij < 14 dagen verkoop", fase: "in uitvoering", impact: 3, inspanning: 2, eigenaar: "Webdeveloper" },
    { id: "v4", titel: "Één briefingtemplate voor alle partners", fase: "geanalyseerd", impact: 2, inspanning: 1, eigenaar: "Jij" },
    { id: "v5", titel: "Klantvragen-FAQ koppelen aan productpagina's", fase: "gesignaleerd", impact: 2, inspanning: 2, eigenaar: "Jij" },
    { id: "v6", titel: "Facturen partners automatisch matchen met opdrachten", fase: "gesignaleerd", impact: 1, inspanning: 3, eigenaar: "Eigenaar" },
    { id: "v7", titel: "Maandelijkse margeanalyse per kanaal", fase: "geanalyseerd", impact: 3, inspanning: 2, eigenaar: "Jij" },
  ];
}

export function besluiten(): Besluit[] {
  return [
    { datum: dagOffset(-3), besluit: "Meta-prospectingbudget terug naar €1.400/maand", door: "Eigenaar", waarom: "ROAS 1,9 bij doel 3" },
    { datum: dagOffset(-10), besluit: "Gratis-verzendgrens testen op €50", door: "Eigenaar + jij", waarom: "AOV ligt rond €72, drempel van €75 werkt nauwelijks" },
    { datum: dagOffset(-21), besluit: "Fulfilmentcontract verlengd met 12 maanden", door: "Eigenaar", waarom: "97% op tijd, tarief gelijk gebleven" },
  ];
}

export function processen(): Proces[] {
  return [
    { naam: "Dagelijkse shopcontrole", eigenaar: "Jij", laatstGecontroleerd: dagOffset(-12) },
    { naam: "Campagne go-live checklist", eigenaar: "Jij", laatstGecontroleerd: dagOffset(-30) },
    { naam: "Briefing aan bureau of freelancer", eigenaar: "Jij", laatstGecontroleerd: dagOffset(-95) },
    { naam: "Retourafhandeling", eigenaar: "Fulfilmentpartner", laatstGecontroleerd: dagOffset(-160) },
    { naam: "Inkoop en nabestellen", eigenaar: "Eigenaar", laatstGecontroleerd: dagOffset(-48) },
    { naam: "Maandafsluiting marketingbudget", eigenaar: "Jij", laatstGecontroleerd: dagOffset(-35) },
  ];
}

export const koppelingen: Koppeling[] = [
  { bron: "webshop", naam: "Shopify (orders, producten)", gekoppeld: false, levert: "Omzet, orders, AOV, retouren" },
  { bron: "ga4", naam: "Google Analytics 4", gekoppeld: false, levert: "Bezoekers, kanalen, funnel" },
  { bron: "search-console", naam: "Google Search Console", gekoppeld: false, levert: "Klikken, vertoningen, posities" },
  { bron: "google-ads", naam: "Google Ads", gekoppeld: false, levert: "Spend, ROAS, CPA" },
  { bron: "meta-ads", naam: "Meta Ads", gekoppeld: false, levert: "Spend, ROAS, CPA" },
  { bron: "email", naam: "E-mailplatform", gekoppeld: false, levert: "Open rate, CTR, flows" },
  { bron: "crm", naam: "CRM", gekoppeld: false, levert: "Klanten, segmenten, CLV" },
  { bron: "bol", naam: "bol.com", gekoppeld: false, levert: "Marketplace-orders" },
  { bron: "voorraad", naam: "Voorraad / ERP", gekoppeld: false, levert: "Voorraad, levertijden" },
];
