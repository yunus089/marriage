"use client";

import { useState, useEffect } from "react";
import { Users, Plus, Trash2, CheckCircle, XCircle, HelpCircle, Sparkles, Heart } from "lucide-react";

interface Guest {
  id: string;
  name: string;
  side: 'partner_1' | 'partner_2' | 'common';
  rsvp: 'confirmed' | 'pending' | 'declined';
  diet: 'halal' | 'vegetarian' | 'standard';
}

const DEFAULT_GUESTS: Guest[] = [
  { id: "g-1", name: "Familie Özdemir (6 Personen)", side: "partner_1", rsvp: "confirmed", diet: "halal" },
  { id: "g-2", name: "Onkel Ibrahim & Tante Leyla", side: "partner_1", rsvp: "confirmed", diet: "halal" },
  { id: "g-3", name: "Familie Al-Mansour (4 Personen)", side: "partner_2", rsvp: "confirmed", diet: "halal" },
  { id: "g-4", name: "Cousin Rami & Partnerin", side: "partner_2", rsvp: "pending", diet: "halal" },
  { id: "g-5", name: "Sarah & Michael (Arbeitskollegen)", side: "common", rsvp: "confirmed", diet: "vegetarian" },
  { id: "g-6", name: "Christian Schmid (Studienfreund)", side: "common", rsvp: "declined", diet: "standard" },
  { id: "g-7", name: "Familie Mustermann (5 Personen)", side: "common", rsvp: "pending", diet: "standard" }
];

