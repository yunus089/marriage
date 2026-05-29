export interface Vendor {
  id: string;
  name: string;
  slug: string;
  category: 'venue' | 'catering' | 'dj' | 'photography' | 'decor' | 'henna_artist';
  city: string;
  region: string;
  priceLevel: 1 | 2 | 3 | 4; // 1 = low, 4 = premium
  minBudget: number; // in Euros
  maxBudget: number; // in Euros
  cultures: string[]; // e.g. ['turkish', 'arabic', 'albanian', 'bosnian', 'indian']
  languages: string[]; // e.g. ['de', 'tr', 'ar', 'en', 'sq', 'bs']
  rituals: string[]; // e.g. ['nikah', 'kina', 'zaffe', 'dabke', 'halay', 'mehndi']
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  isVerified: boolean;
  isFeatured: boolean;
  shortDescription: string;
  longDescription: string;
  websiteUrl?: string;
  phone?: string;
  
  // Venue specific properties
  venueDetails?: {
    seatedCapacity: number;
    standingCapacity: number;
    externalCateringAllowed: boolean;
    inhouseCateringRequired: boolean;
    halalPossible: boolean;
    separatedAreasPossible: boolean;
    prayerRoomPossible: boolean;
    stageAvailable: boolean;
    dancefloorAvailable: boolean;
    soundLimitDb?: number;
    curfewTime?: string;
  };
}

