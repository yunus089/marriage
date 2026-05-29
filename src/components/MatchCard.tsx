"use client";

import { MatchResult } from "@/lib/matchingEngine";
import {
  MapPin,
  Star,
  Users,
  CheckCircle,
  Shield,
  AlertTriangle,
  Heart,
} from "lucide-react";

interface MatchCardProps {
  match: MatchResult;
  index: number;
  inWishlist: boolean;
  isSelected: boolean;
  variant?: "default" | "compact";
  onToggleWishlist: () => void;
  onSelect: () => void;
  onOpenModal: () => void;
}

const CULTURE_MAP: Record<string, { name: string; emoji: string }> = {
  turkish: { name: "Türkisch", emoji: "🇹🇷" },
  arabic: { name: "Arabisch", emoji: "🌙" },
  albanian: { name: "Albanisch", emoji: "🦅" },
  bosnian: { name: "Bosnisch", emoji: "🌿" },
  indian: { name: "Indisch", emoji: "🇮🇳" },
  persian: { name: "Persisch", emoji: "🦁" },
  mixed_international: { name: "Gemischt", emoji: "🌍" },
};

const VENUE_IMAGES: Record<string, string> = {
  venue: "/venue_ballroom_turkish.png",
  catering: "/venue_catering_halal.png",
  henna_artist: "/venue_kina_henna.png",
  dj: "/venue_arabic_zaffe.png",
  photography: "/venue_outdoor_garden.png",
  decor: "/venue_indian_sangeet.png",
};

