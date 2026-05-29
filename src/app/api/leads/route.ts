import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { Resend } from "resend";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const resend = new Resend(process.env.RESEND_API_KEY);

// ─── Zod Validation Schema ───────────────────────────────────────────────────
const leadSchema = z.object({
  vendor_id: z.string().uuid().optional(),
  couple_name: z.string().min(2, "Name zu kurz").max(100),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  phone: z.string().optional(),
  event_date: z.string().optional(),
  guest_count: z.number().int().min(1).max(5000).optional(),
  budget_eur: z.number().int().min(0).optional(),
  category: z.string().optional(),
  city: z.string().optional(),
  cultures: z.array(z.string()).default([]),
  rituals: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  message: z.string().max(2000).optional(),
  halal_required: z.boolean().default(false),
  external_catering_required: z.boolean().default(false),
  consent_lead_sharing: z.literal(true, {
    message: "Einwilligung zur Datenweitergabe ist erforderlich",
  }),
  consent_marketing: z.boolean().default(false),
});

// ─── Quality Score Calculation ───────────────────────────────────────────────
function calculateQualityScore(data: z.infer<typeof leadSchema>): number {
  let score = 0;
  if (data.couple_name) score += 10;
  if (data.email) score += 10;
  if (data.phone) score += 15;
  if (data.event_date) score += 15;
  if (data.guest_count && data.guest_count > 0) score += 15;
  if (data.budget_eur && data.budget_eur > 0) score += 15;
  if (data.message && data.message.length > 30) score += 10;
  if (data.cultures.length > 0) score += 5;
  if (data.rituals.length > 0) score += 5;
  return Math.min(score, 100);
}

// ─── Spam Score Calculation ──────────────────────────────────────────────────
function calculateSpamScore(data: z.infer<typeof leadSchema>): number {
  let score = 0;
  if (!data.phone) score += 10;
  if (!data.message || data.message.length < 10) score += 15;
  if (data.budget_eur === 0 || !data.budget_eur) score += 10;
  if (!data.event_date) score += 10;
  if (!data.guest_count) score += 10;
  // Disposable email domains
  const disposableDomains = ["guerrillamail", "mailinator", "tempmail", "throwaway"];
  if (disposableDomains.some((d) => data.email.includes(d))) score += 30;
  return Math.min(score, 100);
}

// ─── POST Handler ─────────────────────────────────────────────────────────────
export async function GET() {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ leads: data ?? [] });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const quality_score = calculateQualityScore(data);
    const spam_score = calculateSpamScore(data);

    // Determine status based on spam score
    const status = spam_score >= 75 ? "spam" : "new";

    // Save lead to DB
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .insert({
        ...data,
        quality_score,
        spam_score,
        status,
      })
      .select()
      .single();

    if (leadError) throw leadError;

    // Log agent activity
    await supabase.from("agent_logs").insert({
      agent_name: "lead-qualification-agent",
      trigger_event: "lead_submitted",
      input_summary: `Lead from ${data.couple_name} (${data.email}), ${data.guest_count ?? "?"} guests, category: ${data.category ?? "?"}`,
      output_summary: `Quality: ${quality_score}/100, Spam: ${spam_score}/100, Status: ${status}`,
      gemini_used: false,
      duration_ms: 0,
      success: true,
      related_lead_id: lead.id,
    });

    // If not spam and has vendor, fetch vendor info and send notification email
    if (status !== "spam" && data.vendor_id) {
      const { data: vendor } = await supabase
        .from("vendors")
        .select("name, email, city")
        .eq("id", data.vendor_id)
        .single();

      if (vendor?.email) {
        try {
          await resend.emails.send({
            from: "MosaicMatch AI <noreply@mosaicmatch.ai>",
            to: vendor.email,
            subject: `Neue Anfrage von ${data.couple_name} — MosaicMatch AI`,
            html: buildLeadEmailHtml(data, lead.id, quality_score, vendor.name),
          });
        } catch (emailErr) {
          console.warn("Email send failed (non-critical):", emailErr);
        }
      }

      // Also notify admin
      try {
        await resend.emails.send({
          from: "MosaicMatch AI <noreply@mosaicmatch.ai>",
          to: process.env.ADMIN_EMAIL ?? "admin@mosaicmatch.ai",
          subject: `[Admin] Neuer Lead #${lead.id.slice(0, 8)} — Qualität: ${quality_score}%`,
          html: buildAdminEmailHtml(data, lead.id, quality_score, spam_score),
        });
      } catch (emailErr) {
        console.warn("Admin email failed (non-critical):", emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      lead_id: lead.id,
      quality_score,
      spam_score,
      status,
    });
  } catch (error: any) {
    console.error("Lead API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Unbekannter Fehler" },
      { status: 500 }
    );
  }
}

