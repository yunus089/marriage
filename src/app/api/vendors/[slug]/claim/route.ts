import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const claimSchema = z.object({
  vendor_id: z.string().uuid(),
  claimant_name: z.string().min(2),
  claimant_email: z.string().email(),
  claimant_phone: z.string().optional(),
  claimant_role: z.string().default("owner"),
  message: z.string().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    // Get vendor by slug
    const { data: vendor, error: vendorError } = await supabase
      .from("vendors")
      .select("id, name, status")
      .eq("slug", slug)
      .single();

    if (vendorError || !vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const parsed = claimSchema.safeParse({ ...body, vendor_id: vendor.id });
    if (!parsed.success) {
      return NextResponse.json({ errors: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    // Check if already claimed
    if (vendor.status === "verified" || vendor.status === "claimed") {
      return NextResponse.json(
        { error: "Dieses Profil wurde bereits beansprucht." },
        { status: 409 }
      );
    }

    // Check for existing pending claim
    const { data: existing } = await supabase
      .from("vendor_claims")
      .select("id")
      .eq("vendor_id", vendor.id)
      .eq("status", "pending")
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Für diesen Anbieter liegt bereits ein offener Claim vor." },
        { status: 409 }
      );
    }

    // Insert claim
    const { data: claim, error: claimError } = await supabase
      .from("vendor_claims")
      .insert(parsed.data)
      .select()
      .single();

    if (claimError) throw claimError;

    // Update vendor status to claimed
    await supabase
      .from("vendors")
      .update({ status: "claimed", updated_at: new Date().toISOString() })
      .eq("id", vendor.id);

    // Log agent activity
    await supabase.from("agent_logs").insert({
      agent_name: "vendor-claim-processor",
      trigger_event: "vendor_claim_submitted",
      input_summary: `Claim for ${vendor.name} (${slug}) by ${parsed.data.claimant_email}`,
      output_summary: `Claim ${claim.id.slice(0, 8)} created. Status: pending admin review.`,
      gemini_used: false,
      duration_ms: 0,
      success: true,
      related_vendor_id: vendor.id,
    });

    return NextResponse.json({
      success: true,
      claim_id: claim.id,
      message: "Dein Claim wurde erfolgreich eingereicht und wird innerhalb von 24h geprüft.",
    });
  } catch (error: any) {
    console.error("Claim error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
