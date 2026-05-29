"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { runMatching, CouplePreferences, MatchResult } from "../../../lib/matchingEngine";
import MatchCard from "@/components/MatchCard";
import { Vendor } from "../../../data/vendors";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarRange,
  CheckCircle,
  Heart,
  HeartHandshake,
  Info,
  Loader2,
  MapPin,
  Send,
  Shield,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";

type VendorDetailsApi = {
  seatedCapacity?: number;
  standingCapacity?: number;
  externalCateringAllowed?: boolean;
  inhouseCateringRequired?: boolean;
  halalPossible?: boolean;
  separatedAreasPossible?: boolean;
  prayerRoomPossible?: boolean;
  stageAvailable?: boolean;
  dancefloorAvailable?: boolean;
  soundLimitDb?: number;
  curfewTime?: string;
};

type VendorApiRecord = {
  id: string;
  name: string;
  slug: string;
  category: Vendor["category"];
  city: string;
  region?: string;
  price_level?: 1 | 2 | 3 | 4;
  min_budget?: number;
  max_budget?: number;
  cultures?: string[];
  languages?: string[];
  rituals?: string[];
  rating?: number;
  review_count?: number;
  image_url?: string;
  is_verified?: boolean;
  is_featured?: boolean;
  tag_line?: string;
  short_description?: string;
  description?: string;
  long_description?: string;
  website?: string;
  website_url?: string;
  phone?: string;
  venue_details?: VendorDetailsApi;
};

const VENUE_IMAGES: Record<string, string> = {
  venue: "/venue_ballroom_turkish.png",
  catering: "/venue_catering_halal.png",
  henna_artist: "/venue_kina_henna.png",
  dj: "/venue_arabic_zaffe.png",
  photography: "/venue_outdoor_garden.png",
  decor: "/venue_indian_sangeet.png",
};

function mapDBVendorToEngine(v: VendorApiRecord): Vendor {
  return {
    id: v.id,
    name: v.name,
    slug: v.slug,
    category: v.category,
    city: v.city,
    region: v.region || "Bayern",
    priceLevel: v.price_level || 3,
    minBudget: v.min_budget || 0,
    maxBudget: v.max_budget || 999999,
    cultures: v.cultures || [],
    languages: v.languages || [],
    rituals: v.rituals || [],
    rating: v.rating || 5.0,
    reviewsCount: v.review_count || 0,
    imageUrl: v.image_url || "/venue_ballroom_turkish.png",
    isVerified: v.is_verified || false,
    isFeatured: v.is_featured || false,
    shortDescription: v.tag_line || v.short_description || "",
    longDescription: v.description || v.long_description || "",
    websiteUrl: v.website || v.website_url,
    phone: v.phone,
    venueDetails: v.venue_details
      ? {
          seatedCapacity: v.venue_details.seatedCapacity || 0,
          standingCapacity: v.venue_details.standingCapacity || 0,
          externalCateringAllowed: v.venue_details.externalCateringAllowed || false,
          inhouseCateringRequired: v.venue_details.inhouseCateringRequired || false,
          halalPossible: v.venue_details.halalPossible || false,
          separatedAreasPossible: v.venue_details.separatedAreasPossible || false,
          prayerRoomPossible: v.venue_details.prayerRoomPossible || false,
          stageAvailable: v.venue_details.stageAvailable || false,
          dancefloorAvailable: v.venue_details.dancefloorAvailable || false,
          soundLimitDb: v.venue_details.soundLimitDb,
          curfewTime: v.venue_details.curfewTime,
        }
      : undefined,
  };
}

const parseList = (value: string | null, fallback: string[]) =>
  value?.split(",").map((entry) => entry.trim()).filter(Boolean) || fallback;

const labelDateFlexibility = (value: string) => {
  if (value === "strict") return "Fixes Datum";
  if (value === "offpeak") return "Flexibel fuer Off-Peak";
  return "Monatsfenster";
};

const labelDecisionCircle = (value: string) => {
  if (value === "couple") return "Paar entscheidet";
  if (value === "family") return "Familienrunde entscheidet mit";
  return "Eltern sind stark beteiligt";
};

