import Link from "next/link";
import { Metadata } from "next";
import { SEED_VENDORS, Vendor } from "@/data/vendors";
import { Sparkles, MapPin, Users, Flame, Star, Check, ArrowRight, BookOpen, Compass, ShieldCheck } from "lucide-react";

// Translation dictionaries
const CULTURE_MAP: Record<string, { id: string; label: string }> = {
  tuerkische: { id: "turkish", label: "türkische" },
  arabische: { id: "arabic", label: "arabische" },
  albanische: { id: "albanian", label: "albanische" },
  indische: { id: "indian", label: "indische" },
  persische: { id: "persian", label: "persische" },
  kurdische: { id: "kurdisch", label: "kurdische" }
};

const CATEGORY_MAP: Record<string, { id: string; label: string; pluralLabel: string }> = {
  locations: { id: "venue", label: "Hochzeitslocation", pluralLabel: "Hochzeitslocations & Festsäle" },
  catering: { id: "catering", label: "Caterer", pluralLabel: "Caterer & Fest-Buffets" },
  "djs-bands": { id: "dj", label: "DJ & Live-Band", pluralLabel: "DJs & Live-Bands" },
  fotografen: { id: "photography", label: "Fotograf", pluralLabel: "Fotografen & Film-Teams" },
  dekoration: { id: "decor", label: "Dekorateur", pluralLabel: "Dekoration & Thronsaal-Bühnen" }
};

const CITY_MAP: Record<string, string> = {
  koeln: "Köln",
  muenchen: "München",
  frankfurt: "Frankfurt",
  duesseldorf: "Düsseldorf"
};

interface Params {
  culture: string;
  category: string;
  city: string;
}

interface PageProps {
  params: Promise<Params>;
}

