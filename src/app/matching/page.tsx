"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarRange,
  Check,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
  AlertTriangle,
} from "lucide-react";
import ProgressiveStepLayout from "@/components/ProgressiveStepLayout";

const steps = [
  { id: 1, label: "Anker" },
  { id: 2, label: "Rahmen" },
  { id: 3, label: "Kultur" },
  { id: 4, label: "Trust" },
];

const CATEGORIES = [
  {
    id: "venue",
    icon: "🏛️",
    name: "Venue zuerst",
    desc: "Wir starten mit der Location als Anker eurer gesamten Hochzeit.",
    eyebrow: "Empfohlen",
  },
  {
    id: "catering",
    icon: "🍽️",
    name: "Catering",
    desc: "Falls die Venue schon feststeht und ihr nur Küche sucht.",
    eyebrow: "Spezialfall",
  },
  {
    id: "dj",
    icon: "🎵",
    name: "Musik",
    desc: "Für Zaffe, Halay, Dabke oder Baraat mit echter Energie.",
    eyebrow: "Spezialfall",
  },
  {
    id: "photography",
    icon: "📸",
    name: "Foto & Film",
    desc: "Wenn das Team für die Erinnerungen euer erster Engpass ist.",
    eyebrow: "Spezialfall",
  },
];

const CITIES = [
  { id: "München", note: "größte Dichte für Start" },
  { id: "Augsburg", note: "Bayern West" },
  { id: "Nürnberg", note: "Franken" },
  { id: "Regensburg", note: "Ostbayern" },
  { id: "Rosenheim", note: "südliches Umland" },
  { id: "Stuttgart", note: "nahe Erweiterung" },
];

const CULTURES = [
  { id: "turkish", emoji: "🇹🇷", name: "Türkisch" },
  { id: "arabic", emoji: "🌙", name: "Arabisch" },
  { id: "albanian", emoji: "🦅", name: "Albanisch" },
  { id: "bosnian", emoji: "🌿", name: "Bosnisch" },
  { id: "indian", emoji: "🇮🇳", name: "Indisch" },
  { id: "persian", emoji: "🦁", name: "Persisch" },
  { id: "mixed_international", emoji: "🌍", name: "Gemischt / international" },
];

const RITUALS = [
  { id: "kina", emoji: "🌙", name: "Kına / Henna" },
  { id: "nikah", emoji: "📜", name: "Nikah" },
  { id: "halay", emoji: "🎶", name: "Halay" },
  { id: "zaffe", emoji: "🥁", name: "Zaffe" },
  { id: "baraat", emoji: "🎉", name: "Baraat" },
  { id: "mehndi", emoji: "✋", name: "Mehndi" },
  { id: "dabke", emoji: "🕺", name: "Dabke" },
];

const DATE_FLEXIBILITY = [
  { id: "strict", label: "Fixes Datum", desc: "Wir haben ein klares Wunschdatum." },
  { id: "month", label: "Monatsfenster", desc: "Ein Monat oder 4-6 Wochen wären okay." },
  { id: "offpeak", label: "Flexibel", desc: "Freitage, Sonntage oder Nebensaison sind möglich." },
];

const DECISION_CIRCLES = [
  { id: "couple", label: "Nur wir als Paar", desc: "Wir entscheiden schnell und direkt." },
  { id: "parents", label: "Mit Eltern", desc: "Eltern haben klares Mitspracherecht." },
  { id: "family", label: "Familienrunde", desc: "Mehrere Stimmen und Reputation spielen mit." },
];

