"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Gauge, Handshake, LayoutDashboard, Mail, Megaphone, Settings, ShoppingBag, Sparkles, Users } from "lucide-react";
import { PERIODES } from "@/lib/data";

export const NAV = [
  { href: "/", label: "Cockpit", Icon: LayoutDashboard, taak: "Overzicht van vandaag" },
  { href: "/webshop", label: "Webshop", Icon: ShoppingBag, taak: "Dagelijkse e-commerce en prestaties" },
  { href: "/bureau", label: "Marketingbureau", Icon: Megaphone, taak: "Briefen, bewaken, terugkoppelen" },
  { href: "/campagnes", label: "Campagnes & e-mail", Icon: Mail, taak: "E-mail, campagnes en acties" },
  { href: "/crm", label: "CRM", Icon: Users, taak: "Klantprocessen beheren en optimaliseren" },
  { href: "/partners", label: "Partners", Icon: Handshake, taak: "Leveranciers, freelancers, partners" },
  { href: "/verbeteren", label: "Eigenaar & verbeteren", Icon: Sparkles, taak: "Rapportage, besluiten, processen" },
  { href: "/koppelingen", label: "Koppelingen", Icon: Settings, taak: "Databronnen" },
];

function useMetPeriode() {
  const params = useSearchParams();
  const periode = params.get("periode");
  return (href: string) => (periode ? `${href}?periode=${periode}` : href);
}

export function Sidebar() {
  const pad = usePathname();
  const metPeriode = useMetPeriode();
  return (
    <nav aria-label="Hoofdmenu" className="flex flex-col gap-1">
      <Link href={metPeriode("/")} className="mb-6 block px-3 pt-2">
        <Image src="/blezi-logo.svg" alt="Blèzi" width={120} height={14} priority />
        <span className="mt-2 flex items-center gap-1.5 text-xs text-ink-2">
          <Gauge size={13} aria-hidden /> Analytics portal
        </span>
      </Link>
      {NAV.map(({ href, label, Icon }) => {
        const actief = href === "/" ? pad === "/" : pad.startsWith(href);
        return (
          <Link
            key={href}
            href={metPeriode(href)}
            aria-current={actief ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
              actief ? "bg-brand text-white" : "text-ink hover:bg-black/5"
            }`}
          >
            <Icon size={16} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pad = usePathname();
  const metPeriode = useMetPeriode();
  return (
    <nav aria-label="Hoofdmenu" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
      {NAV.map(({ href, label }) => {
        const actief = href === "/" ? pad === "/" : pad.startsWith(href);
        return (
          <Link
            key={href}
            href={metPeriode(href)}
            aria-current={actief ? "page" : undefined}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${actief ? "bg-brand text-white" : "border border-black/10 bg-surface"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PeriodePicker() {
  const pad = usePathname();
  const params = useSearchParams();
  const huidig = params.get("periode") ?? "30d";
  return (
    <div role="group" aria-label="Periode" className="inline-flex rounded-lg border border-black/10 bg-surface p-0.5 text-sm">
      {PERIODES.map((p) => (
        <Link
          key={p.id}
          href={`${pad}?periode=${p.id}`}
          aria-current={huidig === p.id ? "true" : undefined}
          className={`rounded-md px-3 py-1.5 ${huidig === p.id ? "bg-brand text-white" : "text-ink-2 hover:text-ink"}`}
          scroll={false}
        >
          {p.label}
        </Link>
      ))}
    </div>
  );
}
