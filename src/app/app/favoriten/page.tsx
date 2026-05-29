"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, Users, Star, X, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Vendor } from "../../../data/vendors";

const VENUE_IMAGES: Record<string, string> = {
  venue:        "/venue_ballroom_turkish.png",
  catering:     "/venue_catering_halal.png",
  henna_artist: "/venue_kina_henna.png",
  dj:           "/venue_arabic_zaffe.png",
  photography:  "/venue_outdoor_garden.png",
  decor:        "/venue_indian_sangeet.png",
};

export default function FavoritenPage() {
  const [favs, setFavs] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = () => {
    setLoading(true);
    fetch("/api/vendors?limit=100")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch vendors");
        return res.json();
      })
      .then((data) => {
        try {
          const ids: string[] = JSON.parse(localStorage.getItem("mosaic_wishlist_ids") || "[]");
          const vendors = (data.vendors || []).filter((v: any) => ids.includes(v.id));
          setFavs(vendors);
        } catch {
          setFavs([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load wishlist dynamically:", err);
      })
      .finally(() => {
        setLoaded(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchFavorites();

    // Listen to storage changes to sync
    const handleStorageChange = () => {
      fetchFavorites();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const removeFav = (id: string) => {
    try {
      const ids: string[] = JSON.parse(localStorage.getItem("mosaic_wishlist_ids") || "[]");
      const nextIds = ids.filter((fid) => fid !== id);
      localStorage.setItem("mosaic_wishlist_ids", JSON.stringify(nextIds));
      setFavs((prev) => prev.filter((v) => v.id !== id));
      
      // Dispatch event to sync PWA bottom nav and other pages
      window.dispatchEvent(new Event("storage"));
    } catch (e) {
      console.error(e);
    }
  };

  const getImg = (v: any) =>
    v.image_url || v.imageUrl || VENUE_IMAGES[v.category] || "/venue_ballroom_turkish.png";

  if (!loaded && loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-accent-gold mb-3" />
        <p className="text-xs text-text-muted">Lade eure Merkliste...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header */}
        <div className="mb-8 text-left">
          <h1
            className="font-display font-semibold text-foreground tracking-tight mb-2"
            style={{ fontSize: "clamp(1.6rem, 3vw, 2.4rem)" }}
          >
            Eure <em className="italic gold-gradient-text font-display">Merkliste.</em>
          </h1>
          <p className="text-text-muted text-[13px]">
            {favs.length > 0
              ? `${favs.length} verifizierte Partner, die ihr euch gemerkt habt`
              : "Noch keine Partner auf eurer Merkliste"}
          </p>
        </div>

        {/* Empty State */}
        {favs.length === 0 && (
          <div className="text-center py-20 rounded-3xl border border-line bg-surface/50 max-w-4xl mx-auto">
            <Heart className="w-16 h-16 text-text-subtle/40 mx-auto mb-5" strokeWidth={1.2} />
            <h3 className="font-display font-semibold text-[20px] text-foreground mb-2">
              Merkliste ist leer
            </h3>
            <p className="text-text-muted text-[13px] max-w-sm mx-auto mb-6 leading-relaxed">
              Klickt auf das Herz ❤️ auf einem Anbieter-Profil oder einer Karte, um eure Favoriten zu speichern. Sie stehen euch dann hier offline-fähig zur Verfügung.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground text-background font-bold text-xs uppercase tracking-wider hover:opacity-88 transition-all"
            >
              Partner entdecken
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Grid */}
        {favs.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {favs.map((vendor) => {
                const rating = typeof vendor.rating === "number" ? vendor.rating : 4.8;
                const reviewCount = vendor.review_count ?? vendor.reviewsCount ?? 0;
                const description = vendor.tag_line || vendor.shortDescription || "Erstklassige Begleitung für euren großen Tag.";
                const minBudget = vendor.min_budget ?? vendor.minBudget ?? 0;
                const priceLabel = vendor.price_from
                  ? `ab ${vendor.price_from} €`
                  : minBudget > 0
                  ? `ab ${minBudget.toLocaleString("de-DE")} €`
                  : "Preis auf Anfrage";

                return (
                  <div key={vendor.id} className="listing-card group flex flex-col justify-between border border-line">
                    <Link href={`/vendor/${vendor.slug}`} className="block flex-1 cursor-pointer">
                      {/* Image */}
                      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
                        <img
                          src={getImg(vendor)}
                          alt={vendor.name}
                          className="listing-card-img"
                        />
                        {/* Remove button */}
                        <button
                          className="heart-btn active"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeFav(vendor.id);
                          }}
                          aria-label="Aus Merkliste entfernen"
                        >
                          <Heart className="w-4 h-4 fill-white text-white" />
                        </button>
                        {/* Category */}
                        <div className="absolute bottom-3 left-3">
                          <span className="pill-tag bg-white/90 text-foreground text-[10px] backdrop-blur-sm shadow-sm font-bold">
                            {vendor.category === "venue" ? "🏛️ Festsaal"
                             : vendor.category === "catering" ? "🍽️ Catering"
                             : vendor.category === "henna_artist" ? "✋ Henna"
                             : vendor.category === "dj" ? "🎵 DJ & Musik"
                             : vendor.category === "photography" ? "📸 Foto"
                             : "🌸 Dekoration"}
                          </span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-4 text-left">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-[14px] text-foreground leading-snug flex-1 group-hover:text-accent-gold transition-colors line-clamp-1">
                            {vendor.name}
                          </h3>
                          <div className="star-rating shrink-0 mt-0.5">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{rating.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-text-muted text-[11px] mb-2">
                          <MapPin className="w-3.5 h-3.5 text-accent-gold" />
                          <span>{vendor.city}</span>
                        </div>

                        <p className="text-[11.5px] text-text-muted line-clamp-2 leading-relaxed mb-3">
                          {description}
                        </p>
                      </div>
                    </Link>

                    <div className="p-4 pt-0 border-t border-line/35 mt-auto flex items-center justify-between text-left">
                      <span className="font-bold text-foreground text-[13px]">
                        {priceLabel}
                      </span>
                      <Link
                        href={`/vendor/${vendor.slug}`}
                        className="text-[11px] font-bold text-accent-gold hover:text-accent-gold-hover transition-colors uppercase tracking-wider flex items-center gap-0.5"
                      >
                        Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom CTA */}
            <div className="mt-16 text-center">
              <p className="text-text-muted text-[13px] mb-4">
                Möchtet ihr weitere passende Partner berechnen lassen?
              </p>
              <Link
                href="/matching"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-xs font-bold uppercase tracking-wider gold-gradient-bg text-white shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 hover:opacity-95 transition-all"
              >
                <Sparkles className="w-4 h-4 animate-float text-white" />
                Interaktives Matching starten
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