export default function GuestManager() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [newName, setNewName] = useState<string>("");
  const [newSide, setNewSide] = useState<'partner_1' | 'partner_2' | 'common'>("partner_1");
  const [newRsvp, setNewRsvp] = useState<'confirmed' | 'pending' | 'declined'>("pending");
  const [newDiet, setNewDiet] = useState<'halal' | 'vegetarian' | 'standard'>("halal");
  const [sideFilter, setSideFilter] = useState<'all' | 'partner_1' | 'partner_2' | 'common'>("all");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mosaic_guests");
      if (saved) {
        try {
          setGuests(JSON.parse(saved));
        } catch (e) {
          setGuests(DEFAULT_GUESTS);
        }
      } else {
        localStorage.setItem("mosaic_guests", JSON.stringify(DEFAULT_GUESTS));
        setGuests(DEFAULT_GUESTS);
      }
    }
  }, []);

  const saveGuests = (newG: Guest[]) => {
    setGuests(newG);
    localStorage.setItem("mosaic_guests", JSON.stringify(newG));
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newItem: Guest = {
      id: "g-" + Date.now(),
      name: newName,
      side: newSide,
      rsvp: newRsvp,
      diet: newDiet
    };

    const updated = [...guests, newItem];
    saveGuests(updated);
    
    // Reset Form
    setNewName("");
    setNewRsvp("pending");
    setNewDiet("halal");
  };

  const deleteGuest = (id: string) => {
    const updated = guests.filter(g => g.id !== id);
    saveGuests(updated);
  };

  const updateRsvp = (id: string, rsvp: 'confirmed' | 'pending' | 'declined') => {
    const updated = guests.map(g => {
      if (g.id === id) return { ...g, rsvp };
      return g;
    });
    saveGuests(updated);
  };

  // Calculations
  const totalGuests = guests.length;
  const confirmedCount = guests.filter(g => g.rsvp === 'confirmed').length;
  const pendingCount = guests.filter(g => g.rsvp === 'pending').length;
  const declinedCount = guests.filter(g => g.rsvp === 'declined').length;

  const halalCount = guests.filter(g => g.diet === 'halal').length;
  const veggieCount = guests.filter(g => g.diet === 'vegetarian').length;
  const standardCount = guests.filter(g => g.diet === 'standard').length;

  const sideDetails = {
    partner_1: "Familie Bräutigam",
    partner_2: "Familie Braut",
    common: "Gemeinsame Freunde"
  };

  const filteredGuests = sideFilter === 'all' ? guests : guests.filter(g => g.side === sideFilter);

  return (
    <div className="relative min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      
      {/* Visual background */}
      <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full bg-accent-gold/5 blur-[100px] pointer-events-none z-0"></div>

      <div className="mx-auto max-w-5xl relative z-10">
        
        {/* Title */}
        <div className="border-b border-card-border pb-6 mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6 text-left">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-accent-gold uppercase tracking-widest font-mono">Eure Liebsten versammelt</span>
            </div>
            <h1 className="text-3xl font-extrabold font-display mt-1 text-foreground">Eure Gästeliste</h1>
            <p className="text-text-muted text-sm mt-0.5">
              Organisiert eure Einladungen, ordnet Gäste nach Familienseiten und dokumentiert Verpflegungswünsche.
            </p>
          </div>

          {/* Quick Counter Card */}
          <div className="p-4 rounded-xl glass border border-card-border flex items-center gap-4 shrink-0 min-w-[200px]">
            <div className="p-3 rounded-xl bg-accent-gold/10 text-accent-gold">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">Eingetragen</div>
              <div className="text-lg font-extrabold text-foreground">{totalGuests} Gäste / Einheiten</div>
            </div>
          </div>
        </div>

        {/* Global RSVPs & Diets Recap Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 text-left">
          
          {/* RSVP Status Counters */}
          <div className="glass p-6 rounded-2xl border border-card-border bg-card-bg-solid">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Rückmeldungs-Status (RSVP)</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-xl bg-accent-emerald/5 border border-accent-emerald/10">
                <CheckCircle className="w-5 h-5 text-accent-emerald mx-auto mb-1" />
                <div className="text-xl font-bold font-mono text-foreground">{confirmedCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">Zugesagt</div>
              </div>
              <div className="p-3 rounded-xl bg-accent-gold/5 border border-accent-gold/10">
                <HelpCircle className="w-5 h-5 text-accent-gold mx-auto mb-1" />
                <div className="text-xl font-bold font-mono text-foreground">{pendingCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">Ausstehend</div>
              </div>
              <div className="p-3 rounded-xl bg-accent-rose/5 border border-accent-rose/10">
                <XCircle className="w-5 h-5 text-accent-rose mx-auto mb-1" />
                <div className="text-xl font-bold font-mono text-foreground">{declinedCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">Abgesagt</div>
              </div>
            </div>
          </div>

          {/* Diets list ( Halal focus ) */}
          <div className="glass p-6 rounded-2xl border border-card-border bg-card-bg-solid">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Verpflegung & Diäten</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-xl bg-accent-gold/5 border border-accent-gold/10">
                <Heart className="w-5 h-5 text-accent-gold mx-auto mb-1 fill-accent-gold/10" />
                <div className="text-xl font-bold font-mono text-foreground">{halalCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">100% Halal</div>
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                <Heart className="w-5 h-5 text-indigo-500 mx-auto mb-1" />
                <div className="text-xl font-bold font-mono text-foreground">{veggieCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">Vegetarisch</div>
              </div>
              <div className="p-3 rounded-xl bg-card-bg-solid border border-card-border">
                <Heart className="w-5 h-5 text-text-muted mx-auto mb-1" />
                <div className="text-xl font-bold font-mono text-foreground">{standardCount}</div>
                <div className="text-[9px] text-text-muted font-semibold uppercase">Standard</div>
              </div>
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          
          {/* Left panel: Filters & Add Guest Form */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Filter buttons */}
            <div className="glass p-5 rounded-2xl border border-card-border space-y-3">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Familienseite filtern</h3>
              <button
                onClick={() => setSideFilter('all')}
                className={`w-full py-2 px-3 text-left rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  sideFilter === 'all' ? "bg-accent-gold/10 border-accent-gold/30 text-accent-gold" : "bg-transparent border-transparent text-text-muted hover:text-foreground"
                }`}
              >
                Alle Gäste anzeigen
              </button>
              {Object.entries(sideDetails).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSideFilter(key as any)}
                  className={`w-full py-2 px-3 text-left rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    sideFilter === key ? "bg-accent-gold/10 border-accent-gold/30 text-accent-gold" : "bg-transparent border-transparent text-text-muted hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Add Guest Form */}
            <div className="glass p-5 rounded-2xl border border-card-border">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-accent-gold" />
                Gast hinzufügen
              </h3>
              
              <form onSubmit={handleAddGuest} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-text-muted mb-1">Name / Einheit:</label>
                  <input 
                    type="text" 
                    required
                    placeholder="z.B. Familie Yılmaz (4 Personen)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground focus:border-accent-gold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-text-muted mb-1">Familienseite:</label>
                  <select
                    value={newSide}
                    onChange={(e) => setNewSide(e.target.value as any)}
                    className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                  >
                    {Object.entries(sideDetails).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1">Status RSVP:</label>
                    <select
                      value={newRsvp}
                      onChange={(e) => setNewRsvp(e.target.value as any)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                    >
                      <option value="confirmed">Zugesagt</option>
                      <option value="pending">Ausstehend</option>
                      <option value="declined">Abgesagt</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-semibold text-text-muted mb-1">Diät/Küche:</label>
                    <select
                      value={newDiet}
                      onChange={(e) => setNewDiet(e.target.value as any)}
                      className="w-full py-2 px-3 bg-card-bg-solid border border-card-border rounded-lg text-xs text-foreground outline-none cursor-pointer"
                    >
                      <option value="halal">100% Halal</option>
                      <option value="vegetarian">Vegetarisch</option>
                      <option value="standard">Standard</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-xs font-bold text-black gold-gradient-bg transition-all cursor-pointer text-center"
                >
                  Gast eintragen
                </button>
              </form>
            </div>

          </div>

          {/* Right Panel: Guest list registry table */}
          <div className="lg:col-span-8 glass p-6 rounded-2xl border border-card-border text-left">
            <h3 className="text-sm font-bold text-foreground mb-6 font-display">Gästeliste ({filteredGuests.length})</h3>

            {filteredGuests.length === 0 ? (
              <div className="text-center py-20 text-text-muted text-xs">
                Keine Gäste eingetragen bzw. entsprechen dem Filter.
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {filteredGuests.map((g) => {
                  const sideText = sideDetails[g.side];
                  
                  let rsvpColor = "border-accent-gold/20 bg-accent-gold/5 text-accent-gold";
                  if (g.rsvp === 'confirmed') rsvpColor = "border-accent-emerald/20 bg-accent-emerald/5 text-accent-emerald";
                  if (g.rsvp === 'declined') rsvpColor = "border-accent-rose/20 bg-accent-rose/5 text-accent-rose";

                  return (
                    <div 
                      key={g.id}
                      className="p-4 rounded-xl border flex items-center justify-between gap-4 bg-card-bg-solid border-card-border hover:bg-card-bg-solid-hover/50"
                    >
                      <div className="flex-grow">
                        <div className="text-xs font-bold text-foreground mb-0.5">{g.name}</div>
                        <div className="flex flex-wrap items-center gap-2 text-[9px] font-semibold text-text-muted">
                          <span className="uppercase">{sideText}</span>
                          <span>•</span>
                          <span className="uppercase text-accent-gold font-bold">Diät: {g.diet.toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Controls RSVP status & Delete */}
                      <div className="flex items-center gap-3 shrink-0">
                        {/* Selector to dynamically update RSVP */}
                        <select
                          value={g.rsvp}
                          onChange={(e) => updateRsvp(g.id, e.target.value as any)}
                          className={`py-1 px-2.5 rounded-lg border text-[10px] font-bold outline-none cursor-pointer ${rsvpColor}`}
                        >
                          <option value="confirmed">Zugesagt</option>
                          <option value="pending">Ausstehend</option>
                          <option value="declined">Abgesagt</option>
                        </select>

                        <button
                          onClick={() => deleteGuest(g.id)}
                          className="p-1 rounded hover:bg-accent-rose/10 text-text-muted hover:text-accent-rose transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
