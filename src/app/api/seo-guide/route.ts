import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { culture, category, city } = body;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // High-Fidelity Local Simulation fallback
      const simulatedGuide = generateMockGuide(culture, category, city);
      return NextResponse.json({ 
        success: true, 
        guide: simulatedGuide, 
        isSimulated: true,
        message: "Running in emulation mode. Add GEMINI_API_KEY to enable live Gemini generation." 
      });
    }

    // Call live Gemini model
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Du bist ein renommierter, kulturbewusster Hochzeitsplaner aus Deutschland.
      Erstelle einen kurzen, luxuriösen und hochkompetenten Ratgeber-Abschnitt auf Deutsch für ein Paar, das eine "${culture}" Hochzeit im Bereich "${category}" in "${city}" plant.

      Richtlinien für den Text:
      1. Halte den Text exakt in 3 logisch strukturierte Bullet-Points unterteilt.
      2. Nenne spezifische lokale Gegebenheiten von "${city}" (z. B. Beliebtheit von Festsälen in NRW, Parkplatzsituation, Lärmvorschriften bei Zaffe/Dabke/Halay in Wohngebieten oder behördliche Vorschriften) sowie kulturelle Anforderungen von "${culture}" Hochzeiten (z. B. große Gästezahlen bis 500+, Wichtigkeit von Halal-Verpflegung, Alkoholausschank-Regelungen, Kına-Abend Eignung oder Einlass-Zeremonien wie Baraat/Zaffe).
      3. Vermeide leere Floskeln. Schreibe präzise, professionell und motivierend.
      4. Die Ausgabe soll nur den E-Mail/Markdown-Text der 3 Bullet-Points enthalten, ohne Einleitung, Titel oder formale Begrüßungen. Jedes Bullet soll mit einem Emoji beginnen.
    `;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    const guideText = result.response.text();

    return NextResponse.json({
      success: true,
      guide: guideText,
      isSimulated: false
    });

  } catch (error: any) {
    console.error("Gemini API call failed for SEO guide:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to generate AI expert guide." 
    }, { status: 500 });
  }
}

function generateMockGuide(culture: string, category: string, city: string): string {
  const cName = culture === 'turkish' ? 'türkische' : culture === 'arabic' ? 'arabische' : culture === 'indian' ? 'indische' : culture === 'persian' ? 'persische' : culture === 'albanian' ? 'albanische' : culture === 'kurdisch' ? 'kurdische' : 'multikulturelle';
  const catName = category === 'venue' ? 'Locations / Festsäle' : category === 'catering' ? 'Catering' : category === 'dj' ? 'DJs & Live-Bands' : category === 'photography' ? 'Fotografen' : 'Dienstleistungen';

  return `📍 **Lokale Logistik in ${city}**: Große Hochzeiten dieser Art benötigen eine vorausschauende Parkplatz- und Lärmregelung. Beliebte Venues in der Region ${city} haben oft Lärmschutzgrenzen ab 22:00 Uhr, weshalb eine Abstimmung für laute Trommelrituale (wie Zaffe oder Live-Halay) zwingend erforderlich ist.

🕌 **Kulturelle Kompatibilität**: Für ${cName} Hochzeiten ist die Verpflegung (100% Halal-Garantie) und die Raumaufteilung oft essenziell. Achte bei der Buchung von ${catName} in ${city} darauf, ob ein separater Bereich für den traditionellen Kına-Abend (Henna) oder ein Gebetsraum flexibel eingerichtet werden kann.

💍 **Baraat / Einzugs-Genehmigung**: Falls ihr einen feierlichen Einzug des Bräutigams mit Live-Musik oder Pferd wünscht, solltet ihr dies direkt mit dem Ordnungsamt in ${city} sowie der Location abstimmen. Viele Anbieter in unserem Netzwerk sind bereits bestens mit diesen Bräuchen vertraut und unterstützen euch bei der schnellen Abwicklung.`;
}
