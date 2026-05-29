"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, HelpCircle, Sparkles, Flame, Shield, ArrowRight } from "lucide-react";

export default function PricingBoard() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: "Free",
      priceMonthly: 0,
      priceAnnual: 0,
      desc: "Basis-Präsenz für lokale Dienstleister und kleine Nebengewerbe.",
      features: [
        "Einfaches Anbieterprofil",
        "Maximal 3 Galeriebilder",
        "Sofortige E-Mail-Benachrichtigung bei neuen Anfragen",
        "Unverifiziertes Profil-Badge",
        "Standard-Antwortzeit-Anzeige"
      ],
      notIncluded: [
        "Kultur-Matching Filter-Boost",
        "AI Vendor Response Agent (E-Mail Entwürfe)",
        "Premium Platzierung in Suchergebnissen",
        "Detaillierte Anfragen-Analysen & Statistiken",
        "WhatsApp-Direktkontakt-Schaltfläche"
      ],
      buttonText: "Kostenlos starten",
      highlight: false,
      color: "border-card-border bg-card-bg-solid"
    },
    {
      name: "Starter",
      priceMonthly: 49,
      priceAnnual: 39,
      desc: "Ideal für selbstständige Fotografen, DJs und Deko-Teams.",
      features: [
        "Erweitertes Anbieterprofil",
        "Bis zu 10 Galeriebilder",
        "Kultur- & Ritual-Tags im Profil",
        "Verifiziertes Profil-Badge (Verified)",
        "Einfache Profil-Zugriffsstatistiken",
        "Standard E-Mail-Support"
      ],
      notIncluded: [
        "AI Vendor Response Agent (E-Mail Entwürfe)",
        "Premium Platzierung in Suchergebnissen",
        "Detaillierte Anfragen-Analysen & Statistiken",
        "WhatsApp-Direktkontakt-Schaltfläche"
      ],
      buttonText: "Starter buchen",
      highlight: false,
      color: "border-card-border bg-card-bg-solid"
    },
    {
      name: "Verified Pro",
      priceMonthly: 149,
      priceAnnual: 119,
      desc: "Die All-in-One Wachstums-Maschine für engagierte Hochzeitsanbieter.",
      features: [
        "Premium Anbieterprofil",
        "Unbegrenzte Bilder & Videos",
        "KI-optimiertes Profil-Setup",
        "AI Vendor Response Agent (Unbegrenzte Entwürfe)",
        "WhatsApp-Direktkontakt-Schaltfläche",
        "Vorzug bei regionaler Vermittlung",
        "Detailliertes Anfragen-Cockpit",
        "24/7 Premium Partner-Support"
      ],
      notIncluded: [
        "Matching-Boost als exklusiver Rankingfaktor",
        "Einfahren von Fahrzeugen/Pferden im Profil ausweisbar"
      ],
      buttonText: "Pro beitreten",
      highlight: true,
      color: "border-accent-gold bg-accent-gold/5 ring-1 ring-accent-gold/30 shadow-lg shadow-amber-500/5"
    },
    {
      name: "Premium Venue",
      priceMonthly: 299,
      priceAnnual: 239,
      desc: "Exklusiv für Hochzeits- & Eventlocations mit maximalem Auslastungsbedarf.",
      features: [
        "Majestätisches Location-Profil",
        "Beste Platzierung in allen Regionen",
        "AI Matching Engine Boost (+5% Sichtbarkeits-Ranking)",
        "Direkter Kontakt zu unbegrenzt vielen interessierten Paaren",
        "AI Vendor Response Agent (Unbegrenzte Entwürfe)",
        "WhatsApp- & Telefon-Hotline direkt geschaltet",
        "Persönlicher Account Manager",
        "Mitbewerber-Einblicke & Anfragen-Verlaufsanalysen"
      ],
      notIncluded: [],
      buttonText: "Location Partner werden",
      highlight: false,
      color: "border-card-border bg-card-bg-solid"
    }
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground py-20 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      
      {/* Decorative Orbs */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-accent-gold/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[10%] right-[5%] w-[400px] h-[400px] rounded-full bg-accent-rose/5 blur-[120px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-7xl relative z-10 text-center">
        
        {/* Header */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-gold/5 border border-accent-gold/20 text-accent-gold text-xs font-semibold uppercase mb-4 animate-float">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Partner-Mitgliedschaften</span>
          </div>
          <h1 className="text-4xl font-extrabold font-display text-foreground sm:text-5xl leading-tight mb-4">
            Einfache, transparente <span className="gold-gradient-text">Partner-Preise</span>
          </h1>
          <p className="text-text-muted max-w-2xl mx-auto text-sm leading-relaxed">
            Wähle den passenden Tarif für dein Unternehmen. Gewinne qualifizierte Hochzeitsanfragen mit maximaler kultureller Kompatibilität.
          </p>
        </div>

        {/* Annual/Monthly Cycle Switcher */}
        <div className="flex items-center justify-center gap-3 mb-16 select-none">
          <span className={`text-xs font-semibold ${billingCycle === 'monthly' ? 'text-foreground' : 'text-text-muted'}`}>Monatliche Abrechnung</span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
            className="w-12 h-6 rounded-full bg-card-border p-1 relative transition-all outline-none cursor-pointer"
          >
            <div className={`w-4 h-4 rounded-full gold-gradient-bg transition-all ${billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
          <span className={`text-xs font-semibold flex items-center gap-1.5 ${billingCycle === 'annual' ? 'text-accent-gold' : 'text-text-muted'}`}>
            Jährliche Abrechnung
            <span className="px-2 py-0.5 rounded bg-accent-emerald/10 text-accent-emerald text-[9px] uppercase font-bold border border-accent-emerald/20">Spare 20%</span>
          </span>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left mb-20 items-stretch">
          {plans.map((p) => {
            const price = billingCycle === 'monthly' ? p.priceMonthly : p.priceAnnual;
            return (
              <div 
                key={p.name}
                className={`p-6 sm:p-8 rounded-3xl border flex flex-col justify-between transition-all hover:scale-[1.01] ${p.color}`}
              >
                <div>
                  {/* Highlight Ribbon */}
                  {p.highlight && (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-accent-gold/10 border border-accent-gold/20 text-accent-gold text-[9px] uppercase font-bold tracking-wider mb-4 animate-pulse">
                      <Flame className="w-3 h-3 text-accent-gold" />
                      Empfohlen
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-foreground mb-2 font-display">{p.name}</h3>
                  <p className="text-xs text-text-muted mb-6 leading-relaxed min-h-[40px]">{p.desc}</p>
                  
                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-4xl font-extrabold font-mono text-foreground">{price}</span>
                    <span className="text-sm font-semibold text-text-muted">€ / Monat</span>
                  </div>

                  <hr className="border-card-border mb-8" />

                  {/* Feature Checklist */}
                  <ul className="space-y-3.5 text-xs text-foreground/80">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-accent-emerald shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                    
                    {/* Excluded features for visual contrast */}
                    {p.notIncluded.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-text-muted/40 line-through">
                        <Check className="w-4 h-4 text-text-muted/30 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing CTA button */}
                <div className="mt-10 pt-4">
                  <Link
                    href={`/vendor-dashboard?tab=billing&upgradeTo=${p.name}`}
                    className={`w-full py-3 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                      p.highlight 
                        ? "text-black gold-gradient-bg shadow-lg shadow-amber-500/15" 
                        : "bg-card-bg-solid hover:bg-card-bg-solid-hover text-foreground border border-card-border"
                    }`}
                  >
                    {p.buttonText}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            );
          })}
        </div>

        {/* Security / FAQ small footer */}
        <div className="max-w-2xl mx-auto text-center border-t border-card-border pt-12">
          <div className="flex items-center justify-center gap-2 text-xs text-text-muted mb-2 font-mono">
            <Shield className="w-4 h-4 text-accent-emerald" />
            <span>100% sichere Abrechnung über Stripe Gateway</span>
          </div>
          <p className="text-[10px] text-text-muted/80 leading-relaxed">
            Deine Abonnementzahlungen werden verschlüsselt verarbeitet. Du kannst deine Mitgliedschaft jederzeit monatlich kündigen oder anpassen. Alle Preise zzgl. gesetzlicher USt.
          </p>
        </div>

      </div>
    </div>
  );
}
