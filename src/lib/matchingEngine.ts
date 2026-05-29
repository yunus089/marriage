import { Vendor } from "../data/vendors";

export interface CouplePreferences {
  category: 'venue' | 'catering' | 'dj' | 'photography' | 'decor' | 'henna_artist';
  city: string;
  guestCount: number;
  budget: number; // Max budget in EUR
  cultures: string[]; // e.g. ['turkish', 'arabic']
  languages: string[]; // e.g. ['de', 'tr']
  rituals: string[]; // e.g. ['kina', 'nikah']
  externalCateringRequired?: boolean;
  halalRequired?: boolean;
}

export interface MatchResult {
  vendor: Vendor;
  eligible: boolean;
  score: number; // 0 - 100
  reasons: string[];
  warnings: string[];
  blockers: string[];
}

export const runMatching = (couple: CouplePreferences, vendor: Vendor): MatchResult => {
  const blockers: string[] = [];
  const reasons: string[] = [];
  const warnings: string[] = [];

  // ==========================================
  // STUFE 1: HARD FILTERS (Deals & Blockers)
  // ==========================================
  
  // 1. Category Fit
  if (vendor.category !== couple.category) {
    blockers.push("Falsche Dienstleister-Kategorie");
  }

  // 2. Location Capacity (If Venue)
  if (vendor.category === 'venue' && vendor.venueDetails) {
    const details = vendor.venueDetails;
    if (details.seatedCapacity < couple.guestCount) {
      blockers.push(`Kapazität unzureichend (Maximal ${details.seatedCapacity} Sitzplätze, benötigt werden ${couple.guestCount})`);
    }
    // External catering policy check
    if (couple.externalCateringRequired && !details.externalCateringAllowed) {
      blockers.push("Externes Catering ist in dieser Location nicht gestattet (Hauseigene Gastronomie-Pflicht)");
    }
    // Halal requirement check
    if (couple.halalRequired && !details.halalPossible && details.inhouseCateringRequired) {
      blockers.push("Halal-Menüoptionen werden vom hauseigenen Caterer nicht unterstützt");
    }
  }

  // 3. Absolute Budget Limit (If vendor's minimum budget exceeds couple's total budget)
  if (vendor.minBudget > couple.budget) {
    blockers.push(`Mindestbudget (${vendor.minBudget} €) übersteigt Ihr Planungsbudget (${couple.budget} €)`);
  }

  // If any hard filter is triggered, return immediately as ineligible
  if (blockers.length > 0) {
    return {
      vendor,
      eligible: false,
      score: 0,
      reasons: [],
      warnings,
      blockers
    };
  }

  // ==========================================
  // STUFE 2: WEIGHTED CORE SCORE (Max 100 Points)
  // ==========================================
  let score = 0;

  // 1. Region / Geography Fit (Max 20 Points)
  // Matching city gets full points, same region gets 12 points, else 5
  let geoScore = 0;
  if (vendor.city.toLowerCase() === couple.city.toLowerCase()) {
    geoScore = 20;
    reasons.push(`In Ihrer Wunschstadt ${vendor.city} gelegen (+20%)`);
  } else if (vendor.region.toLowerCase() === 'nrw' && couple.city.toLowerCase() === 'köln') {
    // Same region NRW helper
    geoScore = 15;
    reasons.push(`In der Region ${vendor.region} gelegen (${vendor.city}) (+15%)`);
  } else {
    geoScore = 8;
    reasons.push(`Überregionaler Anbieter aus ${vendor.city} (${vendor.region}) (+8%)`);
  }
  score += geoScore;

  // 2. Capacity Fit (Max 20 Points - Only Venues)
  // How optimized is the room? If the capacity is very close to the guest count, it's perfect. If room is too huge (e.g., 200 guests in an 800 room), deduct slightly.
  if (vendor.category === 'venue' && vendor.venueDetails) {
    const details = vendor.venueDetails;
    const capacityRatio = couple.guestCount / details.seatedCapacity; // closer to 1 is better
    
    let capacityScore = 0;
    if (capacityRatio >= 0.7 && capacityRatio <= 0.95) {
      capacityScore = 20;
      reasons.push(`Raumgröße optimal ausgelastet für ${couple.guestCount} Personen (+20%)`);
    } else if (capacityRatio > 0.4 && capacityRatio < 0.7) {
      capacityScore = 15;
      reasons.push(`Saal bietet komfortabel Platz mit edler Raumreserve (+15%)`);
    } else {
      capacityScore = 10;
      reasons.push(`Raumgröße sehr großzügig bemessen für Ihre Gästezahl (+10%)`);
    }
    score += capacityScore;
  } else {
    // Non-venues get flat 20 points for capacity as it's not a spatial constraint
    score += 20;
  }

  // 3. Culture Experience Overlap (Max 20 Points)
  // Count how many of the couple's cultures the vendor is experienced with
  const matchingCultures = couple.cultures.filter(c => vendor.cultures.includes(c));
  const cultureOverlapRatio = couple.cultures.length > 0 ? matchingCultures.length / couple.cultures.length : 1;
  const cultureScore = Math.round(cultureOverlapRatio * 20);
  
  if (cultureScore > 0) {
    reasons.push(`Erfahren mit Ihrer Hochzeitskultur: ${matchingCultures.join(", ")} (+${cultureScore}%)`);
  } else {
    warnings.push("Anbieter hat keine explizit eingetragenen Referenzen für Ihre Wunschkultur.");
  }
  score += cultureScore;

  // 4. Language Overlap (Max 15 Points)
  // Check shared languages spoken by the vendor team
  const matchingLanguages = couple.languages.filter(l => vendor.languages.includes(l));
  const languageOverlapRatio = couple.languages.length > 0 ? matchingLanguages.length / couple.languages.length : 1;
  const languageScore = Math.round(languageOverlapRatio * 15);
  
  if (languageScore > 0) {
    reasons.push(`Gemeinsame Sprachen zur Verständigung: ${matchingLanguages.map(l => l.toUpperCase()).join(", ")} (+${languageScore}%)`);
  } else {
    warnings.push("Keine direkt übereinstimmende Muttersprache auf Anbieter-Seite.");
  }
  score += languageScore;

  // 5. Ritual Experience (Max 15 Points)
  // Traditional rituals (like Kına, Zaffe, Baraat, Halay) require active experience
  const matchingRituals = couple.rituals.filter(r => vendor.rituals.includes(r));
  const ritualOverlapRatio = couple.rituals.length > 0 ? matchingRituals.length / couple.rituals.length : 1;
  const ritualScore = Math.round(ritualOverlapRatio * 15);
  
  if (ritualScore > 0) {
    reasons.push(`Beherrscht traditionelle Rituale: ${matchingRituals.join(", ")} (+${ritualScore}%)`);
  } else if (couple.rituals.length > 0) {
    warnings.push("Anbieter besitzt keine spezifisch ausgewiesene Erfahrung mit Ihren gewünschten Bräuchen.");
  }
  score += ritualScore;

  // 6. Budget-Fit & Value (Max 10 Points)
  // Is the vendor within the desired price category?
  let budgetScore = 10;
  if (vendor.maxBudget <= couple.budget) {
    budgetScore = 10;
    reasons.push(`Budget-Fit: Liegt ideal in Ihrer Preisspanne (+10%)`);
  } else {
    // Overlapping but not fully within
    budgetScore = 5;
    reasons.push(`Budget-Fit: Gehobene Preisklasse, aber im Rahmen (+5%)`);
    warnings.push(`Kosten liegen im oberen Segment Ihres Budgets (Planungsbudget: ${couple.budget} €, Max-Umsatz Anbieter: ${vendor.maxBudget} €).`);
  }
  score += budgetScore;

  // ==========================================
  // STUFE 3: BOOSTS & WARNINGS GENERATION
  // ==========================================
  
  // Verification boost (adds points to round up, capped at 100)
  if (vendor.isVerified) {
    score = Math.min(100, score + 3);
    reasons.push("Verifizierter Premium-Partner (+3% Boost)");
  }

  if (vendor.rating >= 4.8) {
    reasons.push(`Herausragende Bewertungen (${vendor.rating} Sterne)`);
  }

  // Generate venue warnings
  if (vendor.category === 'venue' && vendor.venueDetails) {
    const details = vendor.venueDetails;
    if (details.soundLimitDb && details.soundLimitDb <= 95) {
      warnings.push(`Schallgrenze liegt bei ${details.soundLimitDb}dB (wichtig für laute Live-Bands und Trommeln/Zaffe)`);
    }
    if (details.curfewTime) {
      warnings.push(`Sperrstunde ab ${details.curfewTime} Uhr zu beachten`);
    }
    if (details.separatedAreasPossible) {
      reasons.push("Geschlechtergetrennte Feiern logistisch machbar");
    }
    if (details.prayerRoomPossible) {
      reasons.push("Ausgewiesener Gebetsraum vorhanden");
    }
  }

  return {
    vendor,
    eligible: true,
    score: Math.round(score),
    reasons,
    warnings,
    blockers: []
  };
};
