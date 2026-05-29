"use client";

import { useState, useEffect } from "react";
import { Heart, Calendar, MapPin, Sparkles, Send, CheckCircle } from "lucide-react";

export default function WeddingHomepage() {
  const [guestName, setGuestName] = useState<string>("Familie Yılmaz");
  const [attending, setAttending] = useState<boolean>(true);
  const [diet, setDiet] = useState<'halal' | 'vegetarian' | 'standard'>("halal");
  const [guestMessage, setGuestMessage] = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Live Countdown State
  const [timeLeft, setTimeLeft] = useState({ days: 128, hours: 4, minutes: 35, seconds: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        clearInterval(timer);
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleGuestRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    // Simulate RSVP guest synchronization with localStorage guest list
    if (typeof window !== "undefined") {
      const existing = JSON.parse(localStorage.getItem("mosaic_guests") || "[]");
      const newGuest = {
        id: "g-rsvp-" + Date.now(),
        name: guestName + (guestMessage ? ` ("${guestMessage}")` : ""),
        side: "common" as const,
        rsvp: attending ? ("confirmed" as const) : ("declined" as const),
        diet
      };
      localStorage.setItem("mosaic_guests", JSON.stringify([newGuest, ...existing]));
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setGuestName("");
      setGuestMessage("");
    }, 2500);
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      
      {/* Decorative Orbs */}
      <div className="absolute top-[15%] left-[10%] w-[350px] h-[350px] rounded-full bg-accent-rose/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[15%] right-[10%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[120px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-4xl relative z-10">
        
        {/* Header Title */}
        <div className="border-b border-card-border pb-6 mb-10 text-left">
          <div className="text-xs font-semibold text-accent-gold uppercase tracking-widest font-mono mb-1">Eure digitale Einladung</div>
          <h1 className="text-3xl font-extrabold font-display text-foreground">Eure Hochzeitshomepage</h1>
          <p className="text-text-muted text-sm mt-0.5">
            Vorschau eurer öffentlichen, teilbaren Hochzeits-Website. Gäste können hier direkt zusagen und Wünsche äußern.
          </p>
        </div>

        {/* Public Website Preview Shell */}
        <div className="rounded-3xl border border-card-border overflow-hidden shadow-2xl bg-card-bg-solid relative">
          
          {/* Preview Title Banner */}
          <div className="bg-card-bg-solid-hover border-b border-card-border px-6 py-2.5 flex items-center justify-between text-left">
            <span className="text-[10px] font-bold text-text-muted tracking-widest uppercase">Live-Vorschau (Public Website)</span>
            <span className="px-2 py-0.5 rounded text-[8px] bg-accent-emerald/10 text-accent-emerald font-mono font-bold border border-accent-emerald/20 uppercase tracking-wider">Aktiv</span>
          </div>

          {/* Luxury Banner Image */}
          <div className="h-64 relative w-full bg-gray-900 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1519225495810-7517c319b516?q=80&w=1200&auto=format&fit=crop"
              alt="Wedding Cover"
              className="object-cover w-full h-full opacity-60 filter blur-[1px]"
            />
            {/* Overlay Cover Title (Always remains dark/luxury on image background) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8 sm:p-12 text-left">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-accent-rose fill-accent-rose animate-pulse" />
                <span className="text-xs font-semibold text-accent-gold uppercase tracking-widest">Wir heiraten!</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-white">Meryem & Ahmet</h2>
              <p className="text-sm sm:text-base text-gray-200 mt-2 font-mono">26. Mai 2026 • Krone Eventpalast, Köln</p>
            </div>
          </div>

          {/* Countdown Clock Display */}
          <div className="py-8 bg-card-bg-solid-hover border-y border-card-border">
            <div className="max-w-xl mx-auto grid grid-cols-4 gap-4 text-center font-mono">
              <div className="p-3 bg-card-bg-solid rounded-xl border border-card-border">
                <div className="text-2xl sm:text-3xl font-black text-foreground">{timeLeft.days}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">Tage</div>
              </div>
              <div className="p-3 bg-card-bg-solid rounded-xl border border-card-border">
                <div className="text-2xl sm:text-3xl font-black text-foreground">{timeLeft.hours}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">Stunden</div>
              </div>
              <div className="p-3 bg-card-bg-solid rounded-xl border border-card-border">
                <div className="text-2xl sm:text-3xl font-black text-foreground">{timeLeft.minutes}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">Minuten</div>
              </div>
              <div className="p-3 bg-card-bg-solid rounded-xl border border-card-border">
                <div className="text-2xl sm:text-3xl font-black text-foreground">{timeLeft.seconds}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase tracking-wider">Sekunden</div>
              </div>
            </div>
          </div>

          {/* Grid Layout: Location info & Guest RSVP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 sm:p-12 text-left">
            
            {/* Information Card */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold font-display text-foreground mb-4">Ablauf & Location</h3>
                
                <div className="space-y-4 text-sm text-foreground/80">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-accent-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-foreground">Datum & Uhrzeit</span>
                      Dienstag, 26. Mai 2026 um 17:00 Uhr
                      <span className="text-xs text-text-muted block mt-0.5">Einlass ab 16:30 Uhr</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-accent-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-foreground">Die Location</span>
                      Krone Hochzeits- & Eventpalast
                      <span className="text-xs text-text-muted block">Schanzenstraße 100, 51063 Köln</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-card-border">
                <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Wichtiger Hinweis</h4>
                <p className="text-xs text-text-muted leading-relaxed">
                  Wir freuen uns auf ein unvergessliches, multikulturelles Fest! Für das leibliche Wohl ist bestens gesorgt: Das angebotene Buffet ist zu **100% Halal**. Bitte gebt uns über das RSVP-Formular rechts Bescheid, ob ihr kommt.
                </p>
              </div>
            </div>

            {/* RSVP Form Client */}
            <div className="glass p-6 sm:p-8 rounded-2xl border border-card-border">
              <h3 className="text-lg font-bold font-display text-foreground mb-2 flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-accent-gold" />
                Zusage senden (RSVP)
              </h3>
              <p className="text-xs text-text-muted mb-6">Bitte füllt das Formular bis spätestens 30. März 2026 aus.</p>

              {submitted ? (
                <div className="py-12 text-center">
                  <CheckCircle className="w-12 h-12 text-accent-emerald mx-auto mb-3 animate-bounce" />
                  <h4 className="text-base font-bold text-foreground mb-1">Vielen Dank für deine Rückmeldung!</h4>
                  <p className="text-xs text-text-muted">Deine Zusage wurde erfolgreich übermittelt und mit der Gästeliste des Paares abgeglichen.</p>
                </div>
              ) : (
                <form onSubmit={handleGuestRsvp} className="space-y-4 text-xs">
                  
                  <div>
                    <label className="block font-semibold text-foreground/80 mb-1">Euer Name:</label>
                    <input 
                      type="text" 
                      required
                      placeholder="z.B. Familie Yılmaz, Ali & Fatma"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none"
                    />
                  </div>

                  {/* Attendance Switcher */}
                  <div>
                    <label className="block font-semibold text-foreground/80 mb-2">Könnt ihr kommen?</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setAttending(true)}
                        className={`py-2 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                          attending 
                            ? "bg-accent-emerald/10 border-accent-emerald/30 text-accent-emerald" 
                            : "bg-card-bg-solid border-card-border text-text-muted"
                        }`}
                      >
                        Ja, ich nehme teil!
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttending(false)}
                        className={`py-2 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                          !attending 
                            ? "bg-accent-rose/10 border-accent-rose/30 text-accent-rose" 
                            : "bg-card-bg-solid border-card-border text-text-muted"
                        }`}
                      >
                        Nein, leider nicht
                      </button>
                    </div>
                  </div>

                  {attending && (
                    <div>
                      <label className="block font-semibold text-foreground/80 mb-1.5">Verpflegungswunsch:</label>
                      <select
                        value={diet}
                        onChange={(e) => setDiet(e.target.value as any)}
                        className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                      >
                        <option value="halal">100% Halal-Verpflegung</option>
                        <option value="vegetarian">Vegetarisch</option>
                        <option value="standard">Standard (keine Einschränkung)</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-foreground/80 mb-1">Nachricht an das Brautpaar (optional):</label>
                    <textarea
                      rows={2}
                      placeholder="Wir freuen uns auf euch! Liebe Grüße..."
                      value={guestMessage}
                      onChange={(e) => setGuestMessage(e.target.value)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Zusage absenden
                  </button>

                </form>
              )}

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
