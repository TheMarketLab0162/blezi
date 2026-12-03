// Gedeelde datatypes van het portal. De UI praat alleen met deze types,
// zodat mockdata later per bron door een echte koppeling vervangen kan worden.

export type Periode = "7d" | "30d" | "90d";

export type Bron =
  | "webshop"
  | "ga4"
  | "search-console"
  | "google-ads"
  | "meta-ads"
  | "email"
  | "crm"
  | "bol"
  | "voorraad";

export interface DagCijfers {
  datum: string; // ISO yyyy-mm-dd
  bezoekers: number;
  orders: number;
  omzet: number; // euro, incl. btw
  marge: number; // euro
  adSpend: number; // euro
  retouren: number;
}

export interface Kpi {
  id: string;
  label: string;
  waarde: number;
  vorige: number;
  doel?: number;
  eenheid: "euro" | "aantal" | "procent" | "factor";
  hogerIsBeter: boolean;
  trend: number[]; // dagwaarden in de periode
}

export interface KanaalCijfers {
  kanaal: string;
  sessies: number;
  orders: number;
  omzet: number;
  spend: number;
}

export interface FunnelStap {
  stap: string;
  aantal: number;
}

export interface ProductCijfers {
  sku: string;
  naam: string;
  omzet: number;
  stuks: number;
  voorraad: number;
  conversie: number; // procent
  trend: number; // procent t.o.v. vorige periode
}

export interface Retourreden {
  reden: string;
  aantal: number;
}

export type Ernst = "kritiek" | "ernstig" | "waarschuwing" | "goed";

export type Module =
  | "webshop"
  | "bureau"
  | "campagnes"
  | "crm"
  | "partners"
  | "verbeteren";

export interface Signaal {
  id: string;
  module: Module;
  ernst: Ernst;
  titel: string;
  toelichting: string;
  eigenaar: string;
  bron: Bron;
}

export type TaakStatus = "open" | "bezig" | "wacht" | "klaar";
export type Prioriteit = "hoog" | "middel" | "laag";

export interface Taak {
  id: string;
  titel: string;
  module: Module;
  eigenaar: string;
  deadline: string; // ISO
  prioriteit: Prioriteit;
  status: TaakStatus;
}

export interface Gezondheid {
  label: string;
  waarde: string;
  status: Ernst;
  uitleg: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  gedaan: boolean;
}

export type BriefingStatus = "concept" | "verstuurd" | "in uitvoering" | "opgeleverd" | "geëvalueerd";

export interface Briefing {
  id: string;
  titel: string;
  kanaal: string;
  doel: string;
  budget: number;
  deadline: string;
  kpi: string;
  status: BriefingStatus;
}

export interface BureauCampagne {
  naam: string;
  kanaal: string;
  spend: number;
  budget: number;
  roas: number;
  doelRoas: number;
  cpa: number;
  ctr: number;
}

export interface Feedback {
  datum: string;
  onderwerp: string;
  punt: string;
  actie: string;
  eigenaar: string;
  afgerond: boolean;
}

export type CampagneType = "e-mail" | "actie" | "korting" | "seizoen" | "social";

export interface Campagne {
  id: string;
  naam: string;
  type: CampagneType;
  start: string;
  eind: string;
  kanalen: string[];
  eigenaar: string;
  status: "gepland" | "in voorbereiding" | "live" | "afgerond";
  omzet?: number;
}

export interface EmailStat {
  naam: string;
  soort: "flow" | "campagne";
  verzonden: number;
  open: number; // procent
  ctr: number; // procent
  conversie: number; // procent
  omzet: number;
  afmeldingen: number;
}

export interface Segment {
  naam: string;
  klanten: number;
  gemWaarde: number;
  aandeelOmzet: number; // procent
  beschrijving: string;
}

export interface CrmFlow {
  naam: string;
  status: "actief" | "gepauzeerd" | "fout";
  conversie: number;
  omzet30d: number;
  laatsteWijziging: string;
}

export interface Experiment {
  titel: string;
  fase: "idee" | "test" | "resultaat";
  hypothese: string;
  resultaat?: string;
}

export interface Partner {
  id: string;
  naam: string;
  soort: "bureau" | "freelancer" | "leverancier" | "partner";
  rol: string;
  contact: string;
  status: "op schema" | "risico" | "achter";
  opTijd: number; // procent
  kwaliteit: number; // 1-5
  budgetMaand: number;
  besteedMaand: number;
  openFacturen: number;
}

export interface PartnerOpdracht {
  partner: string;
  opdracht: string;
  deadline: string;
  budget: number;
  status: TaakStatus;
}

export type VerbeterFase = "gesignaleerd" | "geanalyseerd" | "in uitvoering" | "doorgevoerd" | "geëvalueerd";

export interface Verbetering {
  id: string;
  titel: string;
  fase: VerbeterFase;
  impact: 1 | 2 | 3;
  inspanning: 1 | 2 | 3;
  eigenaar: string;
}

export interface Besluit {
  datum: string;
  besluit: string;
  door: string;
  waarom: string;
}

export interface Proces {
  naam: string;
  eigenaar: string;
  laatstGecontroleerd: string;
}

export interface Koppeling {
  bron: Bron;
  naam: string;
  gekoppeld: boolean;
  levert: string;
}