// ─── PATCH Handler — Vendor Accept / Reject ───────────────────────────────────
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { lead_id, action, rejection_reason } = body;

    if (!lead_id || !action) {
      return NextResponse.json(
        { success: false, error: "lead_id und action sind erforderlich" },
        { status: 400 }
      );
    }

    if (!["accept", "reject"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "action muss 'accept' oder 'reject' sein" },
        { status: 400 }
      );
    }

    if (action === "reject" && !rejection_reason) {
      return NextResponse.json(
        { success: false, error: "rejection_reason ist bei Ablehnung Pflicht" },
        { status: 400 }
      );
    }

    const newStatus = action === "accept" ? "vendor_interested" : "vendor_rejected";

    const updatePayload: Record<string, unknown> = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };

    if (action === "reject") {
      updatePayload.rejection_reason = rejection_reason;
    }

    const { error: updateError } = await supabase
      .from("leads")
      .update(updatePayload)
      .eq("id", lead_id);

    if (updateError) throw updateError;

    // Log agent activity
    await supabase.from("agent_logs").insert({
      agent_name: "vendor-response-agent",
      trigger_event: action === "accept" ? "lead_accepted" : "lead_rejected",
      input_summary: `Lead ${lead_id} — Action: ${action}${rejection_reason ? `, Grund: ${rejection_reason}` : ""}`,
      output_summary: `Status aktualisiert zu: ${newStatus}`,
      gemini_used: false,
      duration_ms: 0,
      success: true,
      related_lead_id: lead_id,
    });

    return NextResponse.json({
      success: true,
      lead_id,
      new_status: newStatus,
    });
  } catch (error: any) {
    console.error("Lead PATCH error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Unbekannter Fehler" },
      { status: 500 }
    );
  }
}

// ─── Email Templates ─────────────────────────────────────────────────────────
function buildLeadEmailHtml(
  data: z.infer<typeof leadSchema>,
  leadId: string,
  quality: number,
  vendorName: string
) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  body { font-family: -apple-system, sans-serif; background: #fafafa; margin: 0; padding: 20px; }
  .card { background: white; border-radius: 16px; padding: 32px; max-width: 560px; margin: 0 auto; border: 1px solid #eee; }
  .badge { display: inline-block; background: #f4f0e8; color: #b8860b; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .quality { font-size: 36px; font-weight: 700; color: #1a1a1a; }
  .row { display: flex; gap: 12px; margin: 8px 0; }
  .label { color: #666; font-size: 13px; min-width: 130px; }
  .value { color: #1a1a1a; font-size: 13px; font-weight: 500; }
  .cta { background: #1a1a1a; color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; display: inline-block; margin-top: 20px; font-weight: 600; }
  h2 { margin: 0 0 4px; }
  p { color: #555; font-size: 14px; }
</style></head>
<body>
<div class="card">
  <div class="badge">MosaicMatch AI</div>
  <h2 style="margin-top:16px">Neue Hochzeitsanfrage für ${vendorName}</h2>
  <p>Ein Paar hat über MosaicMatch AI eine Anfrage gesendet.</p>
  <div style="background:#f9f9f9;border-radius:12px;padding:20px;margin:20px 0">
    <div class="quality">${quality}%</div>
    <div style="color:#666;font-size:12px">Lead-Qualität</div>
  </div>
  <div class="row"><span class="label">Paar</span><span class="value">${data.couple_name}</span></div>
  <div class="row"><span class="label">E-Mail</span><span class="value">${data.email}</span></div>
  <div class="row"><span class="label">Telefon</span><span class="value">${data.phone ?? "–"}</span></div>
  <div class="row"><span class="label">Gästezahl</span><span class="value">${data.guest_count ?? "–"} Personen</span></div>
  <div class="row"><span class="label">Eventdatum</span><span class="value">${data.event_date ?? "–"}</span></div>
  <div class="row"><span class="label">Budget</span><span class="value">${data.budget_eur ? data.budget_eur.toLocaleString("de") + " €" : "–"}</span></div>
  <div class="row"><span class="label">Kulturen</span><span class="value">${data.cultures.join(", ") || "–"}</span></div>
  <div class="row"><span class="label">Rituale</span><span class="value">${data.rituals.join(", ") || "–"}</span></div>
  ${data.message ? `<div style="margin-top:16px;padding:16px;background:#f0f0f0;border-radius:8px;font-size:13px;color:#333">"${data.message}"</div>` : ""}
  <a class="cta" href="https://mosaicmatch.ai/vendor-dashboard">Im Dashboard antworten →</a>
  <p style="margin-top:20px;font-size:11px;color:#999">Lead-ID: ${leadId.slice(0, 8)} · Powered by MosaicMatch AI</p>
</div>
</body>
</html>`;
}

function buildAdminEmailHtml(
  data: z.infer<typeof leadSchema>,
  leadId: string,
  quality: number,
  spam: number
) {
  return `
<h2>[Admin] Neuer Lead</h2>
<p><b>ID:</b> ${leadId}</p>
<p><b>Paar:</b> ${data.couple_name} (${data.email})</p>
<p><b>Qualität:</b> ${quality}/100 | <b>Spam:</b> ${spam}/100</p>
<p><b>Gäste:</b> ${data.guest_count ?? "–"} | <b>Budget:</b> ${data.budget_eur ?? "–"} €</p>
<p><b>Kulturen:</b> ${data.cultures.join(", ")} | <b>Rituale:</b> ${data.rituals.join(", ")}</p>
<p><b>Nachricht:</b> ${data.message ?? "–"}</p>`;
}