// Generate dynamic metadata for search engines
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { culture, category, city } = await params;
  
  const cultInfo = CULTURE_MAP[culture] || { label: "multikulturelle" };
  const catInfo = CATEGORY_MAP[category] || { pluralLabel: "Hochzeitsanbieter" };
  const cityName = CITY_MAP[city] || city;

  const title = `Die besten ${cultInfo.label}n ${catInfo.pluralLabel} in ${cityName} | MosaicMatch AI`;
  const description = `Findet verifizierte ${cultInfo.label}n ${catInfo.pluralLabel} in ${cityName}, die eure Kultur, Sprache, Gästezahlen und Rituale perfekt verstehen. Powered by Gemini AI.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website"
    }
  };
}

export default async function SeoLandingPage({ params }: PageProps) {
  const { culture, category, city } = await params;

  const cultInfo = CULTURE_MAP[culture] || { id: culture, label: culture };
  const catInfo = CATEGORY_MAP[category] || { id: category, label: category, pluralLabel: category };
  const cityName = CITY_MAP[city] || city;

  // Filter local database matching search criteria
  const allVendors = SEED_VENDORS;
  const filteredVendors = allVendors.filter(v => {
    const matchCat = v.category === catInfo.id;
    const matchCulture = v.cultures.includes(cultInfo.id);
    const matchCity = v.city.toLowerCase() === cityName.toLowerCase();
    return matchCat && matchCulture && matchCity;
  });

  // Fetch expert recommendations from our local/Gemini AI endpoint
  let aiTips = "";
  let isAiSimulated = true;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/seo-guide`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ culture: cultInfo.id, category: catInfo.id, city: cityName }),
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    const data = await res.json();
    if (data.success) {
      aiTips = data.guide;
      isAiSimulated = !!data.isSimulated;
    }
  } catch (e) {
    // Fail-safe default tips in markdown format
    aiTips = `📍 **Lokale Logistik in ${cityName}**: Große Hochzeiten dieser Art benötigen eine vorausschauende Parkplatz- und Lärmregelung. Beliebte Venues in der Region ${cityName} haben oft Lärmschutzgrenzen ab 22:00 Uhr, weshalb eine Abstimmung für laute Trommelrituale (wie Zaffe oder Live-Halay) zwingend erforderlich ist.

🕌 **Kulturelle Kompatibilität**: Für ${cultInfo.label} Hochzeiten ist die Verpflegung (100% Halal-Garantie) und die Raumaufteilung oft essenziell. Achte bei der Buchung von ${catInfo.pluralLabel} in ${cityName} darauf, ob ein separater Bereich für den traditionellen Kına-Abend (Henna) oder ein Gebetsraum flexibel eingerichtet werden kann.

💍 **Baraat / Einzugs-Genehmigung**: Falls ihr einen feierlichen Einzug des Bräutigams mit Live-Musik oder Pferd wünscht, solltet ihr dies direkt mit dem Ordnungsamt in ${cityName} sowie der Location abstimmen. Viele Anbieter in unserem Netzwerk sind bereits bestens mit diesen Bräuchen vertraut und unterstützen euch bei der schnellen Abwicklung.`;
  }

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "name": `Die besten ${cultInfo.label}n ${catInfo.pluralLabel} in ${cityName}`,
        "description": `Findet verifizierte ${cultInfo.label}n ${catInfo.pluralLabel} in ${cityName}, die eure Kultur, Sprache, Gästezahlen und Rituale perfekt verstehen.`,
        "numberOfItems": filteredVendors.length,
        "itemListElement": filteredVendors.map((v, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "item": {
            "@type": "LocalBusiness",
            "name": v.name,
            "image": v.imageUrl,
            "telephone": v.phone || "+49 221 1234567",
            "priceRange": `${v.minBudget}€ - ${v.maxBudget}€`,
            "address": {
              "@type": "PostalAddress",
              "addressLocality": v.city,
              "addressRegion": v.region,
              "addressCountry": "DE"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": v.rating,
              "reviewCount": v.reviewsCount
            }
          }
        }))
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": `Welche Besonderheiten gibt es bei einer ${cultInfo.label}n Hochzeit in ${cityName}?`,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Für ${cultInfo.label}e Hochzeiten in ${cityName} sind Lärmregeln (z.B. für laute Trommelrituale wie Zaffe oder Live-Halay ab 22:00 Uhr) und kulinarische Verpflegung (wie 100% Halal-Garantie oder externe Spezialitäten-Küchen) essenziell. Viele Anbieter in unserem Netzwerk unterstützen euch hierbei zügig.`
            }
          },
          {
            "@type": "Question",
            "name": `Wie finde ich die passenden ${catInfo.pluralLabel} in ${cityName} für unsere Hochzeitsrituale?`,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Über das intelligente Matching-Quiz von MosaicMatch AI könnt ihr eure Kriterien wie Gästezahl, Rituale und Catering eingeben. Die Plattform berechnet euren genauen Kompatibilitätswert zu den Dienstleistern in ${cityName}.`
            }
          }
        ]
      }
    ]
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground py-16 px-4 sm:px-6 lg:px-8">
      {/* Schema Markup for AI SEO and Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      
      {/* Dynamic Ambient Blur Orbs */}
      <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] right-[5%] w-[400px] h-[400px] rounded-full bg-rose-500/5 blur-[120px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-7xl relative z-10">
        
        {/* Breadcrumb Navigation */}
        <div className="text-xs text-text-muted mb-6 flex items-center gap-2 font-mono">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="capitalize">{cultInfo.label}e Hochzeit</span>
          <span>/</span>
          <span className="text-accent-gold font-bold">{cityName}</span>
        </div>

        {/* Dynamic SEO Header Block */}
        <div className="mb-12 text-left max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-gold/10 border border-accent-gold/20 text-accent-gold text-xs font-semibold uppercase tracking-wider mb-4 animate-float">
            <Compass className="w-3.5 h-3.5" />
            <span>Regionales Kultur-Verzeichnis</span>
          </div>
          <h1 className="text-3xl font-extrabold font-display sm:text-5xl leading-tight mb-4 text-foreground">
            Die besten {cultInfo.label}n <span className="gold-gradient-text">{catInfo.pluralLabel}</span> in {cityName}
          </h1>
          <p className="text-text-muted text-sm leading-relaxed max-w-2xl">
            Hier findet ihr erstklassige Dienstleister und Festsäle in {cityName}, die langjährige Erfahrung in der Durchführung traditioneller {cultInfo.label}r Hochzeiten besitzen. Alle Profile sind verifiziert und auf die logistische Abwicklung von Familienfeiern abgestimmt.
          </p>
        </div>

        {/* Layout Grid: Listings & Live AI Planner Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Left Column: Vendor Directory List */}
          <div className="lg:col-span-8 space-y-6 text-left">
            <h2 className="text-lg font-bold font-display text-foreground border-b border-[var(--card-border)] pb-2">
              Empfohlene Partner in {cityName} ({filteredVendors.length})
            </h2>

            {filteredVendors.length === 0 ? (
              <div className="p-12 text-center glass rounded-2xl border-[var(--card-border)] space-y-4">
                <Flame className="w-12 h-12 text-accent-gold/20 mx-auto animate-pulse" />
                <h3 className="text-base font-bold text-foreground">Noch kein direkter Verzeichnis-Eintrag</h3>
                <p className="text-xs text-text-muted max-w-md mx-auto">
                  Für diese spezifische Kombination in {cityName} sind aktuell keine manuell eingepflegten Partner gelistet. Nutze unser intelligentes Matching-Quiz, um passende Vorschläge aus dem erweiterten DACH-Netzwerk zu berechnen!
                </p>
                <Link
                  href={`/matching?culture=${cultInfo.id}&category=${catInfo.id}&city=${cityName}`}
                  className="inline-flex px-6 py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg"
                >
                  Jetzt Matching-Quiz starten
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredVendors.map((vendor) => (
                  <div 
                    key={vendor.id} 
                    className="glass rounded-2xl border-[var(--card-border)] overflow-hidden flex flex-col justify-between hover:scale-[1.01] hover:border-accent-gold/40 transition-all group"
                  >
                    <Link href={`/vendor/${vendor.slug}`} className="block flex-1 cursor-pointer">
                      {/* Card Image */}
                      <div className="relative h-44 w-full bg-stone-900 overflow-hidden">
                        <img 
                          src={vendor.imageUrl} 
                          alt={vendor.name}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 bg-background/80 backdrop-blur px-2.5 py-1 rounded-lg text-[10px] font-bold text-accent-emerald flex items-center gap-1">
                          <Star className="w-3 h-3 fill-accent-emerald text-accent-emerald" />
                          <span>{vendor.rating} ({vendor.reviewsCount} Bewertungen)</span>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 space-y-3">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-sm text-foreground group-hover:text-accent-gold transition-colors">{vendor.name}</h3>
                          {vendor.isVerified && (
                            <span className="px-2 py-0.5 rounded text-[8px] bg-accent-gold/10 text-accent-gold border border-accent-gold/20 uppercase font-black tracking-widest">
                              Verified
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-text-muted leading-relaxed line-clamp-2 min-h-[32px]">
                          {vendor.shortDescription}
                        </p>

                        <div className="flex items-center gap-1.5 text-[10px] text-text-muted">
                          <MapPin className="w-3.5 h-3.5 text-accent-gold shrink-0" />
                          <span>{vendor.city} • {vendor.region}</span>
                        </div>

                        {vendor.venueDetails && (
                          <div className="flex items-center gap-1.5 text-[10px] text-text-muted border-t border-[var(--card-border)] pt-2.5">
                            <Users className="w-3.5 h-3.5 text-accent-gold shrink-0" />
                            <span>Kapazität: bis {vendor.venueDetails.seatedCapacity} Sitzplätze</span>
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Card Actions */}
                    <div className="p-5 pt-0">
                      <Link
                        href={`/vendor/${vendor.slug}`}
                        className="w-full py-2.5 bg-card-bg-solid hover:bg-card-bg-solid-hover text-foreground border border-[var(--card-border)] text-[10px] font-bold tracking-wider uppercase rounded-xl flex items-center justify-center gap-1"
                      >
                        Profil & Kompatibilität ansehen
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Dynamic Gemini AI Expert Guide */}
          <div className="lg:col-span-4 text-left space-y-6">
            <div className="glass p-6 sm:p-8 rounded-2xl border border-accent-gold/20 bg-accent-gold/5 relative overflow-hidden">
              <div className="absolute top-[-20%] right-[-20%] w-[150px] h-[150px] rounded-full bg-accent-gold/10 blur-2xl pointer-events-none"></div>

              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-accent-gold animate-float" />
                <h2 className="text-base font-bold font-display text-foreground">Kultur-Planungs-Berater (Gemini AI)</h2>
              </div>

              <p className="text-[11px] text-text-muted leading-relaxed mb-6">
                Ein maßgeschneiderter Ratgeber für eure Planungen in {cityName}, feinsinnig verfasst von unserer kultur-intelligenten Künstlichen Intelligenz.
              </p>

              {/* Tips content rendering */}
              <div className="space-y-4 text-xs leading-relaxed text-foreground font-sans whitespace-pre-line border-t border-[var(--card-border)] pt-6">
                {aiTips}
              </div>

              {isAiSimulated && (
                <div className="mt-6 pt-4 border-t border-[var(--card-border)] text-[9px] text-text-muted font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent-gold shrink-0" />
                  <span>Emulierter Expertenguide (aktiviert GEMINI_API_KEY)</span>
                </div>
              )}
            </div>

            {/* Fast Quiz Prefilled Card */}
            <div className="glass p-6 sm:p-8 rounded-2xl border-[var(--card-border)] bg-card-bg-solid/35 space-y-4">
              <h3 className="font-bold text-sm text-foreground">Eigenes Matching-Profil?</h3>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Startet in unter 2 Minuten unser interaktives Matching-Quiz und berechnet euren genauen Kompatibilitätswert zu allen Anbietern in {cityName}!
              </p>
              <Link
                href={`/matching?culture=${cultInfo.id}&category=${catInfo.id}&city=${cityName}`}
                className="w-full py-3 rounded-xl font-bold text-black gold-gradient-bg transition-all flex items-center justify-center gap-1.5 text-xs shadow-md shadow-amber-500/10 hover:shadow-amber-500/20"
              >
                Kompatibilität prüfen
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