export const SEED_VENDORS: Vendor[] = [
  {
    id: "v-1",
    name: "Krone Hochzeits- & Eventpalast",
    slug: "krone-hochzeits-eventpalast",
    category: "venue",
    city: "Köln",
    region: "NRW",
    priceLevel: 3,
    minBudget: 15000,
    maxBudget: 60000,
    cultures: ["turkish", "arabic", "albanian", "kurdisch"],
    languages: ["de", "tr", "ar", "en"],
    rituals: ["kina", "nikah", "zaffe", "halay", "dabke"],
    rating: 4.9,
    reviewsCount: 142,
    imageUrl: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: true,
    shortDescription: "Luxuriöser, prachtvoller Festsaal ideal für anspruchsvolle Großhochzeiten und kulturelle Events bis 800 Personen.",
    longDescription: "Der Krone Eventpalast ist eine der exklusivsten Adressen in NRW für großformatige multikulturelle Hochzeiten. Unser Saal besticht durch opulent gestaltete Kristallkronleuchter, eine voll ausgestattete Großbühne für Live-Bands und eine hochmoderne Sound- und Lichtanlage. Wir verstehen die organisatorische Komplexität großer Familienfeiern und bieten flexible Raumlösungen sowie einen separaten Kına-Raum und einen ausgewiesenen Gebetsraum für religiöse Feierlichkeiten (Nikah).",
    venueDetails: {
      seatedCapacity: 750,
      standingCapacity: 1000,
      externalCateringAllowed: true,
      inhouseCateringRequired: false,
      halalPossible: true,
      separatedAreasPossible: true,
      prayerRoomPossible: true,
      stageAvailable: true,
      dancefloorAvailable: true,
      soundLimitDb: 105,
      curfewTime: "05:00"
    }
  },
  {
    id: "v-2",
    name: "Hesperia Schloss-Residenz",
    slug: "hesperia-schloss-residenz",
    category: "venue",
    city: "München",
    region: "Bayern",
    priceLevel: 4,
    minBudget: 25000,
    maxBudget: 95000,
    cultures: ["persian", "greek", "turkish", "mixed_international"],
    languages: ["de", "en", "fa", "el"],
    rituals: ["nikah", "civil_ceremony", "church_ceremony"],
    rating: 4.8,
    reviewsCount: 67,
    imageUrl: "https://images.unsplash.com/photo-1545232979-8bf34eb9757b?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: true,
    shortDescription: "Malerisches Barockschloss mit prächtigen Festsälen, perfektem Service und malerischer Kulisse für exklusive Events.",
    longDescription: "Die Hesperia Schloss-Residenz bietet die perfekte Bühne für romantische Traumhochzeiten mit königlichem Flair. Die prachtvollen barocken Säle eignen sich hervorragend für anspruchsvolle bilinguale Feiern und gemischte internationale Hochzeiten. Unsere hauseigene Premium-Gastronomie stellt sich flexibel auf internationale kulinarische Vorlieben ein (inklusive verifizierter Halal-Gourmet-Menüs). Ein herrschaftlicher Schlosspark steht exklusiv für Freie Trauungen und Sektempfänge zur Verfügung.",
    venueDetails: {
      seatedCapacity: 300,
      standingCapacity: 500,
      externalCateringAllowed: false,
      inhouseCateringRequired: true,
      halalPossible: true,
      separatedAreasPossible: false,
      prayerRoomPossible: true,
      stageAvailable: true,
      dancefloorAvailable: true,
      soundLimitDb: 95,
      curfewTime: "02:00"
    }
  },
  {
    id: "v-3",
    name: "Grand Ballroom Frankfurt",
    slug: "grand-ballroom-frankfurt",
    category: "venue",
    city: "Frankfurt",
    region: "Rhein-Main",
    priceLevel: 4,
    minBudget: 30000,
    maxBudget: 120000,
    cultures: ["indian", "pakistani", "arabic", "turkish"],
    languages: ["de", "en", "hi", "ur", "ar"],
    rituals: ["mehndi", "baraat", "nikah", "walima"],
    rating: 5.0,
    reviewsCount: 89,
    imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: false,
    shortDescription: "Ultra-moderner Ballsaal im Herzen Frankfurts mit High-Tech-Ausstattung für farbenfrohe traditionelle Großhochzeiten.",
    longDescription: "Der Grand Ballroom in Frankfurt ist vollends auf die logistischen und kulturellen Bedürfnisse aufwendiger südasiatischer und nahöstlicher Hochzeiten (wie mehrtägige Mehndi- und Baraat-Feierlichkeiten) ausgelegt. Wir erlauben das Einfahren traditioneller Fahrzeuge oder Pferde für das Eintreffen des Bräutigams (Baraat), besitzen eine spezielle Genehmigung für Cold Sparks (pyrotechnische Spezialeffekte) und gestatten den Einsatz externer, spezialisierter ethnischer Premium-Caterer.",
    venueDetails: {
      seatedCapacity: 600,
      standingCapacity: 900,
      externalCateringAllowed: true,
      inhouseCateringRequired: false,
      halalPossible: true,
      separatedAreasPossible: true,
      prayerRoomPossible: true,
      stageAvailable: true,
      dancefloorAvailable: true,
      soundLimitDb: 110,
      curfewTime: "04:00"
    }
  },
  {
    id: "v-4",
    name: "Al-Andalus Oriental Banquet Hall",
    slug: "al-andalus-oriental-banquet",
    category: "venue",
    city: "Düsseldorf",
    region: "NRW",
    priceLevel: 2,
    minBudget: 8000,
    maxBudget: 28000,
    cultures: ["arabic", "moroccan", "syrian", "turkish"],
    languages: ["de", "ar", "fr"],
    rituals: ["nikah", "zaffe", "dabke", "henna"],
    rating: 4.7,
    reviewsCount: 118,
    imageUrl: "https://images.unsplash.com/photo-1507504038482-7621abf8c325?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: false,
    shortDescription: "Stilvoller Festsaal im orientalisch-andalusischen Design, spezialisiert auf traditionelle geschlechtergetrennte Feiern.",
    longDescription: "Die Al-Andalus Festhalle bietet eine authentische, von maurischer Architektur inspirierte Atmosphäre. Wir sind Marktführer in NRW für vollkommen geschlechtergetrennte Feiern: Die Festhalle lässt sich mittels eleganter, akustisch isolierter Trennwände in zwei vollkommen separate Bereiche unterteilen, jeweils mit eigenem Eingang und Sanitäranlagen. Unsere Service-Teams sind komplett geschlechtsspezifisch besetzt, und wir garantieren eine 100% alkoholfreie Bewirtung auf Wunsch.",
    venueDetails: {
      seatedCapacity: 450,
      standingCapacity: 600,
      externalCateringAllowed: true,
      inhouseCateringRequired: false,
      halalPossible: true,
      separatedAreasPossible: true,
      prayerRoomPossible: true,
      stageAvailable: true,
      dancefloorAvailable: true,
      soundLimitDb: 100,
      curfewTime: "03:00"
    }
  },
  {
    id: "v-5",
    name: "Kardelen Catering & Event-Service",
    slug: "kardelen-catering-event",
    category: "catering",
    city: "Köln",
    region: "NRW",
    priceLevel: 2,
    minBudget: 35, // Pro Kopf
    maxBudget: 85,
    cultures: ["turkish", "arabic", "albanian", "bosnian"],
    languages: ["de", "tr", "bs"],
    rituals: ["nikah", "kina", "halay"],
    rating: 4.9,
    reviewsCount: 231,
    imageUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: true,
    shortDescription: "Traditionelle anatolische und nahöstliche Buffets und Service auf Premium-Niveau für bis zu 1000 Gäste.",
    longDescription: "Kardelen Catering liefert meisterhafte kulinarische Begleitung für multikulturelle Feste. Unser Fleisch ist zu 100% zertifiziert Halal. Wir haben uns auf die professionelle Logistik und das rasche Servieren warmen Essens bei riesigen Hochzeitsgesellschaften spezialisiert."
  },
  {
    id: "v-6",
    name: "Moti Mahal Luxury Indian Catering",
    slug: "moti-mahal-catering",
    category: "catering",
    city: "Frankfurt",
    region: "Rhein-Main",
    priceLevel: 3,
    minBudget: 50,
    maxBudget: 120,
    cultures: ["indian", "pakistani", "afghan"],
    languages: ["en", "hi", "ur"],
    rituals: ["mehndi", "walima"],
    rating: 4.9,
    reviewsCount: 94,
    imageUrl: "https://images.unsplash.com/photo-1585934580916-523bfa9049a1?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: false,
    shortDescription: "Erstklassiges indisches und pakistanisches Catering mit spektakulären Live-Cooking Stationen und Tandoori-Öfen.",
    longDescription: "Moti Mahal zaubert die aromatische kulinarische Pracht Indiens und Pakistans direkt auf Ihr Fest. Wir betreiben authentische Tandoori-Lehmöfen vor Ort und kreieren spektakuläre Live-Cooking-Buffets für Mehndi-, Sangeet- und Hochzeitsabende."
  },
  {
    id: "v-7",
    name: "Grup Efsane & Grup Kına Live Band",
    slug: "grup-efsane-live-band",
    category: "dj",
    city: "Düsseldorf",
    region: "NRW",
    priceLevel: 2,
    minBudget: 2500,
    maxBudget: 6500,
    cultures: ["turkish", "kurdisch", "albanian"],
    languages: ["de", "tr", "sq"],
    rituals: ["kina", "halay", "traditional_dance"],
    rating: 4.8,
    reviewsCount: 165,
    imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: false,
    shortDescription: "Renommierte Live-Band und Event-DJs mit umfassendem Repertoire für anatolischen Halay und Balkan-Beats.",
    longDescription: "Grup Efsane bringt die Tanzfläche zum Kochen! Wir begleiten Ihre Hochzeit musikalisch von der emotionalen Brautabholung (Gelin Alma) über traditionelle Eröffnungstänze bis hin zu stundenlangen Halay- und Balkanrunden."
  },
  {
    id: "v-8",
    name: "DJ Zafar & Dhol Beat Performers",
    slug: "dj-zafar-dhol-performers",
    category: "dj",
    city: "Frankfurt",
    region: "Rhein-Main",
    priceLevel: 3,
    minBudget: 1800,
    maxBudget: 4500,
    cultures: ["arabic", "persian", "indian", "pakistani"],
    languages: ["en", "ar", "fa", "hi"],
    rituals: ["zaffe", "dabke", "mehndi", "baraat"],
    rating: 4.9,
    reviewsCount: 78,
    imageUrl: "https://images.unsplash.com/photo-1516873240891-4bf014598ab4?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: true,
    shortDescription: "Der Top-Spezialist für temperamentvolle Zaffe-Tanzgruppen, Dabke-Rhythmen und legendäre Bollywood-Nächte.",
    longDescription: "DJ Zafar paart modernste Club-Sounds mit traditionellen Rhythmen. Unsere Live-Dhol-Trommler sorgen beim Einzug (Baraat) und bei Dabke-Runden für gänsehautgeladene Live-Energie, die man im ganzen Saal spürt."
  },
  {
    id: "v-9",
    name: "Royal Wedding Photo & Cinema",
    slug: "royal-wedding-photo-cinema",
    category: "photography",
    city: "München",
    region: "Bayern",
    priceLevel: 3,
    minBudget: 3000,
    maxBudget: 9000,
    cultures: ["turkish", "arabic", "persian", "greek", "mixed_international"],
    languages: ["de", "en", "fa", "tr"],
    rituals: ["nikah", "kina", "zaffe", "baraat"],
    rating: 5.0,
    reviewsCount: 112,
    imageUrl: "https://images.unsplash.com/photo-1537907690979-ee8e01276184?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: true,
    shortDescription: "Preisgekrönte, kinoreife Hochzeitsfilme und hochemotionale Reportagen, die Ihre Traditionen atemberaubend festhalten.",
    longDescription: "Royal Wedding hält die wertvollsten Momente Ihres Lebens in meisterhaften Kinofilmen und Fotos fest. Wir kennen die wichtigen Bräuche großer traditioneller Hochzeiten im Detail: Von der emotionalen Schleierübergabe über Tränen beim Kına-Abend bis hin zur lebhaften Zaffe-Parade."
  },
  {
    id: "v-10",
    name: "Kaya Deko-Design & Thronsaal-Bühnen",
    slug: "kaya-deko-design",
    category: "decor",
    city: "Köln",
    region: "NRW",
    priceLevel: 3,
    minBudget: 4000,
    maxBudget: 15000,
    cultures: ["turkish", "arabic", "albanian", "indian"],
    languages: ["de", "tr", "en"],
    rituals: ["kina", "mehndi"],
    rating: 4.7,
    reviewsCount: 89,
    imageUrl: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800&auto=format&fit=crop",
    isVerified: true,
    isFeatured: false,
    shortDescription: "Traumhafte florale Raumkonzepte, majestätische Brautpaar-Throne und opulente Kına-Henna Lounges.",
    longDescription: "Wir verwandeln nüchterne Hallen in zauberhafte Paläste. Kaya Deko ist führender Anbieter für traditionelle Brautpaar-Bühnen (Thron-Podeste), prachtvolle Tischgestaltungen mit opulenten Blumenkränzen und farbenfrohe Kına/Mehndi-Pavillons."
  }
];

// Helper to get local data if cloud Firestore is inactive
export const getLocalVendors = (): Vendor[] => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("mosaic_vendors");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local vendors, using seed.", e);
      }
    }
    // Initialize if empty
    localStorage.setItem("mosaic_vendors", JSON.stringify(SEED_VENDORS));
  }
  return SEED_VENDORS;
};
