import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      vendorName, 
      category, 
      coupleName, 
      guestCount, 
      rituals, 
      languages, 
      coupleMessage,
      tone 
    } = body;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // High-Fidelity Local Simulation fallback when API key is not yet configured in local environment
      const simulatedDraft = generateMockResponse(vendorName, category, coupleName, guestCount, rituals, languages, coupleMessage, tone);
      return NextResponse.json({ 
        success: true, 
        draft: simulatedDraft, 
        isSimulated: true,
        message: "Running in emulation mode. Add GEMINI_API_KEY to enable live Gemini generation." 
      });
    }

    // Call live Gemini model!
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Du bist der AI Vendor Response Agent von MosaicMatch AI.
      Deine Aufgabe ist es, für den Hochzeitsanbieter "${vendorName}" (Kategorie: ${category}) eine hochprofessionelle, warmherzige und kulturell sensible Antwort auf eine Kundenanfrage zu entwerfen.

      Kunden-Details:
      - Name des Paares: ${coupleName}
      - Gästezahl: ${guestCount}
      - Relevante Rituale: ${rituals?.join(", ") || "Keine spezifischen"}
      - Bevorzugte Sprachen: ${languages?.join(", ") || "de"}
      - Nachricht des Paares: "${coupleMessage || "Keine Nachricht hinterlassen"}"
      - Gewünschter Tonfall: ${tone || "herzlich & professionell"}

      Richtlinien für den Entwurf:
      1. Antworte in der Hauptsprache des Paares (Deutsch), baue aber charmant Begrüßungs- und Glückwunschformeln in den traditionellen Sprachen ein (z.B. bei türkischsprachigen Anfragen: "Selam", "Tebrikler" oder "Hayırlı olsun", bei arabischen Anfragen: "Salam Alaikum", "Mabrouk" etc.).
      2. Gehe explizit auf die Gästezahl (${guestCount}) ein und bestätige, dass dies hervorragend passt.
      3. Beziehe dich direkt auf die erwähnten Rituale (${rituals?.join(", ")}) und zeige fachliche Kompetenz in der Durchführung.
      4. Halte den Ton ${tone}.
      5. Biete einen konkreten nächsten Schritt an (z.B. einen persönlichen Besichtigungstermin oder ein Telefonat) und hinterlasse Platzhalter für Preise und freie Termine.

      Schreibe nur den finalen E-Mail-Text, ohne Metadaten oder Erklärungen.
    `;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    const draftText = result.response.text();

    // Log to agent_logs for XPRIZE evidence
    await supabase.from("agent_logs").insert({
      agent_name: "vendor-response-agent",
      trigger_event: "response_draft_requested",
      input_summary: `Draft for ${vendorName} (${category}) replying to ${coupleName}, ${guestCount} guests`,
      output_summary: `Response draft generated (${draftText.length} chars). Tone: ${tone || "herzlich & professionell"}`,
      gemini_used: true,
      gemini_model: "gemini-2.5-flash",
      duration_ms: 0,
      success: true,
    });

    return NextResponse.json({
      success: true,
      draft: draftText,
      isSimulated: false
    });

  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to generate AI response draft." 
    }, { status: 500 });
  }
}

// Emulates a high-quality Google Gemini response matching the exact prompt details
function generateMockResponse(
  vendorName: string, 
  category: string, 
  coupleName: string, 
  guestCount: number, 
  rituals: string[], 
  languages: string[],
  coupleMessage: string,
  tone: string
): string {
  const isTurkish = languages.includes("tr");
  const isArabic = languages.includes("ar");

  let greeting = "Hallo";
  let congratulations = "herzlichen Glückwunsch zu eurer Verlobung!";
  let signature = `Herzliche Grüße,\nIhr Team von ${vendorName}`;

  if (isTurkish) {
    greeting = "Selam & Hallo";
    congratulations = "herzlichen Glückwunsch zu eurer Verlobung (Tebrikler & Hayırlı olsun)!";
  } else if (isArabic) {
    greeting = "Salam Alaikum & Hallo";
    congratulations = "herzlichen Glückwunsch zu eurer Verlobung (Mabrouk)!";
  }

  let text = `${greeting} ${coupleName},\n\nerst einmal ${congratulations} Wir freuen uns riesig über eure Anfrage bei ${vendorName}!\n\n`;
  
  text += `Eure geplante Hochzeit mit ${guestCount} Gästen ist bei uns in hervorragenden Händen. `;
  if (category === 'venue') {
    text += `Unser Festsaal ist genau für Gesellschaften dieser Größenordnung ausgelegt und bietet eurer Familie maximalen Komfort sowie eine unvergessliche Atmosphäre.\n\n`;
  } else {
    text += `Unser Service-Team besitzt jahrelange Erfahrung in der logistischen Abwicklung von Großevents dieser Größenordnung, damit an eurem Tag alles reibungslos abläuft.\n\n`;
  }

  // Address rituals
  if (rituals.length > 0) {
    text += `Wir haben gesehen, dass euch die Bräuche/Rituale (${rituals.map(r => r.toUpperCase()).join(", ")}) besonders am Herzen liegen. `;
    if (rituals.includes("kina")) {
      text += `Für den Kına-Abend (Henna) haben wir spezielle Deko-Pakete und können bei Bedarf eine separate Lounge einrichten. `;
    }
    if (rituals.includes("nikah")) {
      text += `Für die religiöse Trauung (Nikah) stellen wir gerne ein ruhiges Podest und die nötige Ausrüstung zur Verfügung. `;
    }
    if (rituals.includes("halay") || rituals.includes("dabke")) {
      text += `Unsere Soundanlage und Tanzfläche sind bestens für laute traditionelle Tänze gerüstet. `;
    }
    text += `\n\n`;
  }

  if (coupleMessage) {
    text += `Zu eurer Nachricht ("${coupleMessage}"): Das lässt sich absolut einrichten! Wir gehen flexibel auf eure Sonderwünsche ein.\n\n`;
  }

  text += `Gerne möchten wir euch zu einem unverbindlichen Kennenlernen einladen, um alle Details (und ein konkretes Preisangebot) persönlich zu besprechen.\n\n`;
  text += `Wann würde es euch für ein kurzes Telefonat oder eine Besichtigung am besten passen?\n\n`;
  text += `${signature}`;

  return text;
}