export default function MatchingQuiz() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState(1);

  const [categories, setCategories] = useState<string[]>(["venue"]);
  const [city, setCity] = useState("München");
  const [guestCount, setGuestCount] = useState(320);
  const [budget, setBudget] = useState(35000);
  const [dateFlexibility, setDateFlexibility] = useState("month");
  const [cultures, setCultures] = useState<string[]>(["turkish", "arabic"]);
  const [rituals, setRituals] = useState<string[]>(["kina", "nikah"]);
  const [halalRequired, setHalalRequired] = useState(true);
  const [externalCateringRequired, setExternalCateringRequired] = useState(true);
  const [decisionCircle, setDecisionCircle] = useState("parents");
  const [trustPriority, setTrustPriority] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const progressCopy = useMemo(() => {
    if (step === 1) return "Lasst uns gemeinsam den emotionalen Anker eurer Feier setzen.";
    if (step === 2) return "Gestalten wir den zeitlichen und räumlichen Rahmen eures großen Tages.";
    if (step === 3) return "Erzählt uns von eurer Herkunft, euren Ritualen und der Seele eurer Hochzeit.";
    return "Wie können wir eurer Familie und Community ein Gefühl vollkommener Sicherheit schenken?";
  }, [step]);

  const toggle = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const nextStep = () => setStep((current) => Math.min(4, current + 1));
  const prevStep = () => setStep((current) => Math.max(1, current - 1));

  const handleSubmit = () => {
    const params = new URLSearchParams({
      categories: categories.join(","),
      city,
      guestCount: guestCount.toString(),
      budget: budget.toString(),
      cultures: cultures.join(","),
      languages: "de,tr,en",
      rituals: rituals.join(","),
      externalCateringRequired: externalCateringRequired.toString(),
      halalRequired: halalRequired.toString(),
      dateFlexibility,
      decisionCircle,
      trustPriority: trustPriority.toString(),
    });

    setSubmitted(true);
    setTimeout(() => {
      startTransition(() => {
        router.push(`/app/matches?${params.toString()}`);
      });
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Success / Submitted Screen */}
      {submitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="text-center px-6 max-w-md">
            <div className="mb-6 flex items-center justify-center">
              <div className="relative h-20 w-20">
                <div className="absolute inset-0 animate-ping rounded-full bg-accent-gold/20" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-accent-gold/10 border border-accent-gold/30">
                  <Check className="h-8 w-8 text-accent-gold" />
                </div>
              </div>
            </div>
            <h2 className="font-display text-2xl font-semibold text-foreground mb-3">
              Euer gemeinsames Abenteuer beginnt! ✨
            </h2>
            <p className="text-[14.5px] leading-relaxed text-text-muted mb-6">
              Euer Hochzeitsbrief wurde mit Liebe erfasst. Wir weben nun eure persönliche Shortlist und melden uns <strong className="text-foreground">innerhalb von 48 Stunden</strong> mit Partnern, die euer Herz berühren werden.
            </p>
            <div className="grid gap-3 rounded-[22px] border border-line bg-surface-raised p-5 text-left">
              <div className="flex items-start gap-3 text-[13px] text-text-muted">
                <span className="mt-0.5 text-accent-gold">1.</span>
                <span>Wir prüfen euren Brief gegen unsere Bayern-Venue-Datenbank.</span>
              </div>
              <div className="flex items-start gap-3 text-[13px] text-text-muted">
                <span className="mt-0.5 text-accent-gold">2.</span>
                <span>Nur Venues mit ≥90% Kultur- und Trust-Match kommen in die Shortlist.</span>
              </div>
              <div className="flex items-start gap-3 text-[13px] text-text-muted">
                <span className="mt-0.5 text-accent-gold">3.</span>
                <span>Ihr bekommt keine unpassenden Massenanfragen — nur echte Kandidaten.</span>
              </div>
            </div>
            <p className="mt-5 text-[11px] text-text-subtle">
              Wir laden eure Matches...
            </p>
          </div>
        </div>
      )}

      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 78% 55% at 50% 0%, rgba(232,168,48,0.1) 0%, transparent 62%)",
          }}
        />
        <div
          className="absolute -left-20 top-20 h-64 w-64 rounded-full blur-3xl"
          style={{ background: "rgba(245, 137, 122, 0.06)" }}
        />
        <div
          className="absolute -right-20 bottom-20 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "rgba(232, 168, 48, 0.05)" }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div className="text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent-gold/20 bg-accent-gold/8 px-4 py-1.5 text-[12px] font-semibold text-accent-gold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Klarheit statt Anfrage-Chaos
            </div>
            <h1
              className="font-display font-semibold tracking-tight text-foreground"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
            >
              Erzaehlt uns von
              <br />
              <span className="gold-gradient-text italic">eurer Hochzeit</span>
            </h1>
            <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-text-muted">
              Kein kaltes Formular, kein Marketing-Quiz.
              Sondern ein klarer Start fuer eine Feier, die sonst schnell zwischen WhatsApp,
              Familienmeinungen und offenen Fragen zerfaellt.
            </p>
          </div>

          <div className="glass rounded-[28px] p-6 text-left border border-line bg-surface-raised/35">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-accent-gold">
              Bayern-Spezifisch
            </div>
            <div className="font-display text-[15px] font-semibold text-foreground">
              Verifizierte Partner in Bayern
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-text-muted">
              Von Muenchen bis Oberbayern: Locations und Teams, die grosse Feiern,
              kulturelle Braeuche und sensible Anforderungen ernst nehmen.
            </p>
          </div>
        </div>

        <div className="mobile-luxury-strip mb-6 rounded-[26px] border border-line bg-surface-raised p-4 text-left shadow-[0_22px_60px_rgba(125,86,31,0.08)] lg:hidden">
          <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-accent-gold">
            Brief Snapshot
          </div>
          <div className="relative grid gap-3 text-[12.5px] text-text-muted sm:grid-cols-2">
            <div className="rounded-2xl bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                <div className="font-semibold text-foreground">
                  {categories.length === 0 ? "Keine Auswahl" : categories.includes("venue") ? "Venue + Mehr" : categories.join(", ")}
                </div>
                <div>{city} · {dateFlexibility}</div>
              </div>
            <div className="rounded-2xl bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
              <div className="font-semibold text-foreground">{guestCount} Gaeste</div>
              <div>Budget bis {budget.toLocaleString("de-DE")} €</div>
            </div>
            <div className="rounded-2xl bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] sm:col-span-2">
              <div className="font-semibold text-foreground">
                {decisionCircle === "couple" ? "Paar entscheidet" : decisionCircle === "parents" ? "Eltern im Kreis" : "Familienrunde"}
              </div>
              <div>{trustPriority ? "Trust priorisiert" : "rein operativer Fokus"}</div>
            </div>
          </div>
        </div>

        <div className="mb-8 grid gap-3 text-left md:grid-cols-[1.2fr_0.8fr_1fr]">
          {[
            "Fuer grosse Feiern mit echter Familienrealitaet",
            "Fuer Venues, die nicht nur verfuegbar, sondern passend sein muessen",
            "Fuer Paare, die weniger erklaeren und sicherer entscheiden wollen",
          ].map((line, index) => (
            <div
              key={line}
              className={`story-card px-4 py-4 text-[12.5px] leading-relaxed text-text-muted ${
                index === 1 ? "md:translate-y-6" : ""
              } ${index === 2 ? "md:-translate-y-3" : ""}`}
            >
              {line}
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass rounded-[32px] border border-line p-6 sm:p-8">
            <ProgressiveStepLayout
              currentStep={step}
              totalSteps={4}
              steps={steps}
              progressCopy={progressCopy}
            >
              {step === 1 && (
                <div className="space-y-8 text-left">
                  <div>
                    <h2 className="text-[24px] font-display font-semibold text-foreground">
                      Welche Träume dürfen wir für euren großen Tag weben?
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-text-muted">
                      Ihr könnt mehrere Bereiche wählen — wir koordinieren alle Träume parallel.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {CATEGORIES.map((item) => {
                      const isSelected = categories.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() =>
                            setCategories(prev =>
                              prev.includes(item.id)
                                ? prev.filter(c => c !== item.id)
                                : [...prev, item.id]
                            )
                          }
                          className={`rounded-[24px] border p-5 text-left transition-all relative ${
                            isSelected
                              ? "border-accent-gold bg-accent-gold/10 text-foreground shadow-[0_0_20px_rgba(192,124,26,0.12)]"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/25 hover:shadow-sm"
                          }`}
                        >
                          {/* Multi-select checkmark */}
                          <div className={`absolute top-3 right-3 h-5 w-5 rounded-full flex items-center justify-center border-2 transition-all ${
                            isSelected
                              ? "border-accent-gold bg-accent-gold text-white"
                              : "border-line"
                          }`}>
                            {isSelected && <Check className="h-3 w-3 text-white" />}
                          </div>

                          <div className="mb-3 flex items-center gap-3">
                            <span className="text-3xl">{item.icon}</span>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                                isSelected
                                  ? "bg-accent-gold text-white"
                                  : "bg-accent-gold/10 text-accent-gold"
                              }`}
                            >
                              {item.eyebrow}
                            </span>
                          </div>
                          <div className="text-[15px] font-semibold">{item.name}</div>
                          <p
                            className={`mt-2 text-[12px] leading-relaxed ${
                              isSelected ? "text-foreground" : "text-text-muted"
                            }`}
                          >
                            {item.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8 text-left">
                  <div>
                    <h2 className="text-[24px] font-display font-semibold text-foreground">
                      Wo, wann und mit wie vielen eurer Liebsten möchtet ihr feiern?
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-text-muted">
                      Das ist der zeitliche und räumliche Rahmen, an dem sich eure Träume entfalten.
                    </p>
                  </div>

                  <div>
                    <label className="mb-3 block text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Region / Fokus
                    </label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {CITIES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setCity(item.id)}
                          className={`rounded-2xl border px-4 py-3 text-left transition-all ${
                            city === item.id
                              ? "border-accent-gold bg-accent-gold/10 text-foreground shadow-[0_0_12px_rgba(192,124,26,0.1)]"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/25"
                          }`}
                        >
                          <div className="text-[13px] font-semibold">{item.id}</div>
                          <div className={`mt-1 text-[10px] ${city === item.id ? "text-accent-gold font-medium" : "text-text-subtle"}`}>
                            {item.note}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-8 sm:grid-cols-2">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-text-muted">
                          Gästeanzahl (Familie & Liebste)
                        </label>
                        <span className="text-[20px] font-display font-semibold text-foreground">
                          {guestCount}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={80}
                        max={900}
                        step={20}
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full cursor-pointer"
                        style={{ accentColor: "var(--accent-gold)" }}
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-text-subtle">
                        <span>80</span>
                        <span>400</span>
                        <span>900</span>
                      </div>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-text-muted">
                          Gesamtbudget-Rahmen
                        </label>
                        <span className="text-[20px] font-display font-semibold gold-gradient-text">
                          {budget.toLocaleString("de-DE")} €
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10000}
                        max={120000}
                        step={2500}
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                        className="w-full cursor-pointer"
                        style={{ accentColor: "var(--accent-gold)" }}
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-text-subtle">
                        <span>10k</span>
                        <span>60k</span>
                        <span>120k</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-3 block text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Date-Flexibilitaet
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {DATE_FLEXIBILITY.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setDateFlexibility(item.id)}
                          className={`rounded-[22px] border p-4 text-left transition-all ${
                            dateFlexibility === item.id
                              ? "border-accent-gold bg-accent-gold/10 text-foreground"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/30"
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-2 text-[13px] font-semibold">
                            <CalendarRange className="h-4 w-4 text-accent-gold" />
                            {item.label}
                          </div>
                          <p className="text-[11px] leading-relaxed text-text-muted">{item.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8 text-left">
                  <div>
                    <h2 className="text-[24px] font-display font-semibold text-foreground">
                      Welcher kulturelle Reichtum fließt an eurem großen Tag zusammen?
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-text-muted">
                      Wir glauben an die Schönheit eurer Traditionen. Erzählt uns konkret, was
                      euch und euren Familien am Herzen liegt.
                    </p>
                  </div>

                  <div>
                    <label className="mb-3 block text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Kulturmix
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CULTURES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => toggle(cultures, setCultures, item.id)}
                          className={`rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-all ${
                            cultures.includes(item.id)
                              ? "border-accent-gold bg-accent-gold/10 text-foreground shadow-sm"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/25"
                          }`}
                        >
                          <span className="mr-2">{item.emoji}</span>
                          {item.name}
                        </button>
                      ))}
                    </div>
                    {cultures.length === 0 && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-[12px] text-red-400 font-semibold animate-pulse">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>Bitte wähle mindestens eine Hochzeitskultur aus.</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-3 block text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Schluesselrituale
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {RITUALS.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => toggle(rituals, setRituals, item.id)}
                          className={`rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-all ${
                            rituals.includes(item.id)
                              ? "border-accent-gold bg-accent-gold/10 text-accent-gold"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/30"
                          }`}
                        >
                          <span className="mr-2">{item.emoji}</span>
                          {item.name}
                        </button>
                      ))}
                    </div>
                    {rituals.length === 0 && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-[12px] text-red-400 font-semibold animate-pulse">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>Bitte wähle mindestens ein Schlüsselritual aus (z.B. Nikah, Henna).</span>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-start gap-3 rounded-[22px] border border-line bg-surface-raised p-4">
                      <input
                        type="checkbox"
                        checked={halalRequired}
                        onChange={(e) => setHalalRequired(e.target.checked)}
                        className="mt-0.5 accent-accent-emerald"
                      />
                      <div>
                        <div className="text-[13px] font-bold text-foreground">Halal ist Pflicht</div>
                        <div className="mt-1 text-[11px] leading-relaxed text-text-muted">
                          Wir wollen nur Venues oder Konzepte, die diese Anforderung
                          glaubwuerdig tragen koennen.
                        </div>
                      </div>
                    </label>

                    <label className="flex cursor-pointer items-start gap-3 rounded-[22px] border border-line bg-surface-raised p-4">
                      <input
                        type="checkbox"
                        checked={externalCateringRequired}
                        onChange={(e) => setExternalCateringRequired(e.target.checked)}
                        className="mt-0.5 accent-accent-gold"
                      />
                      <div>
                        <div className="text-[13px] font-bold text-foreground">Eigenes Catering noetig</div>
                        <div className="mt-1 text-[11px] leading-relaxed text-text-muted">
                          Wir brauchen Venue-Optionen, die nicht alles an Inhouse-Regeln
                          festmachen.
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8 text-left">
                  <div>
                    <h2 className="text-[24px] font-display font-semibold text-foreground">
                      Wer teilt the Vorfreude mit euch und schenkt weisen Rat?
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-text-muted">
                      Hochzeiten sind Feste der Gemeinschaft. Wer darf sich mit der Location vollkommen sicher und geborgen fühlen?
                    </p>
                  </div>

                  <div>
                    <label className="mb-3 block text-[11px] font-bold uppercase tracking-widest text-text-muted">
                      Decision Circle
                    </label>
                    <div className="grid gap-3">
                      {DECISION_CIRCLES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setDecisionCircle(item.id)}
                          className={`rounded-[24px] border p-4 text-left transition-all ${
                            decisionCircle === item.id
                              ? "border-accent-gold bg-accent-gold/[0.04] text-foreground shadow-[0_0_15px_rgba(192,124,26,0.08)]"
                              : "border-line bg-surface-raised text-foreground hover:border-accent-gold/25"
                          }`}
                        >
                          <div className="text-[14px] font-semibold">{item.label}</div>
                          <p className={`mt-1 text-[11px] ${decisionCircle === item.id ? "text-foreground/80" : "text-text-muted"}`}>
                            {item.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-[24px] border border-accent-gold/20 bg-accent-gold/6 p-5">
                    <input
                      type="checkbox"
                      checked={trustPriority}
                      onChange={(e) => setTrustPriority(e.target.checked)}
                      className="mt-0.5 accent-accent-gold"
                    />
                    <div>
                      <div className="text-[14px] font-bold text-foreground">
                        Sicherheit in der Auswahl priorisieren
                      </div>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-text-muted">
                        Zeigt uns lieber Orte, die sich fuer Familie und Umfeld richtig anfuehlen,
                        auch wenn sie nicht die guenstigste Option sind.
                      </p>
                    </div>
                  </label>
                </div>
              )}
            </ProgressiveStepLayout>

            <div className="mt-10 flex items-center justify-between border-t border-line pt-8">
              <button
                onClick={() => (step > 1 ? prevStep() : router.back())}
                className="flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-[13.5px] font-semibold text-text-muted transition-all hover:bg-surface hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurueck
              </button>

              {step < 4 ? (
                <button
                  onClick={nextStep}
                  disabled={step === 1 && categories.length === 0 || step === 3 && (cultures.length === 0 || rituals.length === 0)}
                  className="flex items-center gap-2 rounded-xl bg-foreground px-7 py-3 text-[13.5px] font-semibold text-background transition-all hover:opacity-90 disabled:opacity-40"
                >
                  Weiter
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="flex items-center gap-2 rounded-xl px-7 py-3 text-[13.5px] font-semibold text-black gold-gradient-bg shadow-lg transition-all hover:opacity-92 disabled:opacity-50"
                >
                  <Sparkles className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
                  {isPending ? "Kuratiere eure Auswahl..." : "Shortlist anfragen"}
                </button>
              )}
            </div>
          </div>

          <aside className="hidden space-y-5 text-left lg:block">
            <div className="glass rounded-[28px] p-6">
              <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-accent-gold">
                Eure Auswahl bisher
              </div>
              <div className="space-y-4 text-[13px] text-text-muted">
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-4 w-4 text-accent-gold" />
                  <div>
                    <div className="font-semibold text-foreground">
                      {categories.length === 0 ? "Nichts gewählt" : categories.map(c => CATEGORIES.find(cat => cat.id === c)?.name ?? c).join(" + ")}
                    </div>
                    <div>{city} · {dateFlexibility}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 text-accent-gold" />
                  <div>
                    <div className="font-semibold text-foreground">{guestCount} Gaeste</div>
                    <div>Budget bis {budget.toLocaleString("de-DE")} €</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <HeartHandshake className="mt-0.5 h-4 w-4 text-accent-gold" />
                  <div>
                    <div className="font-semibold text-foreground">
                      {decisionCircle === "couple" ? "Paar entscheidet" : decisionCircle === "parents" ? "Eltern im Kreis" : "Familienrunde"}
                    </div>
                    <div>{trustPriority ? "Sicherheit zuerst" : "rein operativer Fokus"}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-line bg-surface-raised p-6">
              <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-text-subtle">
                Was als Naechstes passiert
              </div>
              <div className="space-y-3 text-[12.5px] leading-relaxed text-text-muted">
                <p>1. Wir uebersetzen eure Angaben in eine klare Suchlogik.</p>
                <p>2. Wir filtern alles raus, was operativ oder kulturell nicht passt.</p>
                <p>3. Danach bleibt nur die Auswahl, die sich wirklich lohnt.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
