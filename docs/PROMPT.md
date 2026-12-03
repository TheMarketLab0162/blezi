# Opdracht: E-commerce Analytics & Operations Portal

## Gebruiker en doel
Online werkomgeving voor de e-commerce coördinator. Deze persoon:
1. coördineert de dagelijkse e-commerce en bewaakt de prestaties van de webshop
2. stuurt het online marketingbureau aan: briefen, bewaken, terugkoppelen
3. coördineert e-mailmarketing, campagnes en online acties
4. beheert en optimaliseert CRM-processen
5. stuurt leveranciers, freelancers en externe partners aan
6. ondersteunt de eigenaar en signaleert en doorvoert procesverbeteringen

Het portal beantwoordt elke ochtend binnen 2 minuten:
"Hoe staat de shop ervoor, wat vraagt vandaag mijn aandacht, en wie moet wat doen?"

## Modules
- **Cockpit** (`/`): KPI-rij met vergelijking en doel, periodekiezer, signalen "Aandacht vandaag",
  taken en deadlines, status per externe partij.
- **Webshop** (`/webshop`): trends, kanalen, conversiefunnel, top/flop-producten, voorraad,
  retouren, technische gezondheid, SEO, dagelijkse checklist.
- **Bureau** (`/bureau`): briefings met status, campagneprestaties vs. doelen, budgetverbruik,
  feedbacklog, scorecard.
- **Campagnes** (`/campagnes`): campagnekalender, e-mailstatistieken (flows vs. campagnes),
  lijstgroei, go-live checklist, evaluaties.
- **CRM** (`/crm`): segmenten, CLV/herhaalratio/churn/NPS, flows, datakwaliteit (AVG),
  optimalisatie- en A/B-testbacklog.
- **Partners** (`/partners`): register, opdrachten, scorecard, budget en facturen.
- **Verbeteren** (`/verbeteren`): weekrapport voor de eigenaar, besluitenlog, verbeterbord met
  impact/inspanning, procesbibliotheek.

## Overkoepelend
Eén takensysteem over alle modules, filters per periode, activiteitenlog, rollen
(coördinator, eigenaar, later partner).

## Techniek
Next.js 16 App Router, TypeScript, Tailwind 4, Vercel; later Supabase met RLS.
Fase 1: alle data uit één getypeerde datalaag (`src/lib/data/`) met mockdata, zodat elke bron
later vervangen kan worden door een koppeling (webshop, GA4, Search Console, Google Ads,
Meta Ads, e-mailplatform, CRM, bol.com, voorraad/ERP).

## Acceptatiecriteria
- Vanuit de cockpit is elk signaal om te zetten in een taak met eigenaar.
- Een briefing aan het bureau is aan te maken, te volgen en te evalueren.
- De campagnekalender toont alle acties van de komende 3 maanden.
- Het weekrapport voor de eigenaar is met één klik te genereren.
- Geen hardcoded cijfers in componenten.
