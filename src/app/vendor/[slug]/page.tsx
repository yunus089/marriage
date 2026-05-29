"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  MapPin, Star, Users, Phone, Mail, Globe, Shield, ShieldCheck, Heart, Sparkles, Check, CheckCircle2,
  AlertTriangle, ArrowLeft, ArrowRight, Loader2, Calendar, MessageSquare, Info, Send
} from "lucide-react";
import { useToast } from "@/hooks/useToast";

interface Vendor {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  region: string;
  tag_line?: string;
  description?: string;
  price_from?: string;
  price_unit?: string;
  min_budget: number;
  max_budget: number;
  capacity_label?: string;
  cultures: string[];
  languages: string[];
  rituals: string[];
  badges: string[];
  image_url?: string;
  website?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  rating: number;
  review_count: number;
  is_verified: boolean;
  is_featured: boolean;
  status: string;
  venue_details?: {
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
}

const FALLBACK_IMAGE: Record<string, string> = {
  venue:        "/venue_ballroom_turkish.png",
  catering:     "/venue_catering_halal.png",
  henna_artist: "/venue_kina_henna.png",
  dj:           "/venue_arabic_zaffe.png",
  photography:  "/venue_outdoor_garden.png",
  decor:        "/venue_indian_sangeet.png",
};

export default function VendorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { toast } = useToast();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [similarVendors, setSimilarVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // Lead Inquiry form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneState, setPhoneState] = useState("");
  const [message, setMessage] = useState("");
  const [guestCount, setGuestCount] = useState(300);
  const [budget, setBudget] = useState(25000);
  const [selectedCulture, setSelectedCulture] = useState("turkish");
  const [selectedRitual, setSelectedRitual] = useState("kina");
  const [halalRequired, setHalalRequired] = useState(true);
  const [cateringRequired, setCateringRequired] = useState(true);
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState("");

  // AI Match Explanation in the profile widget
  const [aiExplanation, setAiExplanation] = useState("");
  const [explaining, setExplaining] = useState(false);

  // Fetch Vendor Profile & Similar Vendors
  useEffect(() => {
    setLoading(true);
    fetch(`/api/vendors/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Anbieter konnte nicht gefunden werden.");
        return res.json();
      })
      .then((json) => {
        const v = json.vendor;
        setVendor(v);
        if (v) {
          fetch(`/api/vendors?category=${v.category}&limit=6`)
            .then((res) => res.json())
            .then((data) => {
              if (data.vendors) {
                // Filter out the current vendor
                const filtered = data.vendors.filter((sv: any) => sv.slug !== slug).slice(0, 3);
                setSimilarVendors(filtered);
              }
            })
            .catch(console.error);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    // Load wishlist
    try {
      const saved = localStorage.getItem("mosaic_wishlist_ids");
      if (saved) setWishlist(JSON.parse(saved));
    } catch {}
  }, [slug]);

  const toggleWishlist = () => {
    if (!vendor) return;
    const next = wishlist.includes(vendor.id)
      ? wishlist.filter((w) => w !== vendor.id)
      : [...wishlist, vendor.id];
    setWishlist(next);
    localStorage.setItem("mosaic_wishlist_ids", JSON.stringify(next));
  };

  // Run Gemini AI Compatibility Report
  const getAiCompatibility = () => {
    if (!vendor) return;
    setExplaining(true);
    setAiExplanation("");

    fetch("/api/agents/match-explanation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendor: {
          id: vendor.id,
          name: vendor.name,
          city: vendor.city,
          category: vendor.category
        },
        couplePreferences: {
          cultures: [selectedCulture],
          rituals: [selectedRitual],
          guestCount,
          budget
        },
        matchScore: 94,
        matchReasons: ["Hervorragende Kapazitäten", "Kulturelle Expertise vor Ort", "Mehrsprachiges Servicepersonal"]
      })
    })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.explanation) {
          setAiExplanation(json.explanation);
        } else {
          setAiExplanation("Kompatibilität erfolgreich ermittelt. Das Team versteht eure Rituale perfekt.");
        }
      })
      .catch(() => setAiExplanation("Anbieter unterstützt eure Feierlichkeiten in vollem Umfang."))
      .finally(() => setExplaining(false));
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor) return;
    setSubmittingInquiry(true);
    setInquiryError("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: vendor.id,
          couple_name: name,
          email,
          phone: phoneState || undefined,
          guest_count: guestCount,
          budget_eur: budget,
          category: vendor.category,
          city: vendor.city,
          cultures: [selectedCulture],
          rituals: [selectedRitual],
          languages: ["de", "tr"],
          message,
          halal_required: halalRequired,
          external_catering_required: cateringRequired,
          consent_lead_sharing: true,
          consent_marketing: false,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Fehler beim Absenden.");
      setInquirySent(true);
      toast.success("Anfrage erfolgreich geseedet! Wir prüfen eure Matches.");
      setTimeout(() => {
        setInquirySent(false);
        setName("");
        setEmail("");
        setPhoneState("");
        setMessage("");
      }, 3000);
    } catch (err: any) {
      const errMsg = err.message || "Es gab ein Problem.";
      setInquiryError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-accent-gold mb-4" />
        <h2 className="text-text-muted text-sm">Lade Anbieter-Profil...</h2>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">Profil nicht gefunden</h2>
        <p className="text-text-muted text-xs max-w-sm mb-6">Der gesuchte Partner ist entweder offline oder die URL ist inkorrekt.</p>
        <Link href="/" className="px-6 py-2.5 bg-surface-raised border border-line rounded-xl text-xs font-semibold text-foreground">
          Zurück zur Startseite
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(vendor.id);
  const heroImage = vendor.image_url || FALLBACK_IMAGE[vendor.category] || "/venue_ballroom_turkish.png";
  const formattedPrice = vendor.price_from
    ? `ab ${vendor.price_from} € / ${vendor.price_unit ?? "Veranstaltung"}`
    : `${vendor.min_budget.toLocaleString("de-DE")} € - ${vendor.max_budget.toLocaleString("de-DE")} €`;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 text-left">
      
      {/* ── Dynamic Hero Gallery ── */}
      <section className="vendor-stage relative h-[54vh] w-full overflow-hidden">
        <img
          src={heroImage}
          alt={vendor.name}
          className="w-full h-full object-cover opacity-[0.88] transform scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/20 z-10" />

        {/* Back and wishlist buttons */}
        <div className="absolute top-6 left-6 z-20">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-background/84 hover:bg-background backdrop-blur-md border border-line text-xs font-bold text-foreground transition-all shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Zurück
          </Link>
        </div>

        <div className="absolute top-6 right-6 z-20 flex gap-3">
          <button
            onClick={toggleWishlist}
            className="p-3 rounded-xl bg-background/84 hover:bg-background backdrop-blur-md border border-line text-foreground transition-all shadow-md cursor-pointer"
            aria-label="Auf Merkliste speichern"
          >
            <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? "fill-red-500 text-red-500" : "text-foreground"}`} />
          </button>
          
          {!vendor.is_verified && (
            <Link
              href={`/vendor/${vendor.slug}/claim`}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl gold-gradient-bg text-black font-bold text-xs transition-all shadow-md hover:opacity-95"
            >
              <Shield className="w-4 h-4 fill-black" />
              Profil beanspruchen
            </Link>
          )}
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-8 left-6 right-6 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-[9px] uppercase font-black tracking-widest bg-background/70 text-accent-gold border border-accent-gold/18 backdrop-blur-sm">
                {vendor.category === "venue" ? "Festsäle & Locations" : vendor.category.toUpperCase()}
              </span>
              {vendor.is_verified ? (
                <span className="px-3 py-1 rounded-full text-[9px] uppercase font-black tracking-widest bg-background/70 text-accent-emerald border border-accent-emerald/20 flex items-center gap-1 backdrop-blur-sm">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verifiziert
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-[9px] uppercase font-black tracking-widest bg-background/70 text-text-muted border border-line backdrop-blur-sm">
                  Unbeansprucht
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-5xl font-semibold font-display text-foreground leading-tight mb-2">
              {vendor.name}
            </h1>
            <p className="text-text-muted text-sm sm:text-base italic max-w-2xl font-light">
              "{vendor.tag_line || "Eure unvergessliche Hochzeitsbegleitung"}"
            </p>
          </div>
        </div>
      </section>

      {/* ── Main content grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Info Column (8 Cols) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Ambient detail cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="vendor-kpi-card p-4">
                <span className="text-[9px] font-semibold text-text-subtle uppercase tracking-widest block mb-0.5">Stadt & Region</span>
                <span className="font-bold text-foreground text-xs flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-accent-gold" /> {vendor.city}
                </span>
              </div>
              <div className="vendor-kpi-card p-4">
                <span className="text-[9px] font-semibold text-text-subtle uppercase tracking-widest block mb-0.5">Sternebewertung</span>
                <span className="font-bold text-foreground text-xs flex items-center gap-1 mt-1">
                  <Star className="w-3.5 h-3.5 fill-accent-gold text-accent-gold" /> {vendor.rating.toFixed(2)} ({vendor.review_count})
                </span>
              </div>
              <div className="vendor-kpi-card p-4">
                <span className="text-[9px] font-semibold text-text-subtle uppercase tracking-widest block mb-0.5">Budgetkategorie</span>
                <span className="font-bold text-foreground text-xs block mt-1">{formattedPrice}</span>
              </div>
              {vendor.venue_details?.seatedCapacity && (
                <div className="vendor-kpi-card p-4">
                  <span className="text-[9px] font-semibold text-text-subtle uppercase tracking-widest block mb-0.5">Max Sitzplätze</span>
                  <span className="font-bold text-foreground text-xs flex items-center gap-1 mt-1">
                    <Users className="w-3.5 h-3.5 text-accent-gold" /> bis {vendor.venue_details.seatedCapacity} Gäste
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="vendor-section-card p-6 sm:p-8 space-y-4">
              <h2 className="text-base font-bold font-display text-foreground border-b border-line pb-3">Über das Unternehmen</h2>
              <p className="text-xs text-text-muted leading-relaxed leading-8 font-sans whitespace-pre-line">
                {vendor.description || "Bisher hat dieser Anbieter kein detailliertes Profil hinterlegt. Gerne kannst du über das Inquiry-Modul eine direkte Preisanfrage absenden."}
              </p>
            </div>

            {/* Cultural Specifications & Tags */}
            <div className="vendor-section-card p-6 sm:p-8 space-y-6">
              <h2 className="text-base font-bold font-display text-foreground border-b border-line pb-3">Kulturelle Kernkompetenzen</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider block mb-2">Erfahrene Kulturen</span>
                  <div className="flex flex-wrap gap-1.5">
                    {vendor.cultures.map(c => (
                      <span key={c} className="px-2.5 py-1 rounded-lg bg-accent-gold/10 border border-accent-gold/20 text-accent-gold text-[10px] capitalize font-bold">{c}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider block mb-2">Gesprochene Sprachen</span>
                  <div className="flex flex-wrap gap-1.5">
                    {vendor.languages.map(l => (
                      <span key={l} className="px-2.5 py-1 rounded-lg bg-surface border border-line text-text-muted text-[10px] uppercase font-bold">{l}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-text-subtle uppercase tracking-wider block mb-2">Zeremonien & Bräuche</span>
                  <div className="flex flex-wrap gap-1.5">
                    {vendor.rituals.map(r => (
                      <span key={r} className="px-2.5 py-1 rounded-lg bg-accent-warm/10 border border-accent-warm/20 text-accent-warm text-[10px] capitalize font-bold">{r}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Venue Specific Details */}
            {vendor.category === "venue" && vendor.venue_details && (
              <div className="vendor-section-card p-6 sm:p-8 space-y-4">
                <h2 className="text-base font-bold font-display text-foreground border-b border-line pb-3">Location & Logistik Richtlinien</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {[
                    { label: "Eigenes Catering gestattet", val: vendor.venue_details.externalCateringAllowed ? "Ja (Freie Catering-Wahl)" : "Nein (Hauseigene Küche Pflicht)" },
                    { label: "Halal Speiseoptionen möglich", val: vendor.venue_details.halalPossible ? "Ja (100% Halal zertifizierbar)" : "Nein" },
                    { label: "Geschlechtertrennung machbar", val: vendor.venue_details.separatedAreasPossible ? "Ja (Separater Eingang / Saal)" : "Nein" },
                    { label: "Ausgewiesener Gebetsraum", val: vendor.venue_details.prayerRoomPossible ? "Ja (Steht kostenlos zur Verfügung)" : "Nein" },
                    { label: "Bühne für Live-Band vorhanden", val: vendor.venue_details.stageAvailable ? "Ja" : "Nein" },
                    { label: "Große Tanzfläche / Halay tauglich", val: vendor.venue_details.dancefloorAvailable ? "Ja" : "Nein" },
                    { label: "Lärmpegelgrenze (Schallschutz)", val: vendor.venue_details.soundLimitDb ? `${vendor.venue_details.soundLimitDb} dB` : "Keine Lärmgrenze" },
                    { label: "Sperrstunde", val: vendor.venue_details.curfewTime ? `ab ${vendor.venue_details.curfewTime} Uhr` : "Open End" },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex justify-between items-center py-2 border-b border-line">
                      <span className="text-text-muted">{label}:</span>
                      <strong className="text-foreground text-[11px]">{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Inquiry Widget & Gemini Planner (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Gemini Live Checker */}
            <div className="vendor-section-card p-6 relative text-left">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-accent-gold animate-float" />
                <h3 className="font-bold text-sm text-foreground font-display">Traditions-Check (AI)</h3>
              </div>
              <p className="text-[10px] text-text-muted leading-relaxed mb-4">
                Simuliert die Eignung dieses Partners für eure Wunschrituale direkt über Google Gemini.
              </p>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[9px] font-bold text-text-subtle uppercase mb-1">Deine Kultur:</label>
                  <select
                    value={selectedCulture}
                    onChange={(e) => setSelectedCulture(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-surface-raised border border-line text-[11px] text-foreground outline-none cursor-pointer"
                  >
                    <option value="turkish">Türkische Feier</option>
                    <option value="arabic">Arabische Feier</option>
                    <option value="albanian">Albanische Feier</option>
                    <option value="indian">Indische Feier</option>
                    <option value="persian">Persische Feier</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-text-subtle uppercase mb-1">Zeremonie:</label>
                  <select
                    value={selectedRitual}
                    onChange={(e) => setSelectedRitual(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-surface-raised border border-line text-[11px] text-foreground outline-none cursor-pointer"
                  >
                    <option value="kina">Kına-Abend</option>
                    <option value="zaffe">Zaffe-Einzug</option>
                    <option value="nikah">Nikah-Zeremonie</option>
                    <option value="baraat">Baraat-Prozession</option>
                    <option value="mehndi">Mehndi-Zeremonie</option>
                  </select>
                </div>

                <button
                  onClick={getAiCompatibility}
                  disabled={explaining}
                  className="w-full py-2 bg-surface-raised hover:bg-surface text-foreground border border-line text-[10px] font-bold tracking-wider uppercase rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {explaining ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-gold" />
                      Erstelle Report...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-accent-gold" />
                      Kompatibilität prüfen
                    </>
                  )}
                </button>

                {aiExplanation && (
                  <div className="p-3 bg-surface rounded-lg border border-accent-gold/15 text-[11.5px] text-text-muted italic leading-relaxed mt-3 whitespace-pre-line animate-float">
                    "{aiExplanation}"
                  </div>
                )}
              </div>
            </div>

            {/* Lead Form Inquiry widget */}
            <div className="vendor-section-card p-6 sm:p-8 text-left">
              <h3 className="font-bold text-base text-foreground mb-2 flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-accent-gold" />
                Terminanfrage senden
              </h3>
              <p className="text-[11px] text-text-muted leading-relaxed mb-6">
                Sende deine Wünsche direkt an {vendor.name}. Die Anfrage wird in Echtzeit qualifiziert.
              </p>

              {inquirySent ? (
                <div className="p-8 text-center bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto animate-float" />
                  <h4 className="font-bold text-foreground text-xs">Anfrage erfolgreich!</h4>
                  <p className="text-[10px] text-text-muted leading-relaxed">
                    Deine Parameter wurden geseedet. Der Partner meldet sich in Kürze bei dir.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4 text-[11px]">
                  {inquiryError && (
                    <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{inquiryError}</span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="couple_name" className="block text-text-muted font-semibold mb-1.5">Namen des Brautpaares *</label>
                    <input
                      id="couple_name"
                      name="couple_name"
                      type="text" required
                      placeholder="z.B. Leyla & Ahmed"
                      value={name} onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="couple_email" className="block text-text-muted font-semibold mb-1.5">E-Mail-Adresse *</label>
                    <input
                      id="couple_email"
                      name="couple_email"
                      type="email" required
                      placeholder="name@hochzeit.de"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="couple_phone" className="block text-text-muted font-semibold mb-1.5">Telefonnummer (optional)</label>
                    <input
                      id="couple_phone"
                      name="couple_phone"
                      type="tel"
                      placeholder="+49 ..."
                      value={phoneState} onChange={(e) => setPhoneState(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="guest_count" className="block text-text-muted font-semibold mb-1.5">Gästezahl</label>
                      <input
                        id="guest_count"
                        name="guest_count"
                        type="number"
                        min={10} max={4000}
                        value={guestCount} onChange={(e) => setGuestCount(parseInt(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="budget_eur" className="block text-text-muted font-semibold mb-1.5">Budget (€)</label>
                      <input
                        id="budget_eur"
                        name="budget_eur"
                        type="number"
                        min={100}
                        value={budget} onChange={(e) => setBudget(parseInt(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-text-muted font-semibold mb-1.5">Wünsche & traditionelle Details</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      placeholder="Erzähl uns z.B. von lauter Dabke-Musik, Kına-Vorbereitungen oder vegetarischen Wünschen..."
                      value={message} onChange={(e) => setMessage(e.target.value)}
                      className="w-full p-3 rounded-xl border border-line bg-surface-raised text-foreground focus:border-accent-gold outline-none resize-none"
                    />
                  </div>

                  <div className="space-y-2 border-t border-line pt-3">
                    <label className="flex items-center gap-2 text-text-muted cursor-pointer">
                      <input
                        id="halal_required"
                        name="halal_required"
                        type="checkbox"
                        checked={halalRequired}
                        onChange={(e) => setHalalRequired(e.target.checked)}
                        className="accent-accent-gold"
                      />
                      <span>100% Halal Verpflegung erwünscht</span>
                    </label>
                    {vendor.category === "venue" && (
                      <label className="flex items-center gap-2 text-text-muted cursor-pointer">
                        <input
                          id="catering_required"
                          name="catering_required"
                          type="checkbox"
                          checked={cateringRequired}
                          onChange={(e) => setCateringRequired(e.target.checked)}
                          className="accent-accent-gold"
                        />
                        <span>Eigenes Catering (Fremdcaterer) nötig</span>
                      </label>
                    )}
                  </div>

                  <div className="flex items-start gap-2.5 text-[9px] text-text-subtle leading-relaxed border-t border-line pt-3">
                    <input
                      type="checkbox"
                      required
                      id="vendor-consent"
                      name="vendor-consent"
                      defaultChecked
                      className="mt-0.5 accent-accent-gold"
                    />
                    <label htmlFor="vendor-consent" className="cursor-pointer">
                      Ich stimme der direkten Weitergabe dieser Anfragedaten an den Anbieter zur Kontaktaufnahme zu. *
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingInquiry}
                    className="w-full py-3 rounded-xl font-bold text-black gold-gradient-bg transition-all flex items-center justify-center gap-1.5 text-xs shadow hover:opacity-95"
                  >
                    {submittingInquiry ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-black" />
                        Qualifiziere Lead...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        Inquiry absenden
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

        {/* ── Ähnliche Partner Karussell ── */}
        {similarVendors.length > 0 && (
          <section className="border-t border-line pt-16 pb-8 mt-12">
            <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 mb-8 text-left">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">Ähnliche Partner entdecken</h2>
                <p className="text-text-muted text-xs mt-1">
                  Handverlesene Empfehlungen aus der Kategorie "{vendor.category === "venue" ? "Festsäle" : vendor.category.toUpperCase()}", die euch ebenfalls gefallen könnten.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {similarVendors.map((sv) => {
                const svImage = sv.image_url || FALLBACK_IMAGE[sv.category] || "/venue_ballroom_turkish.png";
                const isSvWishlisted = wishlist.includes(sv.id);
                const priceLabel = sv.price_from
                  ? `ab ${sv.price_from} € / ${sv.price_unit ?? "Veranstaltung"}`
                  : `${sv.min_budget.toLocaleString("de-DE")} € - ${sv.max_budget.toLocaleString("de-DE")} €`;

                return (
                  <div
                    key={sv.id}
                    className="vendor-section-card overflow-hidden flex flex-col justify-between hover:scale-[1.01] hover:border-accent-gold/40 transition-all group relative"
                  >
                    <Link href={`/vendor/${sv.slug}`} className="block flex-1 cursor-pointer">
                      <div className="relative h-48 w-full bg-stone-950 overflow-hidden">
                        <img
                          src={svImage}
                          alt={sv.name}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 z-30">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const next = wishlist.includes(sv.id)
                                ? wishlist.filter((w) => w !== sv.id)
                                : [...wishlist, sv.id];
                              setWishlist(next);
                              localStorage.setItem("mosaic_wishlist_ids", JSON.stringify(next));
                              // Dispatch event to sync with other components
                              window.dispatchEvent(new Event("storage"));
                            }}
                            className="p-2 rounded-lg bg-background/84 hover:bg-background backdrop-blur-md border border-line text-foreground transition-all shadow-md cursor-pointer"
                            aria-label="Auf Merkliste speichern"
                          >
                            <Heart className={`w-3.5 h-3.5 transition-colors ${isSvWishlisted ? "fill-red-500 text-red-500" : "text-foreground"}`} />
                          </button>
                        </div>
                        <div className="absolute top-3 left-3 bg-background/84 backdrop-blur px-2.5 py-1 rounded-lg text-[10px] font-bold text-accent-emerald flex items-center gap-1 border border-line">
                          <Star className="w-3 h-3 fill-accent-emerald text-accent-emerald animate-pulse" />
                          <span>{sv.rating.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2 text-left">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-sm text-foreground group-hover:text-accent-gold transition-colors line-clamp-1">{sv.name}</h3>
                        </div>
                        <p className="text-[11px] text-text-muted line-clamp-2 min-h-[32px]">
                          {sv.tag_line || "Erstklassige Begleitung für euren großen Tag."}
                        </p>
                        <div className="flex items-center gap-1 text-text-subtle text-[11px] mt-2">
                          <MapPin className="w-3.5 h-3.5 text-accent-gold" />
                          <span>{sv.city}</span>
                        </div>
                      </div>
                    </Link>

                    <div className="p-5 pt-0 text-left border-t border-line mt-auto flex items-center justify-between">
                      <div>
                        <span className="font-bold text-foreground text-[13px]">{priceLabel}</span>
                      </div>
                      <Link
                        href={`/vendor/${sv.slug}`}
                        className="px-3 py-1.5 bg-surface-raised hover:bg-surface text-foreground border border-line text-[10px] font-bold uppercase rounded-lg flex items-center gap-1 transition-colors"
                      >
                        Profil ansehen
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
