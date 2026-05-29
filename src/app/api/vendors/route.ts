import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const city = searchParams.get("city");
  const culture = searchParams.get("culture");
  const featured = searchParams.get("featured");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  let query = supabase
    .from("vendors")
    .select("*")
    .neq("status", "draft")
    .neq("status", "suspended")
    .order("is_featured", { ascending: false })
    .order("rating", { ascending: false })
    .limit(limit);

  if (category && category !== "all") {
    query = query.eq("category", category);
  }
  if (city) {
    query = query.ilike("city", `%${city}%`);
  }
  if (culture) {
    query = query.contains("cultures", [culture]);
  }
  if (featured === "true") {
    query = query.eq("is_featured", true);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ vendors: data ?? [], count: data?.length ?? 0 });
}
