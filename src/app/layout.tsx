import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { MobileNav, Sidebar } from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Blèzi Analytics Portal", template: "%s · Blèzi Analytics Portal" },
  description: "Werkomgeving voor e-commerce, marketing, CRM en partners van Blèzi.",
  robots: { index: false, follow: false },
};

// Datums ("vandaag", deadlines) blijven actueel: pagina's elk uur opnieuw opbouwen.
export const revalidate = 3600;

export const viewport: Viewport = {
  themeColor: "#f6f6f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className="h-full antialiased">
      <body className="min-h-full">
        <div className="mx-auto flex max-w-[1440px] gap-8 px-4 py-6 lg:px-8">
          <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-56 shrink-0 lg:block">
            <Suspense>
              <Sidebar />
            </Suspense>
          </aside>
          <main className="min-w-0 flex-1">
            <Suspense>
              <MobileNav />
            </Suspense>
            {children}
            <footer className="mt-12 border-t border-line pt-4 text-xs text-ink-2">
              Fase 1 · alle cijfers zijn voorbeelddata. Zie Koppelingen voor de databronnen.
            </footer>
          </main>
        </div>
      </body>
    </html>
  );
}
