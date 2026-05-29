import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import ThemeToggle from "./components/ThemeToggle";
import MobileBottomNav from "./components/MobileBottomNav";
import ToastProvider from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "MosaicMatch — Türkische, Arabische & Kulturelle Hochzeiten planen",
  description: "Findet Festsäle, Caterer und Dienstleister die eure Kultur, Sprache und Traditionen wirklich verstehen. Die Hochzeitsplattform für kulturelle Großfeiern in Deutschland.",
  keywords: ["türkische hochzeit", "arabische hochzeit", "kulturelle hochzeit", "halal wedding", "hochzeitsplanung", "kına gecesi", "hochzeit location"],
  authors: [{ name: "MosaicMatch" }],
  openGraph: {
    title: "MosaicMatch — Kulturelle Traumhochzeiten",
    description: "Festsäle, Caterer & Dienstleister, die eure Traditionen verstehen. Für Türkische, Arabische, Albanische & Indische Hochzeiten in Deutschland.",
    url: "https://mosaicmatch.ai",
    siteName: "MosaicMatch",
    locale: "de_DE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="h-full scroll-smooth dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const saved = localStorage.getItem("theme");
                const initial = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
                document.documentElement.classList.toggle("dark", initial === "dark");
              } catch (_) {}
            `
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">

        {/* ── Airbnb-style Clean Navbar ── */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-b border-line">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-[61px] items-center justify-between">

              {/* Brand */}
              <Link href="/" className="flex items-center gap-1.5 select-none group shrink-0" aria-label="MosaicMatch Startseite">
                <span className="text-[18px] font-display font-semibold tracking-tight text-foreground">
                  <span className="gold-gradient-text">Mosaic</span>Match
                </span>
                <span className="hidden sm:inline px-1.5 py-0.5 rounded-md text-[8px] uppercase font-bold tracking-widest bg-accent-gold/10 text-accent-gold border border-accent-gold/22">
                  Beta
                </span>
              </Link>

              {/* Mini Search — center, shows on desktop */}
              <div className="hidden lg:flex items-center flex-1 max-w-sm mx-8">
                <Link
                  href="/matching"
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full border border-line bg-surface hover:shadow-md transition-shadow text-text-muted text-[13px] font-medium"
                >
                  <span className="flex-1">Beschreibt eure Hochzeit</span>
                  <div className="w-8 h-8 rounded-full bg-accent-gold flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                    </svg>
                  </div>
                </Link>
              </div>

              {/* Right */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Mobile search */}
                <Link
                  href="/matching"
                  className="lg:hidden p-2.5 rounded-full border border-line text-foreground hover:bg-surface transition-all"
                  aria-label="Suche öffnen"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </Link>

                <ThemeToggle />

                {/* Vendor — subtle text link, barely visible */}
                <Link
                  href="/vendor-dashboard"
                  className="hidden md:block text-[12px] font-medium text-text-subtle hover:text-text-muted transition-colors px-2"
                >
                  Anbieter
                </Link>

                {/* User menu style button */}
                <Link
                  href="/app/checkliste"
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-line bg-surface-raised hover:shadow-md transition-shadow text-[13px] font-semibold text-foreground"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                  <div className="w-7 h-7 rounded-full bg-foreground flex items-center justify-center text-background text-[11px] font-bold">
                    💍
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-grow pt-[61px] pb-16 md:pb-0">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <MobileBottomNav />

        {/* Global Toast Notifications */}
        <ToastProvider />

        {/* ── Warm Footer — Airbnb inspired ── */}
        <footer className="border-t border-line bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12 text-left">

              {/* Brand */}
              <div className="space-y-4">
                <Link href="/" className="flex items-center gap-1.5 select-none">
                  <span className="text-[17px] font-display font-semibold text-foreground">
                    <span className="gold-gradient-text">Mosaic</span>Match
                  </span>
                </Link>
                <p className="text-[12.5px] text-text-muted leading-relaxed max-w-xs">
                  Die Plattform für kulturelle Traumhochzeiten in Deutschland. Über 11 Kulturen und Traditionen.
                </p>
              </div>

              {/* Entdecken */}
              <div>
                <h4 className="font-semibold text-foreground text-[12px] mb-4">Entdecken</h4>
                <ul className="space-y-3 text-[12.5px]">
                  {[
                    { href: "/",               label: "Startseite"         },
                    { href: "/matching",        label: "Kultur-Matching"    },
                    { href: "/app/checkliste",  label: "Planungs-Studio"    },
                    { href: "/app/favoriten",   label: "Meine Favoriten"    },
                  ].map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="text-text-muted hover:text-foreground transition-colors">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Planen */}
              <div>
                <h4 className="font-semibold text-foreground text-[12px] mb-4">Planen</h4>
                <ul className="space-y-3 text-[12.5px]">
                  {[
                    { href: "/app/checkliste", label: "Hochzeits-Checkliste" },
                    { href: "/app/budget",     label: "Budgetplaner"         },
                    { href: "/app/gaeste",     label: "Gästeliste & RSVP"   },
                    { href: "/app/matches",    label: "Matches verwalten"    },
                  ].map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="text-text-muted hover:text-foreground transition-colors">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Für Anbieter */}
              <div>
                <h4 className="font-semibold text-foreground text-[12px] mb-4">Für Hochzeitsanbieter</h4>
                <p className="text-[12.5px] text-text-muted leading-relaxed mb-4">
                  Ihr seid Location oder Dienstleister? Gewinnt Anfragen von Paaren, die eure Leistungen wirklich suchen.
                </p>
                <Link
                  href="/preise"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-foreground underline underline-offset-4 hover:text-accent-gold transition-colors"
                >
                  Jetzt Anbieter werden →
                </Link>
              </div>
            </div>

            {/* Bottom */}
            <div className="border-t border-line pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11.5px] text-text-subtle">
              <p>© {new Date().getFullYear()} MosaicMatch. Alle Rechte vorbehalten.</p>
              <div className="flex items-center gap-5">
                <Link href="/vendor-dashboard" className="hover:text-text-muted transition-colors">Anbieter-Login</Link>
                <Link href="/preise"           className="hover:text-text-muted transition-colors">Tarife</Link>
                <Link href="/admin/agent-logs" className="hover:text-text-muted transition-colors flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald inline-block" />
                  System
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