function buildTrustSignals(match: MatchResult) {
  const signals: string[] = [];

  if (match.vendor.isVerified) signals.push("verifiziertes Profil");
  if (match.vendor.rating >= 4.8) signals.push(`starke Reputation mit ${match.vendor.rating.toFixed(1)} Sternen`);
  if (match.vendor.venueDetails?.prayerRoomPossible) signals.push("Gebetsraum moeglich");
  if (match.vendor.venueDetails?.separatedAreasPossible) signals.push("getrennte Bereiche machbar");
  if (match.vendor.venueDetails?.externalCateringAllowed) signals.push("eigene Caterer-Regeln klar");
  if (match.vendor.languages.length > 1) signals.push(`mehrsprachiges Team (${match.vendor.languages.slice(0, 3).join(", ").toUpperCase()})`);

  return signals.slice(0, 3);
}

function formatCultureLine(values: string[]) {
  return values.map((value) => value.replaceAll("_", " ")).join(" · ");
}

function MatchesContent() {
  const searchParams = useSearchParams();

  const category = (searchParams.get("category") || "venue") as CouplePreferences["category"];
  const city = searchParams.get("city") || "München";
  const guestCount = parseInt(searchParams.get("guestCount") || "320", 10);
  const budget = parseInt(searchParams.get("budget") || "35000", 10);
  
  const culturesStr = searchParams.get("cultures");
  const cultures = useMemo(() => parseList(culturesStr, ["turkish", "arabic"]), [culturesStr]);
  
  const languagesStr = searchParams.get("languages");
  const languages = useMemo(() => parseList(languagesStr, ["de", "tr", "en"]), [languagesStr]);
  
  const ritualsStr = searchParams.get("rituals");
  const rituals = useMemo(() => parseList(ritualsStr, ["kina", "nikah"]), [ritualsStr]);
  
  const externalCateringRequired = searchParams.get("externalCateringRequired") === "true";
  const halalRequired = searchParams.get("halalRequired") === "true";
  const dateFlexibility = searchParams.get("dateFlexibility") || "month";
  const decisionCircle = searchParams.get("decisionCircle") || "parents";
  const trustPriority = searchParams.get("trustPriority") === "true";

  const preferences = useMemo<CouplePreferences>(
    () => ({
      category,
      city,
      guestCount,
      budget,
      cultures,
      languages,
      rituals,
      externalCateringRequired,
      halalRequired,
    }),
    [budget, category, city, cultures, externalCateringRequired, guestCount, halalRequired, languages, rituals]
  );

  const [allVendors, setAllVendors] = useState<VendorApiRecord[] | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("mosaic_wishlist_ids") || "[]") as string[];
    } catch {
      return [];
    }
  });
  const [loadingVendors, setLoadingVendors] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submittingLead, setSubmittingLead] = useState(false);
  const [sent, setSent] = useState(false);
  const [leadError, setLeadError] = useState("");

  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [explainingId, setExplainingId] = useState<string | null>(null);

  const ensureAiExplanation = useCallback(async (match: MatchResult) => {
    const vendorId = match.vendor.id;
    if (aiExplanations[vendorId] || explainingId === vendorId) return;

    setExplainingId(vendorId);

    try {
      const res = await fetch("/api/agents/match-explanation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor: {
            id: match.vendor.id,
            name: match.vendor.name,
            city: match.vendor.city,
            category: match.vendor.category,
          },
          couplePreferences: preferences,
          matchScore: match.score,
          matchReasons: match.reasons,
        }),
      });

      const json = await res.json();
      if (json.success && json.explanation) {
        setAiExplanations((prev) => ({ ...prev, [vendorId]: json.explanation as string }));
      }
    } catch (err) {
      console.error("Error fetching AI explanation:", err);
    } finally {
      setExplainingId((current) => (current === vendorId ? null : current));
    }
  }, [aiExplanations, explainingId, preferences]);

  useEffect(() => {
    fetch("/api/vendors?limit=100")
      .then((r) => r.json())
      .then((json) => {
        setAllVendors((json.vendors ?? []) as VendorApiRecord[]);
      })
      .catch((err) => console.error("Error fetching vendors:", err))
      .finally(() => setLoadingVendors(false));
  }, []);

  useEffect(() => {
    if (!allVendors) return;
    const mapped = allVendors.map(mapDBVendorToEngine);
    const scored = mapped
      .map((vendor: Vendor) => runMatching(preferences, vendor))
      .filter((match: MatchResult) => match.eligible)
      .sort((a: MatchResult, b: MatchResult) => b.score - a.score);

    setMatches(scored);
    setSelectedMatch((current) =>
      current ? scored.find((match) => match.vendor.id === current.vendor.id) ?? null : null
    );
  }, [allVendors, preferences]);

  useEffect(() => {
    if (selectedMatch) {
      void ensureAiExplanation(selectedMatch);
    }
  }, [selectedMatch, ensureAiExplanation]);

  const toggleWishlist = (id: string) => {
    const next = wishlist.includes(id) ? wishlist.filter((entry) => entry !== id) : [...wishlist, id];
    setWishlist(next);
    localStorage.setItem("mosaic_wishlist_ids", JSON.stringify(next));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch) return;
    setSubmittingLead(true);
    setLeadError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: selectedMatch.vendor.id,
          couple_name: name,
          email,
          phone: phone || undefined,
          guest_count: guestCount,
          budget_eur: budget,
          category,
          city,
          cultures,
          rituals,
          languages,
          message,
          halal_required: halalRequired,
          external_catering_required: externalCateringRequired,
          consent_lead_sharing: true,
          consent_marketing: false,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Fehler beim Senden der Anfrage");

      setSent(true);
      setTimeout(() => {
        setSent(false);
        setShowModal(false);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }, 2200);
    } catch (err: unknown) {
      setLeadError(err instanceof Error ? err.message : "Es gab ein Problem. Bitte versucht es erneut.");
    } finally {
      setSubmittingLead(false);
    }
  };

  const shortlist = useMemo(() => matches.slice(0, 6), [matches]);
  const featuredMatch = shortlist[0] ?? null;
  const secondaryMatches = featuredMatch ? shortlist.slice(1) : [];

  const getImg = (match: MatchResult) =>
    match.vendor.imageUrl || VENUE_IMAGES[match.vendor.category] || "/venue_ballroom_turkish.png";

  return (
    <div className="match-surface min-h-screen bg-background text-foreground font-sans pb-20">
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden>
        <div
          style={{
            background:
              "radial-gradient(ellipse 72% 52% at 50% 0%, rgba(232,168,48,0.08) 0%, transparent 60%)",
            position: "absolute",
            inset: 0,
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 text-left">
          <Link
            href="/matching"
            className="mb-6 inline-flex items-center gap-2 text-[13px] font-semibold text-text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Wedding Brief anpassen
          </Link>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent-gold/20 bg-accent-gold/8 px-4 py-1.5 text-[12px] font-semibold text-accent-gold">
                <Sparkles className="h-3.5 w-3.5" />
                Euer Liebesversprechen in {city}
              </div>
              <h1
                className="font-display font-semibold tracking-tight text-foreground"
                style={{ fontSize: "clamp(1.9rem, 4vw, 3rem)" }}
              >
                Eure Shortlist steht.
                <br />
                <span className="gold-gradient-text italic">Wo eure Träume auf festen Boden treffen.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-text-muted">
                Handverlesene Partner in Bayern, die euren Kulturmix im Herzen tragen und eurer gesamten Familie absolute Geborgenheit und Stolz schenken.
              </p>
            </div>

            <div className="ornament-panel rounded-[30px] p-5">
              <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-subtle">
                Euer Rahmen
              </div>
              <div className="grid gap-3 text-[12.5px] text-text-muted sm:grid-cols-2">
                <div className="rounded-2xl bg-surface p-3">
                  <div className="font-semibold text-foreground">{guestCount} Gaeste</div>
                  <div>Budget bis {budget.toLocaleString("de-DE")} €</div>
                </div>
                <div className="rounded-2xl bg-surface p-3">
                  <div className="font-semibold text-foreground">{labelDateFlexibility(dateFlexibility)}</div>
                  <div>{labelDecisionCircle(decisionCircle)}</div>
                </div>
                <div className="rounded-2xl bg-surface p-3 sm:col-span-2">
                  <div className="font-semibold text-foreground">{cultures.join(" · ")}</div>
                  <div>{rituals.join(" · ")}{halalRequired ? " · halal" : ""}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!loadingVendors && shortlist.length === 0 && (
          <div className="rounded-[30px] border border-line bg-surface p-8 text-left sm:p-12">
            <div className="mb-6 flex items-center gap-3 text-accent-gold">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-[11px] font-bold uppercase tracking-widest">Rescue State</span>
            </div>
            <h3 className="text-[26px] font-display font-semibold text-foreground">
              Noch keine wirklich gute Venue fuer diesen Brief.
            </h3>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-text-muted">
              Das ist kein leeres Verzeichnis, sondern ein ehrlicher Zero-Fit-Moment.
              Fuer diesen Mix aus Gaestezahl, Budget, Regeln und Vertrauen wuerden wir
              jetzt in eine manuelle Rescue-Phase gehen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/matching"
                className="rounded-xl bg-foreground px-5 py-3 text-[13px] font-semibold text-background"
              >
                Brief neu justieren
              </Link>
            </div>
          </div>
        )}

        {!loadingVendors && shortlist.length > 0 && (
          <div className="space-y-8 lg:space-y-10">
            <div className="grid gap-8 lg:grid-cols-[0.68fr_1.32fr] lg:items-start">
              <aside className="order-2 space-y-5 text-left lg:order-1 lg:sticky lg:top-28">
                <div className="ornament-panel rounded-[30px] p-6">
                  <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-accent-gold">
                    <HeartHandshake className="h-4 w-4" />
                    Warum diese Partner euer Herz berühren werden
                  </div>
                  <div className="space-y-3 text-[12.5px] leading-relaxed text-text-muted">
                    <p>1. Perfekter operativer Fit fängt harte Stolpersteine (Kapazität, Budget, Regeln) sofort ab.</p>
                    <p>2. Kulturelles Feingefühl sorgt dafür, dass sich eure traditionellen Rituale frei entfalten.</p>
                    <p>3. Echte Geborgenheit schenkt euren Eltern und Gästen das wunderbare Gefühl, willkommen zu sein.</p>
                  </div>
                </div>

                <div className="ornament-panel rounded-[30px] p-6">
                  <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-subtle">
                    Worauf wir hier achten
                  </div>
                  <div className="space-y-3 text-[12.5px] text-text-muted">
                    <div className="flex items-start gap-3">
                      <Users className="mt-0.5 h-4 w-4 text-accent-gold" />
                      <span>{guestCount} Gaeste mit {trustPriority ? "klarem Sicherheitsfokus" : "neutraler Priorisierung"}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CalendarRange className="mt-0.5 h-4 w-4 text-accent-gold" />
                      <span>{labelDateFlexibility(dateFlexibility)}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Info className="mt-0.5 h-4 w-4 text-accent-gold" />
                      <span>{externalCateringRequired ? "eigenes Catering muss moeglich sein" : "Inhouse ist fuer euch in Ordnung"}</span>
                    </div>
                  </div>
                </div>
              </aside>

              <section className="order-1 text-left lg:order-2">
                {featuredMatch && (
                  <article className="spotlight-shell overflow-hidden rounded-[34px] border border-line bg-surface-raised shadow-[0_28px_110px_rgba(125,86,31,0.12)]">
                    <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
                      <div className="relative min-h-[360px] overflow-hidden sm:min-h-[420px]">
                        <img
                          src={getImg(featuredMatch)}
                          alt={featuredMatch.vendor.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,8,7,0.08),rgba(10,8,7,0.1)_28%,rgba(10,8,7,0.42)_100%)]" />
                        <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2 sm:left-6 sm:top-6">
                          <span className="rounded-full bg-background/88 px-3 py-1 text-[11px] font-bold text-foreground shadow-sm">
                            Unsere erste Empfehlung
                          </span>
                          <span className="rounded-full bg-accent-emerald px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                            {featuredMatch.score}% Fit
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                          <div className="max-w-xl rounded-[28px] border border-white/12 bg-black/28 p-4 text-white backdrop-blur-md">
                            <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-accent-gold-light">
                              Warum dieses Haus zuerst kommt
                            </div>
                            <p className="text-[14px] leading-relaxed text-white/88">
                              {featuredMatch.reasons[0] || "Es traegt die Mischung aus Groesse, Ablauf und Familienrealitaet am klarsten."}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="relative p-5 sm:p-7 lg:p-8">
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(232,168,48,0.1),transparent_28%)]" />
                        <div className="relative">
                          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-text-muted">
                            <span className="rounded-full border border-accent-gold/16 bg-accent-gold/8 px-3 py-1 text-accent-gold">
                              {featuredMatch.vendor.city}
                            </span>
                            <span className="rounded-full border border-line px-3 py-1">
                              bis {featuredMatch.vendor.venueDetails?.seatedCapacity || guestCount} Gaeste
                            </span>
                            <span className="rounded-full border border-line px-3 py-1">
                              {featuredMatch.vendor.rating.toFixed(1)} Sterne
                            </span>
                          </div>

                          <h2 className="font-display text-[clamp(1.9rem,3vw,2.8rem)] font-semibold leading-[1.05] text-foreground">
                            {featuredMatch.vendor.name}
                          </h2>
                          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-text-muted">
                            {featuredMatch.vendor.shortDescription || "Ein Haus, das in Ablauf, Atmosphaere und Familienbild deutlich stabil wirkt."}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
                            <span className="rounded-full border border-line px-3 py-1">
                              {formatCultureLine(featuredMatch.vendor.cultures.slice(0, 3))}
                            </span>
                            <span className="rounded-full border border-line px-3 py-1">
                              {formatCultureLine(rituals.slice(0, 3))}
                            </span>
                          </div>

                          <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <div className="story-card px-4 py-4">
                              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                                Warum diese Wahl traegt
                              </div>
                              <div className="space-y-2 text-[12.5px] leading-relaxed text-foreground/80">
                                {featuredMatch.reasons.slice(0, 3).map((reason) => (
                                  <div key={reason} className="flex items-start gap-2">
                                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                                    <span>{reason}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="story-card px-4 py-4">
                              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                                Was Sicherheit gibt
                              </div>
                              <div className="space-y-2 text-[12.5px] leading-relaxed text-foreground/80">
                                {buildTrustSignals(featuredMatch).map((signal) => (
                                  <div key={signal} className="flex items-start gap-2">
                                    <Shield className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold" />
                                    <span>{signal}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="mt-5 rounded-[26px] border border-accent-gold/16 bg-accent-gold/[0.05] p-4">
                            <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-accent-gold">
                              Der soziale Teil der Entscheidung
                            </div>
                            <p className="text-[13px] leading-relaxed text-text-muted">
                              Diese Empfehlung ist nicht nur logisch. Sie ist eine Wahl, die ihr vor Eltern,
                              Familie und engem Kreis besser vertreten koennt.
                            </p>
                          </div>

                          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            <button
                              onClick={() => {
                                setSelectedMatch(featuredMatch);
                                void ensureAiExplanation(featuredMatch);
                                setShowModal(true);
                              }}
                              className="w-full rounded-xl px-5 py-3 text-[13px] font-semibold text-black gold-gradient-bg shadow-lg transition-all hover:opacity-92 sm:w-auto"
                            >
                              Intro mit diesem Haus anfragen
                            </button>
                            <button
                              onClick={() => {
                                setSelectedMatch(featuredMatch);
                                void ensureAiExplanation(featuredMatch);
                              }}
                              className="w-full rounded-xl border border-line px-5 py-3 text-[13px] font-semibold text-text-muted transition-all hover:border-foreground/30 hover:text-foreground sm:w-auto"
                            >
                              Warum dieses Haus
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )}
              </section>
            </div>

            {secondaryMatches.length > 0 && (
              <>
                <div className="editorial-divider">
                  weitere hauser mit tragfaehiger passung
                </div>

                <section className="mosaic-grid text-left">
                  {secondaryMatches.map((match, index) => {
                    const inWishlist = wishlist.includes(match.vendor.id);
                    return (
                      <div key={match.vendor.id} className={index % 2 === 0 ? "lg:translate-y-8" : ""}>
                        <MatchCard
                          match={match}
                          index={index + 1}
                          inWishlist={inWishlist}
                          isSelected={selectedMatch?.vendor.id === match.vendor.id}
                          variant="compact"
                          onToggleWishlist={() => toggleWishlist(match.vendor.id)}
                          onSelect={() => {
                            setSelectedMatch(match);
                            void ensureAiExplanation(match);
                          }}
                          onOpenModal={() => {
                            setSelectedMatch(match);
                            void ensureAiExplanation(match);
                            setShowModal(true);
                          }}
                        />
                      </div>
                    );
                  })}
                </section>
              </>
            )}
          </div>
        )}

        {loadingVendors && (
          <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-accent-gold" />
            <h2 className="font-display text-[22px] font-semibold text-foreground">
              Wir kuratieren eure Auswahl...
            </h2>
            <p className="mt-2 text-[13px] text-text-muted">
              Erst die harten Fakten. Dann das gute Gefuehl.
            </p>
          </div>
        )}

        {selectedMatch && !showModal && (
          <div className="fixed inset-0 z-40 flex justify-end text-left">
            <div className="flex-1 bg-foreground/10 backdrop-blur-sm" onClick={() => setSelectedMatch(null)} />
            <div className="z-50 flex w-full max-w-md flex-col overflow-y-auto border-l border-line bg-background shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-background p-5">
                <div>
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-accent-gold">
                    Warum dieses Haus auf eurer Auswahl steht
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-foreground">
                    {selectedMatch.vendor.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedMatch(null)}
                  className="rounded-full p-2 text-text-muted transition-all hover:bg-surface hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-6 p-5">
                <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
                  <div className="font-mono font-display text-[28px] font-bold gold-gradient-text">
                    {selectedMatch.score}%
                  </div>
                  <div>
                    <div className="text-[12px] font-semibold text-foreground">Gesamtfit fuer euren Rahmen</div>
                    <div className="text-[11px] text-text-muted">Ablauf, Kultur und Familienrealitaet zusammengedacht</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-accent-gold/15 bg-accent-gold/[0.04] p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 shrink-0 text-accent-gold animate-pulse" />
                    <h4 className="text-[12px] font-bold text-foreground">Unsere Einordnung</h4>
                  </div>

                  {explainingId === selectedMatch.vendor.id ? (
                    <div className="flex flex-col items-center justify-center py-6 text-xs text-text-muted">
                      <Loader2 className="mb-2 h-5 w-5 animate-spin text-accent-gold" />
                      <span>Wir gleichen euren Rahmen gerade mit diesem Haus ab...</span>
                    </div>
                  ) : aiExplanations[selectedMatch.vendor.id] ? (
                    <p className="whitespace-pre-line text-[12px] italic leading-relaxed text-gray-200">
                      &quot;{aiExplanations[selectedMatch.vendor.id]}&quot;
                    </p>
                  ) : (
                    <p className="text-[11px] leading-relaxed text-text-subtle">
                      Lade Einordnung...
                    </p>
                  )}
                </div>

                <div>
                  <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-muted">
                    Was dafuer spricht
                  </h4>
                  <div className="space-y-2">
                    {selectedMatch.reasons.map((reason) => (
                      <div key={reason} className="flex items-start gap-2.5 text-[12.5px] text-foreground/80">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-muted">
                    Was Sicherheit gibt
                  </h4>
                  <div className="space-y-2">
                    {buildTrustSignals(selectedMatch).map((signal) => (
                      <div key={signal} className="flex items-start gap-2.5 text-[12.5px] text-foreground/80">
                        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold" />
                        {signal}
                      </div>
                    ))}
                  </div>
                </div>

                {selectedMatch.warnings.length > 0 && (
                  <div>
                    <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Was ihr vorab klaeren solltet
                    </h4>
                    <div className="space-y-2">
                      {selectedMatch.warnings.map((warning) => (
                        <div key={warning} className="flex items-start gap-2.5 text-[12.5px] text-text-muted">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold" />
                          {warning}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 z-10 border-t border-line bg-background p-5">
                <button
                  onClick={() => setShowModal(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[14px] font-semibold text-black gold-gradient-bg shadow-lg transition-all hover:opacity-92"
                >
                  <Send className="h-4 w-4" />
                  Intro anfragen
                </button>
              </div>
            </div>
          </div>
        )}

        {showModal && selectedMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-left">
            <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            <div className="relative z-50 w-full max-w-md overflow-hidden rounded-3xl border border-line bg-background shadow-2xl">
              {sent ? (
                <div className="p-12 text-center">
                  <div className="mb-4 text-6xl">🎉</div>
                  <h3 className="mb-2 font-display text-[22px] font-semibold text-foreground">
                    Intro angefragt
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-text-muted">
                    {selectedMatch.vendor.name} erhaelt euren Rahmen jetzt als saubere,
                    qualifizierte Anfrage statt nur als lose Nachricht.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-line p-6">
                    <div>
                      <h3 className="font-display text-[18px] font-semibold text-foreground">
                        Diese Auswahl anfragen
                      </h3>
                      <p className="mt-0.5 text-[12.5px] text-text-muted">
                        An <span className="font-semibold text-foreground">{selectedMatch.vendor.name}</span>
                      </p>
                    </div>
                    <button onClick={() => setShowModal(false)} className="rounded-full p-2 text-text-muted hover:bg-surface">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSend} className="space-y-4 p-6">
                    {leadError && (
                      <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{leadError}</span>
                      </div>
                    )}

                    <div>
                      <label htmlFor="contact_couple_name" className="mb-1.5 block text-[12px] font-semibold text-text-muted">
                        Eure Namen
                      </label>
                      <input
                        id="contact_couple_name"
                        name="contact_couple_name"
                        type="text"
                        required
                        placeholder="z.B. Aylin & Emir"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] text-foreground transition-colors focus:border-accent-gold focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="contact_couple_email" className="mb-1.5 block text-[12px] font-semibold text-text-muted">
                          E-Mail
                        </label>
                        <input
                          id="contact_couple_email"
                          name="contact_couple_email"
                          type="email"
                          required
                          placeholder="name@mail.de"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] text-foreground transition-colors focus:border-accent-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact_couple_phone" className="mb-1.5 block text-[12px] font-semibold text-text-muted">
                          Telefon
                        </label>
                        <input
                          id="contact_couple_phone"
                          name="contact_couple_phone"
                          type="tel"
                          placeholder="+49 ..."
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] text-foreground transition-colors focus:border-accent-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact_couple_message" className="mb-1.5 block text-[12px] font-semibold text-text-muted">
                        Was dieses Haus ueber euch wissen sollte
                      </label>
                      <textarea
                        id="contact_couple_message"
                        name="contact_couple_message"
                        rows={3}
                        placeholder="Was ist euch bei Ablauf, Familie oder Ritualen besonders wichtig?"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] text-foreground transition-colors focus:border-accent-gold focus:outline-none"
                      />
                    </div>

                    <div className="rounded-2xl bg-surface p-4 text-[11.5px] leading-relaxed text-text-muted">
                      <span className="mb-1 block font-semibold text-foreground">Mitgeschickter Auszug</span>
                      {guestCount} Gaeste · {city} · {cultures.join(", ")} · {rituals.join(", ")} ·{" "}
                      {labelDateFlexibility(dateFlexibility)} · Match {selectedMatch.score}%
                    </div>

                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[14px] font-semibold text-black gold-gradient-bg shadow-lg transition-all hover:opacity-92 disabled:opacity-60"
                    >
                      {submittingLead ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Wird vorbereitet...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Auswahl anfragen
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="text-center">
            <div className="mb-4 text-5xl">💍</div>
            <h2 className="font-display text-[18px] font-semibold text-foreground">
              Wir kuratieren eure Auswahl...
            </h2>
            <p className="mt-2 text-[13.5px] text-text-muted">Einen Moment Geduld.</p>
          </div>
        </div>
      }
    >
      <MatchesContent />
    </Suspense>
  );
}
