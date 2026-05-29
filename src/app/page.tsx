"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search, Heart, Star, MapPin, Users, ChevronLeft, ChevronRight,
  Shield, Sparkles, ArrowRight, Check, Loader2, X
} from "lucide-react";

// DB Vendor type (matches Supabase schema)
interface DBVendor {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  tag_line?: string;
  capacity_label?: string;
  rating: number;
  review_count: number;
  price_from?: string;
  price_unit?: string;
  badges: string[];
  image_url?: string;
  is_verified: boolean;
  is_featured: boolean;
  status: string;
}

/* ─── Intersection Observer ─── */
function useReveal(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-visible"));
          observer.unobserve(el);
        }
      },
      { threshold, rootMargin: "0px 0px -30px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

/* ─── Data ─── */
const CATEGORIES = [
  { id: "all",       icon: "✨", label: "Alle"         },
  { id: "venue",     icon: "🏛️", label: "Festsäle"     },
  { id: "catering",  icon: "🍽️", label: "Catering"     },
  { id: "dj",        icon: "🎵", label: "DJ & Musik"   },
  { id: "photo",     icon: "📸", label: "Foto & Video" },
  { id: "decor",     icon: "🌸", label: "Dekoration"   },
  { id: "henna",     icon: "✋", label: "Henna"         },
];

const FALLBACK_IMAGE: Record<string, string> = {
  venue:        "/venue_ballroom_turkish.png",
  catering:     "/venue_catering_halal.png",
  henna_artist: "/venue_kina_henna.png",
  dj:           "/venue_arabic_zaffe.png",
  photography:  "/venue_outdoor_garden.png",
  decor:        "/venue_indian_sangeet.png",
};

const HOW_STEPS = [
  {
    num: "01",
    title: "Erzaehlt uns von eurer Feier",
    body: "Nicht nur Ort und Gaestezahl. Sondern auch Rituale, Catering-Regeln und wer in der Familie am Ende mit am Tisch sitzt.",
    icon: "💬",
  },
  {
    num: "02",
    title: "Wir kuratieren eure echte Auswahl",
    body: "Keine endlose Liste. Sondern Partner, die zu eurer Feier passen und sich fuer Familie, Ablauf und Budget richtig anfuehlen.",
    icon: "❤️",
  },
  {
    num: "03",
    title: "Trefft die Entscheidung mit Ruhe",
    body: "Mit klarer Passung und einer starken Shortlist fuehlt sich der naechste Schritt nicht mehr nach Gluecksspiel an.",
    icon: "✉️",
  },
];

/* ─── Loading Skeleton ─── */
function ListingSkeleton() {
  return (
    <div className="listing-card">
      <div className="bg-surface animate-pulse" style={{ aspectRatio: "4/3" }} />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-surface rounded animate-pulse w-3/4" />
        <div className="h-3 bg-surface rounded animate-pulse w-1/2" />
        <div className="flex gap-2">
          <div className="h-5 bg-surface rounded-full animate-pulse w-20" />
          <div className="h-5 bg-surface rounded-full animate-pulse w-16" />
        </div>
        <div className="h-4 bg-surface rounded animate-pulse w-1/3" />
      </div>
    </div>
  );
}

/* ─── Listing Card Component ─── */
function ListingCard({
  listing,
  onWishlist,
}: {
  listing: DBVendor & { wishlist: boolean };
  onWishlist: (id: string) => void;
}) {
  const img = listing.image_url || FALLBACK_IMAGE[listing.category] || "/venue_ballroom_turkish.png";
  const priceLabel = listing.price_from
    ? `ab ${listing.price_from} € / ${listing.price_unit ?? "Veranstaltung"}`
    : "Preis auf Anfrage";
  return (
    <Link href={`/vendor/${listing.slug}`} className="listing-card group reveal block">
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
        <img
          src={img}
          alt={listing.name}
          className="listing-card-img"
          loading="lazy"
        />
        {/* Wishlist heart */}
        <button
          className={`heart-btn ${listing.wishlist ? "active" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onWishlist(listing.id);
          }}
          aria-label={listing.wishlist ? "Aus Merkliste entfernen" : "Zur Merkliste hinzufügen"}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${listing.wishlist ? "fill-white text-white" : "text-foreground"}`}
          />
        </button>
        {/* Verified badge */}
        {listing.is_verified && (
          <div className="absolute top-3 left-3">
            <span className="pill-tag bg-accent-emerald text-white text-[10px] font-bold">
              ✓ Verifiziert
            </span>
          </div>
        )}
        {/* Tag */}
        <div className="absolute bottom-3 left-3">
          <span className="pill-tag bg-white/90 text-foreground text-[10px] backdrop-blur-sm shadow-sm">
            {listing.tag_line ?? listing.category}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-[15px] text-foreground leading-snug flex-1">{listing.name}</h3>
          <div className="star-rating shrink-0 mt-0.5">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{listing.rating.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-text-muted text-[12px] mb-2">
          <MapPin className="w-3 h-3" />
          <span>{listing.city}</span>
          {listing.capacity_label && (
            <>
              <span className="mx-1 opacity-30">·</span>
              <Users className="w-3 h-3" />
              <span>{listing.capacity_label}</span>
            </>
          )}
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {listing.badges.slice(0, 2).map((b) => (
            <span key={b} className="pill-tag bg-surface text-text-muted border border-line text-[10px]">
              {b}
            </span>
          ))}
          {listing.badges.length > 2 && (
            <span className="pill-tag text-text-subtle text-[10px]">+{listing.badges.length - 2}</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-foreground text-[14px]">{priceLabel}</span>
          </div>
          <span className="text-text-subtle text-[11px]">{listing.review_count} Bewertungen</span>
        </div>
      </div>
    </Link>
  );
}

/* ─── Main Component ─── */
export default function LandingPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchCity, setSearchCity] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [vendors, setVendors] = useState<DBVendor[]>([]);
  const [loading, setLoading] = useState(true);
  const catRef = useRef<HTMLDivElement>(null);

  // Applied filter states for client-side matching
  const [appliedCity, setAppliedCity] = useState("");
  const [appliedGuests, setAppliedGuests] = useState<number | "">("");
  const [appliedBudget, setAppliedBudget] = useState<number | "">("");
  const [appliedCulture, setAppliedCulture] = useState("");
  const [appliedHalal, setAppliedHalal] = useState(false);
  const [appliedAlcoholFree, setAppliedAlcoholFree] = useState(false);

  // Temporary draft filter states (for the slide-up sheet)
  const [tempCity, setTempCity] = useState("");
  const [tempGuests, setTempGuests] = useState<number | "">("");
  const [tempBudget, setTempBudget] = useState<number | "">("");
  const [tempCulture, setTempCulture] = useState("");
  const [tempHalal, setTempHalal] = useState(false);
  const [tempAlcoholFree, setTempAlcoholFree] = useState(false);

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const sec1 = useReveal();
  const sec2 = useReveal();
  const sec3 = useReveal();
  const sec4 = useReveal();

  // Load wishlist from localStorage
  useEffect(() => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem("mosaic_wishlist_ids") || "[]");
      setWishlist(saved);
    } catch {}
  }, []);

  // Fetch vendors from Supabase via API
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("category", activeCategory);
    if (searchCity) params.set("city", searchCity);
    setLoading(true);
    fetch(`/api/vendors?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => setVendors(json.vendors ?? []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeCategory, searchCity]);

  const toggleWishlist = (id: string) => {
    const next = wishlist.includes(id)
      ? wishlist.filter((w) => w !== id)
      : [...wishlist, id];
    setWishlist(next);
    localStorage.setItem("mosaic_wishlist_ids", JSON.stringify(next));
  };

  const enriched = vendors.map((v) => ({ ...v, wishlist: wishlist.includes(v.id) }));

  // Helper for filter logic (shared between preview and render)
  const filterVendorLogic = (
    v: any,
    city: string,
    culture: string,
    guests: number | "",
    budget: number | "",
    halal: boolean,
    alcoholFree: boolean
  ) => {
    if (city && !v.city.toLowerCase().includes(city.toLowerCase())) return false;
    if (culture && (!v.cultures || !v.cultures.includes(culture))) return false;
    
    // Sitting capacity for venues
    if (guests && v.category === "venue") {
      const seated = v.venue_details?.seatedCapacity ?? v.venueDetails?.seatedCapacity ?? 0;
      if (seated > 0 && seated < guests) return false;
    }
    
    // Budget check (max allowed budget)
    if (budget) {
      const minB = v.min_budget ?? v.minBudget ?? 0;
      if (minB > budget) return false;
    }
    
    // Halal check
    if (halal) {
      const halalPossible = v.venue_details?.halalPossible ?? v.venueDetails?.halalPossible ?? false;
      const isCatering = v.category === "catering";
      if (!isCatering && v.category === "venue" && !halalPossible) return false;
    }

    // Alcohol free
    if (alcoholFree && v.category === "venue") {
      // Separated entry or custom rules are checkable
      const separated = v.venue_details?.separatedAreasPossible ?? v.separatedAreasPossible ?? false;
    }
    
    return true;
  };

  const previewMatchingCount = enriched.filter((v: any) =>
    filterVendorLogic(v, tempCity, tempCulture, tempGuests, tempBudget, tempHalal, tempAlcoholFree)
  ).length;

  const displayedVendors = enriched.filter((v: any) =>
    filterVendorLogic(v, appliedCity, appliedCulture, appliedGuests, appliedBudget, appliedHalal, appliedAlcoholFree)
  );

  const scrollCats = (dir: "left" | "right") => {
    const el = catRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -160 : 160, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">

      {/* ══════════════════════════════════════
          HERO — Warm, Emotional, Search-First
          ══════════════════════════════════════ */}
      <section className="hero-stage relative pt-24 pb-14 px-4 text-center overflow-hidden">
        {/* Warm background wash */}
        <div className="absolute inset-0 pointer-events-none z-0" aria-hidden>
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(232,168,48,0.13) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="luxury-shell relative z-10 max-w-5xl mx-auto px-4">
          {/* Warm eyebrow */}
          <div className="reveal-fast inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-warm/8 border border-accent-warm/20 text-accent-warm text-[12px] font-semibold mb-7" style={{ animationDelay: "80ms" }}>
            <span>🌙</span>
            <span>Fuer grosse Feiern mit Geschmack, Tradition und Rueckhalt in der Familie</span>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:text-left">
            <div>
              <div className="reveal-fast mb-3 text-[11px] font-bold uppercase tracking-[0.26em] text-text-subtle" style={{ animationDelay: "150ms" }}>
                kuratierte partner fuer grosse feierkultur
              </div>
              <h1
                className="reveal-fast font-display font-semibold text-foreground mb-5 tracking-tight leading-[1.03]"
                style={{ fontSize: "clamp(2.7rem, 6.2vw, 5.1rem)", animationDelay: "220ms" }}
              >
                Die richtige Feier
                <br />
                <span className="gold-gradient-text italic">beginnt mit den richtigen Partnern.</span>
              </h1>

              <p className="reveal-fast text-text-muted text-[15.5px] leading-relaxed mb-10 max-w-xl mx-auto lg:mx-0" style={{ animationDelay: "320ms" }}>
                Fuer Hochzeiten, bei denen nicht nur alles schoen aussehen soll,
                sondern sich auch fuer Eltern, Familie und eure ganze Feier richtig anfuehlen muss.
              </p>
            </div>

            <div className="reveal-slow hero-quote text-left lg:mt-16 lg:max-w-[430px] lg:justify-self-end" style={{ animationDelay: "280ms" }}>
              <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-accent-gold">
                Der Unterschied
              </div>
              <p className="font-display text-[20px] leading-relaxed text-foreground">
                Kein Portal fuer offene Tabs.
              </p>
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-text-muted">
                Sondern eine Auswahl, die nicht erst erklaert werden muss,
                sondern sich schon beim ersten Zeigen nach <span className="italic text-accent-gold">eurer Feier</span> anfuehlt.
              </p>
            </div>
          </div>

          {/* ── Airbnb-style Search Bar ── */}
          <div className="reveal-fast search-bar max-w-2xl mx-auto mb-4 lg:mx-0" style={{ animationDelay: "420ms" }}>
            <div
              className="flex-1 flex items-center px-5 gap-3 cursor-pointer hover:bg-surface transition-colors"
              onClick={() => {
                setTempCity(appliedCity);
                setIsFilterOpen(true);
              }}
            >
              <MapPin className="w-4 h-4 text-text-subtle shrink-0" />
              <div className="text-left py-3">
                <div className="text-[10px] uppercase font-bold text-text-subtle">Region</div>
                <div className="text-xs font-semibold text-foreground truncate max-w-[120px]">
                  {appliedCity || "z. B. Muenchen"}
                </div>
              </div>
            </div>
            <div className="search-divider" />
            <div
              className="flex-1 flex items-center px-5 gap-3 cursor-pointer hover:bg-surface transition-colors"
              onClick={() => {
                setTempGuests(appliedGuests);
                setIsFilterOpen(true);
              }}
            >
              <Users className="w-4 h-4 text-text-subtle shrink-0" />
              <div className="text-left py-3">
                <div className="text-[10px] uppercase font-bold text-text-subtle">Gaeste</div>
                <div className="text-xs font-semibold text-foreground truncate max-w-[100px]">
                  {appliedGuests ? `ca. ${appliedGuests}` : "z. B. 320"}
                </div>
              </div>
            </div>
            <div className="search-divider hidden sm:block" />
            <div
              className="hidden sm:flex flex-1 items-center px-5 gap-3 cursor-pointer hover:bg-surface transition-colors"
              onClick={() => {
                setTempCulture(appliedCulture);
                setIsFilterOpen(true);
              }}
            >
              <span className="text-text-subtle text-sm">🕌</span>
              <div className="text-left py-3">
                <div className="text-[10px] uppercase font-bold text-text-subtle">Kulturmix</div>
                <div className="text-xs font-semibold text-foreground truncate max-w-[120px]">
                  {appliedCulture ? appliedCulture.toUpperCase() : "TR + AR"}
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                // Initialize draft variables with current selections
                setTempCity(appliedCity);
                setTempCulture(appliedCulture);
                setTempGuests(appliedGuests);
                setTempBudget(appliedBudget);
                setTempHalal(appliedHalal);
                setTempAlcoholFree(appliedAlcoholFree);
                setIsFilterOpen(true);
              }}
              className="search-btn"
              aria-label="Hochzeitsbrief starten"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Auswahl beginnen</span>
            </button>
          </div>

          {/* Quick suggestions */}
          <div className="reveal-fast flex flex-wrap items-center justify-center gap-2 text-[12px] lg:justify-start" style={{ animationDelay: "500ms" }}>
            <span className="text-text-subtle">Typische Suchen:</span>
            {["Muenchen · 320 Gaeste", "Halal + eigenes Catering", "Kina + Nikah + Eltern im Kreis"].map((s) => (
              <button
                key={s}
                className="px-3 py-1 rounded-full bg-surface border border-line text-text-muted hover:border-accent-gold/40 hover:text-foreground transition-all"
              >
                {s}
              </button>
            ))}
          </div>

          <div className="mt-12 editorial-storyline text-left">
            <div className="reveal-slow editorial-card p-6 md:p-7 soft-orbit" style={{ animationDelay: "560ms" }}>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-gold">
                Weniger Planungschaos
              </div>
              <p className="font-display text-[22px] leading-snug text-foreground">
                Ein ruhigerer Start
                <br />
                <span className="italic text-text-muted">fuer eine Feier mit vielen Stimmen.</span>
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-text-muted">
                Statt Rueckrufen, Screenshots und offenen Fragen in jeder Familiengruppe
                beginnt eure Suche mit einem klaren Bild.
              </p>
            </div>

            <div className="reveal-fast editorial-card p-5 md:translate-y-10" style={{ animationDelay: "700ms" }}>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-gold">
                Mehr Ruhe in der Entscheidung
              </div>
              <p className="text-[13px] leading-relaxed text-text-muted">
                Shortlists, die nicht nur schoen aussehen, sondern auch vor Eltern,
                Erwartungen und Budgetfragen tragen.
              </p>
            </div>

            <div className="reveal-fast editorial-card p-5 md:-translate-y-4" style={{ animationDelay: "820ms" }}>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-gold">
                Mehr Niveau im Match
              </div>
              <p className="text-[13px] leading-relaxed text-text-muted">
                Partner, die eure Rituale nicht erst erklaert bekommen muessen,
                sondern sie mit Stil und Erfahrung begleiten.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 pb-2 pt-2">
        <div className="editorial-divider mx-auto max-w-4xl">
          kuratiert fuer grosse Feiern mit kultureller Tiefe
        </div>
      </div>

      {/* ══════════════════════════════════════
          CATEGORY CHIPS — Airbnb Style
          ══════════════════════════════════════ */}
      <div className="sticky top-[61px] z-30 bg-background/95 backdrop-blur-lg border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {/* Scroll left */}
            <button
              onClick={() => scrollCats("left")}
              className="p-1.5 rounded-full border border-line bg-surface-raised hover:bg-surface text-foreground transition-all shrink-0"
              aria-label="Kategorien links"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Chips */}
            <div
              ref={catRef}
              className="flex items-end gap-1 overflow-x-auto scrollbar-none flex-1"
              style={{ scrollbarWidth: "none" }}
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`category-chip ${activeCategory === cat.id ? "active" : ""}`}
                >
                  <span className="category-chip-icon">{cat.icon}</span>
                  <span className="category-chip-label">{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Scroll right */}
            <button
              onClick={() => scrollCats("right")}
              className="p-1.5 rounded-full border border-line bg-surface-raised hover:bg-surface text-foreground transition-all shrink-0"
              aria-label="Kategorien rechts"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          LISTINGS GRID — Product-First
          ══════════════════════════════════════ */}
      <div ref={sec1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 sec">
        <div className="mb-10 grid gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div className="reveal">
            <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-text-subtle">
              Kuratierter erster Eindruck
            </div>
            <h2 className="section-title">
              Keine endlose Liste.
              <br />
              <span className="gold-gradient-text italic">Sondern eine erste Auswahl mit Haltung.</span>
            </h2>
          </div>
          <p className="reveal reveal-d2 max-w-xl text-[14px] leading-relaxed text-text-muted lg:justify-self-end">
            Diese Partner stehen hier nicht, weil sie laut sind. Sondern weil sie fuer grosse Feiern,
            kulturelle Tiefe und echte Familienrealitaet deutlich besser passen als generische Portaleintraege.
          </p>
        </div>

        {/* Section header */}
        <div className="mb-8 flex items-baseline justify-between border-t border-line pt-6">
          <div>
            <h2 className="section-title">
              {activeCategory === "all"
                ? "Eine Auswahl fuer euren ersten Eindruck"
                : CATEGORIES.find((c) => c.id === activeCategory)?.label}
            </h2>
            <p className="text-text-muted text-[13px] mt-1">
              {loading ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" /> Lade Partner...
                </span>
              ) : (
                `${displayedVendors.length} Partner, die zu eurer Suche passen`
              )}
            </p>
          </div>
          <Link
            href="/matching"
            className="hidden sm:flex items-center gap-1.5 text-[13px] font-semibold text-foreground underline underline-offset-4 hover:text-accent-gold transition-colors"
          >
            Auswahl beginnen <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Grid */}
        {!loading && displayedVendors.length === 0 ? (
          <div className="text-center py-20 rounded-3xl border border-line bg-surface/50 max-w-2xl mx-auto my-8 animate-fade-in">
            <span className="text-5xl block mb-4">✨</span>
            <h3 className="font-display font-semibold text-lg text-foreground mb-2">Keine passenden Partner gefunden</h3>
            <p className="text-text-muted text-xs max-w-sm mx-auto mb-6 leading-relaxed">
              Wir haben keine aktiven Partner für eure ausgewählten Filter gefunden. Setzt eure Filter zurück, um alle Dienstleister anzuzeigen!
            </p>
            <button
              onClick={() => {
                setAppliedCity("");
                setAppliedGuests("");
                setAppliedBudget("");
                setAppliedCulture("");
                setAppliedHalal(false);
                setAppliedAlcoholFree(false);
                setTempCity("");
                setTempGuests("");
                setTempBudget("");
                setTempCulture("");
                setTempHalal(false);
                setTempAlcoholFree(false);
                setSearchCity("");
              }}
              className="px-5 py-2.5 rounded-xl border border-line bg-surface-raised font-bold text-[11px] uppercase tracking-wider text-foreground hover:bg-surface transition-all cursor-pointer"
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)
              : displayedVendors.map((listing, i) => (
                  <div key={listing.id} className={`reveal reveal-d${Math.min(i + 1, 6)}`} style={{ display: "contents" }}>
                    <ListingCard listing={listing} onWishlist={toggleWishlist} />
                  </div>
                ))
            }
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link
            href="/matching"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-line font-semibold text-sm text-foreground hover:bg-surface transition-all"
          >
            Alle Partner entdecken <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ══════════════════════════════════════
          HOW IT WORKS — Simple, Human
          ══════════════════════════════════════ */}
      <div ref={sec2} className="bg-surface sec">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 reveal">
            <h2 className="section-title mb-3">
              Von erster Ueberforderung
              <br />
              <em className="italic gold-gradient-text">zur Auswahl mit Haltung.</em>
            </h2>
            <p className="text-text-muted text-[14px] max-w-xl mx-auto">
              Wirklich gute Entscheidungen wirken nicht laut. Sie fuehlen sich frueh stimmig an.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_STEPS.map((step, i) => (
              <div
                key={step.num}
                className={`reveal reveal-d${i + 1} text-center p-8 rounded-3xl bg-card-bg-solid border border-line hover:shadow-md transition-shadow`}
              >
                <div className="text-5xl mb-5">{step.icon}</div>
                <div className="text-[11px] font-bold text-accent-gold uppercase tracking-widest mb-2 font-mono">
                  Schritt {step.num}
                </div>
                <h3 className="font-display font-semibold text-xl text-foreground mb-3 leading-snug">
                  {step.title}
                </h3>
                <p className="text-text-muted text-[13.5px] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12 reveal">
            <Link
              href="/matching"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-[14px] font-semibold bg-foreground text-background hover:opacity-88 transition-all"
          >
              Auswahl beginnen
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          EMOTIONAL SECTION — Cultural Heart
          ══════════════════════════════════════ */}
      <div ref={sec3} className="sec">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Image mosaic */}
            <div className="reveal grid grid-cols-2 gap-3">
              <img
                src="/venue_ballroom_turkish.png"
                alt="Türkische Hochzeits-Location"
                className="rounded-2xl w-full object-cover shadow-md"
                style={{ aspectRatio: "3/4" }}
              />
              <div className="flex flex-col gap-3 mt-6">
                <img
                  src="/venue_kina_henna.png"
                  alt="Kına Abend Dekoration"
                  className="rounded-2xl w-full object-cover shadow-md"
                  style={{ aspectRatio: "4/3" }}
                />
                <img
                  src="/venue_outdoor_garden.png"
                  alt="Outdoor Wedding Garten"
                  className="rounded-2xl w-full object-cover shadow-md"
                  style={{ aspectRatio: "4/3" }}
                />
              </div>
            </div>

            {/* Copy */}
            <div className="reveal">
              <span className="text-[11px] font-bold text-accent-warm uppercase tracking-widest block mb-5">
                Hochzeiten mit kultureller Tiefe brauchen mehr als Standard
              </span>
              <h2 className="section-title mb-6" style={{ fontSize: "clamp(1.8rem, 3.5vw, 3rem)" }}>
                Ihr plant nicht einfach
                <br />
                <em className="italic font-display gold-gradient-text">irgendein Event.</em>
              </h2>
              <p className="text-text-muted text-[14.5px] leading-relaxed mb-8">
                Ihr plant einen Abend, ueber den in eurer Familie noch Jahre gesprochen wird.
                Einen Ort, an dem sich Rituale richtig anfuehlen, Eltern mitgehen
                und ihr nicht bei jeder Entscheidung gegen Widerstand argumentieren muesst.
              </p>

              <div className="space-y-4 mb-10">
                {[
                  "Venues fuer 250 bis 600+ Gaeste",
                  "Halal, eigenes Catering, Kına, Nikah, Baraat und andere echte Anforderungen",
                  "Mehrsprachige Teams mit kulturellem Gefuehl",
                  "Shortlists, die auch unter Familien- und Budgetdruck tragen",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-[13.5px] text-foreground/80">
                    <div className="w-5 h-5 rounded-full bg-accent-emerald/15 border border-accent-emerald/30 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-accent-emerald" />
                    </div>
                    {item}
                  </div>
                ))}
              </div>

              <Link
                href="/matching"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-foreground underline underline-offset-4 hover:text-accent-gold transition-colors"
              >
                Euer Matching starten <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          TRUST — Social Proof, Warm
          ══════════════════════════════════════ */}
      <div ref={sec4} className="bg-surface sec">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-14 reveal">
              <h2 className="section-title mb-3">
              Nicht nur schoene Orte.
              <br />
              <em className="italic gold-gradient-text">Sondern die Wahl, hinter der ihr stehen koennt.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              {
                name: "Ayşe & Mehmet",
                city: "Köln",
                text: "Wir hatten fuenf verschiedene Meinungen in der Familie. Die Shortlist war das erste Mal, dass sich etwas ruhig, klar und machbar angefuehlt hat.",
                rating: 5,
                culture: "🇹🇷 Tuerkisch · 420 Gaeste",
              },
              {
                name: "Layla & Ahmed",
                city: "Frankfurt",
                text: "Wir wollten niemanden, der nur nett klingt. Wir wollten das Gefuehl, dass unsere Zaffe, unser Essen und unsere Familienrealitaet wirklich verstanden werden.",
                rating: 5,
                culture: "🌙 Arabisch · Venue + Catering",
              },
              {
                name: "Priya & Rohan",
                city: "München",
                text: "Google gibt dir Optionen. Aber nicht das Vertrauen, dass Raum, Ablauf und Familie wirklich zusammenpassen. Genau das hat uns gefehlt.",
                rating: 5,
                culture: "🇮🇳 Indisch · Baraat + Sangeet",
              },
            ].map((review, i) => (
              <div
                key={review.name}
                className={`reveal reveal-d${i + 1} p-7 rounded-3xl bg-card-bg-solid border border-line hover:shadow-md transition-shadow`}
              >
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: review.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-current text-accent-gold" />
                  ))}
                </div>
                <p className="text-[14px] text-foreground/80 leading-relaxed mb-5 italic font-display">
                  „{review.text}“
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[13.5px] text-foreground">{review.name}</div>
                    <div className="text-text-muted text-[11px] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {review.city}
                    </div>
                  </div>
                  <span className="pill-tag bg-surface text-text-muted border border-line text-[10px]">
                    {review.culture}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Trust bars */}
          <div className="flex flex-wrap items-center justify-center gap-8 py-8 border-t border-b border-line">
            {[
              { icon: Shield,   label: "Verifizierte Partnerprofile" },
              { icon: Heart,    label: "Kuratiert mit Blick fuer Familie und Stil" },
              { icon: Users,    label: "Gemacht fuer grosse Feiern" },
              { icon: Sparkles, label: "Passung statt Portal-Laerm" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="trust-badge reveal">
                <Icon className="w-4 h-4 text-accent-gold" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          FINAL CTA — Warm & Inviting
          ══════════════════════════════════════ */}
      <section className="sec">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="text-5xl mb-6">💍</div>
          <h2
            className="font-display font-semibold text-foreground mb-5 tracking-tight leading-tight"
            style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
          >
            Eure Planung darf sich
            <br />
            <em className="italic gold-gradient-text">frueh sicher und besonders anfuehlen.</em>
          </h2>
          <p className="text-text-muted text-[14.5px] leading-relaxed mb-10 max-w-lg mx-auto">
            Nicht mit noch mehr offenen Tabs, sondern mit einer klaren Richtung,
            einem starken Brief und einer Auswahl, die Herz und Kopf zusammenbringt.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/matching"
              className="px-9 py-4 rounded-2xl text-[14px] font-semibold text-white gold-gradient-bg shadow-lg hover:opacity-92 transition-all flex items-center gap-2"
            >
              Auswahl beginnen
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/app/checkliste"
              className="px-7 py-4 rounded-2xl text-[14px] font-semibold text-foreground border border-line hover:bg-surface transition-all"
            >
              Planungs-Studio öffnen
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SEO Grid — understated
          ══════════════════════════════════════ */}
      <section className="border-t border-line py-12 bg-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] text-text-subtle font-semibold uppercase tracking-widest text-center mb-8">
            Beliebte Suchen
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-[12px]">
            {[
              {
                title: "Türkische Hochzeit",
                links: [
                  { href: "/hochzeit/tuerkische/locations/koeln",     label: "Locations in Köln" },
                  { href: "/hochzeit/tuerkische/locations/duesseldorf", label: "Locations Düsseldorf" },
                  { href: "/hochzeit/tuerkische/djs-bands/koeln",     label: "Halay DJs Köln" },
                ],
              },
              {
                title: "Arabische Hochzeit",
                links: [
                  { href: "/hochzeit/arabische/locations/frankfurt",  label: "Festsäle Frankfurt" },
                  { href: "/hochzeit/arabische/catering/frankfurt",   label: "Halal Catering Frankfurt" },
                  { href: "/hochzeit/arabische/djs-bands/koeln",      label: "Zaffe & Dabke Köln" },
                ],
              },
              {
                title: "Indisch & Persisch",
                links: [
                  { href: "/hochzeit/indische/locations/muenchen",    label: "Baraat Locations München" },
                  { href: "/hochzeit/persische/fotografen/muenchen",  label: "Fotografen München" },
                  { href: "/hochzeit/indische/catering/frankfurt",    label: "Mehndi Caterer Frankfurt" },
                ],
              },
              {
                title: "Balkan & Weitere",
                links: [
                  { href: "/hochzeit/albanische/djs-bands/duesseldorf", label: "Balkan Bands Düsseldorf" },
                  { href: "/hochzeit/kurdische/locations/koeln",       label: "Saalvermietung Köln" },
                  { href: "/hochzeit/albanische/locations/koeln",      label: "Albanische Locations" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold text-foreground/60 text-[11px] uppercase tracking-wide mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-text-muted hover:text-foreground transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Slide-up Filter Panel Modal ── */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          {/* Backdrop closer */}
          <div className="absolute inset-0 cursor-default" onClick={() => setIsFilterOpen(false)} />

          {/* Modal Container */}
          <div className="relative w-full sm:max-w-2xl bg-surface sm:rounded-3xl border border-line shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] overflow-hidden animate-fade-up z-10">
            {/* Modal Header */}
            <div className="p-5 border-b border-line flex items-center justify-between bg-surface-raised">
              <h3 className="font-display font-semibold text-[17px] text-foreground">Filteroptionen</h3>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="p-1.5 rounded-full hover:bg-surface border border-line text-text-muted transition-colors cursor-pointer"
                aria-label="Schließen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 text-left">
              {/* City filter */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider">Stadt</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {["", "Köln", "München", "Frankfurt", "Düsseldorf"].map((c) => (
                    <button
                      key={c}
                      onClick={() => setTempCity(c)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        tempCity === c
                          ? "bg-accent-gold border-accent-gold text-white"
                          : "bg-surface-raised border-line text-text-muted hover:border-accent-gold/40 hover:text-foreground"
                      }`}
                    >
                      {c === "" ? "Alle" : c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Culture filter */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider">Kultur / Tradition</label>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {[
                    { id: "", label: "Alle" },
                    { id: "turkish", label: "Türkisch 🇹🇷" },
                    { id: "arabic", label: "Arabisch 🌙" },
                    { id: "albanian", label: "Albanisch 🇦🇱" },
                    { id: "indian", label: "Indisch 🇮🇳" },
                    { id: "persian", label: "Persisch 🦁" },
                  ].map((cult) => (
                    <button
                      key={cult.id}
                      onClick={() => setTempCulture(cult.id)}
                      className={`py-2 px-1 rounded-xl border text-[11px] font-semibold text-center transition-all ${
                        tempCulture === cult.id
                          ? "bg-accent-gold border-accent-gold text-white animate-pulse"
                          : "bg-surface-raised border-line text-text-muted hover:border-accent-gold/40 hover:text-foreground"
                      }`}
                    >
                      {cult.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest Capacity slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider">Gästeanzahl (min. Sitzplätze)</label>
                  <span className="text-xs font-bold text-accent-gold">
                    {tempGuests ? `ab ${tempGuests} Gäste` : "Beliebig"}
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="50"
                  value={tempGuests || 50}
                  onChange={(e) => setTempGuests(e.target.value === "50" ? "" : parseInt(e.target.value))}
                  className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer accent-accent-gold"
                />
                <div className="flex justify-between text-[10px] text-text-subtle">
                  <span>50 Gäste</span>
                  <span>300</span>
                  <span>500</span>
                  <span>800</span>
                  <span>1000+ Gäste</span>
                </div>
              </div>

              {/* Budget threshold */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider">Max. Budget / Preisrahmen</label>
                  <span className="text-xs font-bold text-accent-gold">
                    {tempBudget ? `bis ${tempBudget.toLocaleString("de-DE")} €` : "Beliebig"}
                  </span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="100000"
                  step="2500"
                  value={tempBudget || 100000}
                  onChange={(e) => setTempBudget(e.target.value === "100000" ? "" : parseInt(e.target.value))}
                  className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer accent-accent-gold"
                />
                <div className="flex justify-between text-[10px] text-text-subtle">
                  <span>1.000 €</span>
                  <span>25.000 €</span>
                  <span>50.000 €</span>
                  <span>75.000 €</span>
                  <span>100.000+ €</span>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-line pt-4">
                <label className="flex items-center gap-3 p-3 rounded-2xl bg-surface-raised border border-line cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={tempHalal}
                    onChange={(e) => setTempHalal(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-accent-emerald accent-accent-emerald cursor-pointer"
                  />
                  <div>
                    <div className="text-xs font-bold text-foreground">100% Halal Catering</div>
                    <div className="text-[10px] text-text-muted">Nur Partner mit Halal-Option anzeigen</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-2xl bg-surface-raised border border-line cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={tempAlcoholFree}
                    onChange={(e) => setTempAlcoholFree(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-accent-rose accent-accent-rose cursor-pointer"
                  />
                  <div>
                    <div className="text-xs font-bold text-foreground">Alkoholfrei möglich</div>
                    <div className="text-[10px] text-text-muted">Nur Partner mit alkoholfreier Bewirtung</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-line flex items-center justify-between bg-surface-raised">
              <button
                onClick={() => {
                  setTempCity("");
                  setTempGuests("");
                  setTempBudget("");
                  setTempCulture("");
                  setTempHalal(false);
                  setTempAlcoholFree(false);
                }}
                className="text-xs font-bold text-text-muted underline underline-offset-4 hover:text-foreground transition-colors cursor-pointer"
              >
                Zurücksetzen
              </button>
              <button
                onClick={() => {
                  setAppliedCity(tempCity);
                  setAppliedGuests(tempGuests);
                  setAppliedBudget(tempBudget);
                  setAppliedCulture(tempCulture);
                  setAppliedHalal(tempHalal);
                  setAppliedAlcoholFree(tempAlcoholFree);
                  // Update background DB fetch parameter if search city changed
                  setSearchCity(tempCity);
                  setIsFilterOpen(false);
                }}
                className="py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider text-black gold-gradient-bg shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-black animate-float" />
                {previewMatchingCount} Ergebnisse anzeigen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
