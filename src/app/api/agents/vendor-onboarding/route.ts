import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { vendorName, category, websiteText, formData } = body;

    const apiKey = process.env.GEMINI_API_KEY;
    let result: Record<string, unknown> = {};
    let geminiUsed = false;

    if (apiKey) {
      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `Du bist der Vendor Onboarding Agent von MosaicMatch AI.
Analysiere die folgenden Informationen über einen Hochzeitsanbieter und extrahiere strukturierte Daten für ein Anbieterverzeichnis.

Anbieter: ${vendorName}
Kategorie: ${category}
Website/Bio-Text: ${websiteText || "Keine Website angegeben"}
Formular-Angaben: ${JSON.stringify(formData || {})}

Antworte NUR mit einem validen JSON-Objekt (keine Erklärungen, kein Markdown) mit diesen Feldern:
{
  "description": "Professionelle Beschreibung des Anbieters (2-3 Sätze, Deutsch)",
  "cultures": ["Liste erkannter Kulturen aus: turkish,arabic,kurdish,albanian,bosnian,persian,indian,pakistani,african_general,greek,italian,mixed_international"],
  "languages": ["Liste erkannter Sprachen als ISO-Codes: de,en,tr,ar,ku,sq,bs,fa,ur,hi"],
  "rituals": ["Liste erkannter Rituale aus: nikah,kina,henna,zaffe,dabke,halay,mehndi,baraat,walima,engagement"],
  "badges": ["2-4 wichtigste Merkmale als kurze Labels"],
  "missing_info": ["Liste fehlender wichtiger Informationen"],
  "profile_quality_score": 0-100
}`;

      const genResult = await model.generateContent(prompt);
      const text = genResult.response.text().trim();
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      }
      geminiUsed = true;
    } else {
      result = {
        description: `${vendorName} ist ein erfahrener Hochzeitsanbieter in Deutschland.`,
        cultures: [],
        languages: ["de"],
        rituals: [],
        badges: [],
        missing_info: ["Beschreibung", "Kapazität", "Preise", "Bilder"],
        profile_quality_score: 20,
      };
    }

    const duration = Date.now() - startTime;

    await supabase.from("agent_logs").insert({
      agent_name: "vendor-onboarding-agent",
      trigger_event: "vendor_profile_requested",
      input_summary: `Onboarding: ${vendorName} (${category})`,
      output_summary: `Profile structured. Quality score: ${result.profile_quality_score ?? "?"}/100. Missing: ${(result.missing_info as string[])?.join(", ") || "none"}`,
      gemini_used: geminiUsed,
      gemini_model: geminiUsed ? "gemini-2.5-flash" : null,
      duration_ms: duration,
      success: true,
    });

    return NextResponse.json({ success: true, profile: result, gemini_used: geminiUsed });
  } catch (error: any) {
    console.error("Vendor onboarding agent error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
