import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET() {
  try {
    // Fetch all claims with their associated vendor names
    const { data: claims, error: claimsError } = await supabase
      .from("vendor_claims")
      .select(`
        *,
        vendors:vendor_id ( name, slug )
      `)
      .order("created_at", { ascending: false });

    if (claimsError) throw claimsError;

    // Fetch all leads with their associated vendor names
    const { data: leads, error: leadsError } = await supabase
      .from("leads")
      .select(`
        *,
        vendors:vendor_id ( name, slug )
      `)
      .order("created_at", { ascending: false });

    if (leadsError) throw leadsError;

    // Fetch all vendors to display count and verification states
    const { data: vendors, error: vendorsError } = await supabase
      .from("vendors")
      .select("id, name, slug, status, category, city, is_verified")
      .order("name", { ascending: true });

    if (vendorsError) throw vendorsError;

    return NextResponse.json({
      success: true,
      claims: claims ?? [],
      leads: leads ?? [],
      vendors: vendors ?? [],
    });
  } catch (error: any) {
    console.error("Admin API GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, claimId, vendorId } = await request.json();

    if (!action || !claimId || !vendorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (action === "approve") {
      // 1. Update the claim status
      const { error: claimError } = await supabase
        .from("vendor_claims")
        .update({
          status: "approved",
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", claimId);

      if (claimError) throw claimError;

      // 2. Update the vendor status to verified
      const { error: vendorError } = await supabase
        .from("vendors")
        .update({
          status: "verified",
          is_verified: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", vendorId);

      if (vendorError) throw vendorError;

      // 3. Log agent activity
      await supabase.from("agent_logs").insert({
        agent_name: "vendor-claim-processor",
        trigger_event: "claim_approved",
        input_summary: `Approve claim ${claimId} for vendor ${vendorId}`,
        output_summary: `Vendor marked as verified. Claim status: approved.`,
        gemini_used: false,
        duration_ms: 0,
        success: true,
        related_vendor_id: vendorId,
      });

      return NextResponse.json({ success: true, message: "Claim approved successfully." });
    }

    if (action === "reject") {
      // 1. Update the claim status
      const { error: claimError } = await supabase
        .from("vendor_claims")
        .update({
          status: "rejected",
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", claimId);

      if (claimError) throw claimError;

      // 2. Revert vendor status to unclaimed
      const { error: vendorError } = await supabase
        .from("vendors")
        .update({
          status: "unclaimed",
          is_verified: false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", vendorId);

      if (vendorError) throw vendorError;

      // 3. Log agent activity
      await supabase.from("agent_logs").insert({
        agent_name: "vendor-claim-processor",
        trigger_event: "claim_rejected",
        input_summary: `Reject claim ${claimId} for vendor ${vendorId}`,
        output_summary: `Vendor marked as unclaimed. Claim status: rejected.`,
        gemini_used: false,
        duration_ms: 0,
        success: true,
        related_vendor_id: vendorId,
      });

      return NextResponse.json({ success: true, message: "Claim rejected successfully." });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Admin API POST error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
