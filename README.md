# Blèzi Analytics Portal

Online werkomgeving voor de e-commerce coördinator van Blèzi: webshopprestaties, aansturing van
het marketingbureau, campagnes en e-mail, CRM, partners en procesverbetering in één portal.
De volledige opdracht staat in [`docs/PROMPT.md`](docs/PROMPT.md).

## Pagina's

| Route | Functie |
|---|---|
| `/` | Cockpit: KPI's met doel en vergelijking, signalen "Aandacht vandaag" (→ taak), taken, omzettrend, status partners |
| `/webshop` | Bezoekers, conversie, funnel, kanalen, producten en voorraad, techniek, Search Console, retouren, dagelijkse checklist |
| `/bureau` | Briefingbord (nieuw → geëvalueerd), campagnes vs. doelen, budgetverbruik, scorecard, feedbacklog |
| `/campagnes` | Campagnekalender (3 maanden vooruit), e-mailstatistieken, flows vs. campagnes, lijstgroei, go-live checklist |
| `/crm` | CLV, herhaalaankopen, churn, NPS, segmenten, flows, datakwaliteit, A/B-tests |
| `/partners` | Partnerregister met scorecard en budget, lopende opdrachten en deadlines |
| `/verbeteren` | Verbeterbord met impact/inspanning, besluitenlog, procesbibliotheek |
| `/verbeteren/weekrapport` | Automatisch weekrapport voor de eigenaar (afdrukken / PDF) |
| `/koppelingen` | Overzicht databronnen en koppelstatus |

De periodekiezer (7 / 30 / 90 dagen) werkt via `?periode=` en blijft behouden bij navigeren.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Vercel. Voorbereid op Supabase.

## Lokaal draaien

```bash
npm install
npm run dev
```

Controles: `npm run lint`, `npm run typecheck`, `npm run build`.

## Data

Fase 1: alle cijfers zijn voorbeelddata uit `src/lib/data/mock.ts`. Pagina's halen data
uitsluitend via `src/lib/data/index.ts`; vervang daar per functie de mockbron door een echte
koppeling (Shopify, GA4, Search Console, Google Ads, Meta Ads, e-mailplatform, CRM, bol.com,
voorraad). Taken die je aanmaakt of afvinkt worden nu in de browser bewaard (localStorage);
met Supabase worden dat gedeelde tabellen.

**Let op:** deze repository is openbaar. Zet API-sleutels nooit in de code, maar als
Environment Variables in Vercel.
