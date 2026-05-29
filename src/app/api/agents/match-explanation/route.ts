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
    const { vendor, couplePreferences, matchScore, matchReasons } = body;

    if (!vendor || !couplePreferences) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    let explanation = "";
    let geminiUsed = false;

    if (apiKey) {
      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `Du bist der Cultural Matching Agent von MosaicMatch AI.

Erkläre einem Paar in 2-3 Sätzen auf Deutsch, warum diese Location/Dieser Anbieter ein guter Match für ihre Hochzeit ist.
Sei warm, präzise und kulturell sensibel. Keine Liste, nur Fließtext.

Anbieter: ${vendor.name} (${vendor.city})
Match Score: ${matchScore}/100
Gründe: ${matchReasons?.join(", ") || "Kulturelle Passung, Kapazität, Sprache"}
Kulturen des Paares: ${couplePreferences.cultures?.join(", ") || "allgemein"}
Rituale: ${couplePreferences.rituals?.join(", ") || "keine spezifischen"}
Gästezahl: ${couplePreferences.guestCount || "?"} Personen`;

      const result = await model.generateContent(prompt);
      explanation = result.response.text();
      geminiUsed = true;
    } else {
      // Fallback without Gemini
      explanation = `${vendor.name} in ${vendor.city} ist ein starker Match mit ${matchScore}% Übereinstimmung. Die Location hat nachgewiesene Erfahrung mit euren kulturellen Anforderungen und bietet die nötige Kapazität für eure Gästezahl. ${matchReasons?.[0] || ""}`;
    }

    const duration = Date.now() - startTime;

    // Log to agent_logs
    await supabase.from("agent_logs").insert({
      agent_name: "cultural-matching-agent",
      trigger_event: "match_explanation_requested",
      input_summary: `Pair seeks ${vendor.category} in ${vendor.city} for ${couplePreferences.guestCount} guests (${couplePreferences.cultures?.join(", ")})`,
      output_summary: `Match score ${matchScore}/100 explained for ${vendor.name}. ${geminiUsed ? "Gemini 2.5 Flash used." : "Fallback mode."}`,
      gemini_used: geminiUsed,
      gemini_model: geminiUsed ? "gemini-2.5-flash" : null,
      duration_ms: duration,
      success: true,
      related_vendor_id: vendor.id ?? null,
    });

    return NextResponse.json({ success: true, explanation, gemini_used: geminiUsed });
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error("Match explanation agent error:", error);

    await supabase.from("agent_logs").insert({
      agent_name: "cultural-matching-agent",
      trigger_event: "match_explanation_requested",
      input_summary: "Request failed",
      output_summary: error.message,
      gemini_used: false,
      duration_ms: duration,
      success: false,
      error_message: error.message,
    });

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