export default function MatchCard({
  match,
  index,
  inWishlist,
  isSelected,
  variant = "default",
  onToggleWishlist,
  onSelect,
  onOpenModal,
}: MatchCardProps) {
  const getImg = () => {
    return (
      match.vendor.imageUrl ||
      VENUE_IMAGES[match.vendor.category] ||
      "/venue_ballroom_turkish.png"
    );
  };

  const getInitials = (name: string): string => {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const buildTrustSignals = () => {
    const signals: string[] = [];
    if (match.vendor.isVerified) signals.push("verifiziertes Profil");
    if (match.vendor.rating >= 4.8)
      signals.push(`starke Reputation (${match.vendor.rating.toFixed(1)} Sterne)`);
    if (match.vendor.venueDetails?.prayerRoomPossible)
      signals.push("Gebetsraum möglich");
    if (match.vendor.venueDetails?.separatedAreasPossible)
      signals.push("getrennte Bereiche machbar");
    if (match.vendor.venueDetails?.externalCateringAllowed)
      signals.push("eigene Caterer-Regeln klar");
    if (match.vendor.languages.length > 1)
      signals.push(
        `mehrsprachig (${match.vendor.languages.slice(0, 3).join(", ").toUpperCase()})`
      );
    return signals.slice(0, 3);
  };

  const trustSignals = buildTrustSignals();
  const imgUrl = getImg();
  const isCompact = variant === "compact";
  
  // A simple heuristic for whether the image is actually a valid mock URL or fallback placeholder
  const hasValidImage =
    match.vendor.imageUrl &&
    (match.vendor.imageUrl.startsWith("http") ||
      match.vendor.imageUrl.startsWith("/venue_"));

  return (
    <article
      className={`overflow-hidden rounded-[28px] border transition-all duration-300 ${
        isSelected
          ? "border-accent-gold shadow-[0_22px_80px_rgba(226,183,85,0.18)] bg-surface-raised"
          : "border-line bg-surface-raised hover:border-foreground/20 hover:shadow-[0_20px_70px_rgba(125,86,31,0.12)]"
      } ${isCompact ? "h-full" : ""}`}
    >
      <div className={`grid ${isCompact ? "xl:grid-cols-[0.78fr_1.22fr]" : "md:grid-cols-[0.95fr_1.05fr]"}`}>
        {/* Left Side Cover Image or Initials Fallback */}
        <div className={`relative overflow-hidden bg-background ${isCompact ? "min-h-[220px]" : "min-h-[250px]"}`}>
          {hasValidImage ? (
            <>
              <img
                src={imgUrl}
                alt={match.vendor.name}
                className={`h-full w-full object-cover transition-transform duration-700 hover:scale-105 ${isCompact ? "min-h-[220px]" : "min-h-[250px]"}`}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,9,8,0.08),transparent_24%,transparent_58%,rgba(11,9,8,0.14))]" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/22 via-black/6 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-[#0b0b0f] to-[#20170a] text-center p-6 border-r border-line">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent-gold/10 border border-accent-gold/30 text-accent-gold font-display text-3xl font-extrabold shadow-inner mb-3">
                {getInitials(match.vendor.name)}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2b755]/80">
                {match.vendor.category === "venue" ? "Saal & Location" : match.vendor.category}
              </span>
            </div>
          )}

          {/* Wishlist Button */}
          <button
            className={`heart-btn absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm border border-line shadow-sm transition-all hover:bg-background ${
              inWishlist ? "active scale-110" : ""
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist();
            }}
            aria-label={inWishlist ? "Aus Merkliste entfernen" : "Merken"}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                inWishlist ? "fill-red-500 text-red-500" : "text-foreground"
              }`}
            />
          </button>

          {/* Header Badges */}
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="rounded-full bg-background/92 px-3 py-1 text-[11px] font-bold text-foreground shadow-sm">
              #{index + 1} Shortlist
            </span>
            <span className="rounded-full bg-accent-emerald px-3 py-1 text-[11px] font-bold text-white shadow-sm">
              {match.score}% Fit
            </span>
          </div>
        </div>

        {/* Right Side Content details */}
        <div className={`relative flex flex-col justify-between bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.96))] dark:bg-[linear-gradient(180deg,rgba(31,26,22,0.72),rgba(29,26,23,0.96))] ${isCompact ? "p-5 sm:p-6" : "p-6 sm:p-7"}`}>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(232,168,48,0.08),transparent_30%)]" />
          <div>
            {/* Title with Truncation and Tooltip on hover */}
            <div className={isCompact ? "mb-2.5" : "mb-3"}>
              <h2
                className={`font-display font-semibold text-foreground truncate cursor-help ${isCompact ? "text-[21px]" : "text-[23px]"}`}
                title={match.vendor.name}
              >
                {match.vendor.name}
              </h2>
              
              {/* Culture Tags with Max 3 and Overflow Badge */}
              {match.vendor.cultures && match.vendor.cultures.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {match.vendor.cultures.slice(0, 3).map((c) => {
                    const mapped = CULTURE_MAP[c] || { name: c, emoji: "✨" };
                    return (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-full bg-accent-gold/8 border border-accent-gold/15 px-2 py-0.5 text-[11px] font-medium text-[#e2b755]"
                      >
                        <span>{mapped.emoji}</span>
                        <span>{mapped.name}</span>
                      </span>
                    );
                  })}
                  {match.vendor.cultures.length > 3 && (
                    <span className="inline-flex items-center rounded-full bg-surface-raised border border-line px-2 py-0.5 text-[10px] font-bold text-text-subtle">
                      +{match.vendor.cultures.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Micro Details Row */}
            <div className={`flex flex-wrap items-center gap-3 text-[12px] text-text-muted ${isCompact ? "mb-3" : "mb-4"}`}>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {match.vendor.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-current text-accent-gold" />
                {match.vendor.rating.toFixed(1)}
              </span>
              {match.vendor.venueDetails?.seatedCapacity ? (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  bis {match.vendor.venueDetails.seatedCapacity}
                </span>
              ) : null}
            </div>

            {/* Tagline / Short Description */}
            <p className={`text-[13px] leading-relaxed text-text-muted ${isCompact ? "mb-4" : "mb-5"}`}>
              {match.vendor.shortDescription}
            </p>

            {/* Why Matching Spec Grids */}
            <div className={`grid gap-3 ${isCompact ? "mb-4" : "mb-5"} sm:grid-cols-2`}>
              <div className="rounded-2xl border border-line/5 bg-background/86 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:bg-background/60">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                  Perfekt im Detail (Operativer Fit)
                </div>
                <div className="space-y-2">
                  {match.reasons.slice(0, isCompact ? 1 : 2).map((reason) => (
                    <div
                      key={reason}
                      className="flex items-start gap-2 text-[12px] text-foreground/80 leading-snug"
                    >
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-emerald" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line/5 bg-background/86 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:bg-background/60">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-text-subtle">
                  Geborgenheit für eure Familie (Trust & Reputation)
                </div>
                <div className="space-y-2">
                  {trustSignals.slice(0, isCompact ? 2 : 3).map((signal) => (
                    <div
                      key={signal}
                      className="flex items-start gap-2 text-[12px] text-foreground/80 leading-snug"
                    >
                      <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-gold" />
                      <span>{signal}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Warnings Alert block */}
            {match.warnings.length > 0 && (
              <div className={`rounded-2xl border border-accent-gold/20 bg-[linear-gradient(180deg,rgba(232,168,48,0.09),rgba(232,168,48,0.03))] p-4 ${isCompact ? "mb-4" : "mb-5"}`}>
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-accent-gold">
                  Herzensangelegenheiten (Vorab abzustimmen)
                </div>
                <div className="space-y-2">
                  {match.warnings.slice(0, isCompact ? 1 : 2).map((warning) => (
                    <div
                      key={warning}
                      className="flex items-start gap-2 text-[12px] text-text-muted leading-snug"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-gold" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className={`flex flex-wrap gap-3 ${isCompact ? "pt-1" : ""}`}>
            <button
              onClick={onOpenModal}
              className="rounded-xl bg-foreground px-5 py-3 text-[13px] font-semibold text-background transition-all hover:opacity-90 active:scale-[0.98]"
            >
              Intro mit diesem Haus anfragen
            </button>
            <button
              onClick={onSelect}
              className={`rounded-xl border px-5 py-3 text-[13px] font-semibold transition-all active:scale-[0.98] ${
                isSelected
                  ? "border-accent-gold bg-accent-gold/10 text-accent-gold"
                  : "border-line text-text-muted hover:border-foreground/30"
              }`}
            >
              Warum dieses Haus
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
