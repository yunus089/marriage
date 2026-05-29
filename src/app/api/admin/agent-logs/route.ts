import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET() {
  const { data, error } = await supabase
    .from("agent_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Aggregate stats
  const logs = data ?? [];
  const stats = {
    total_runs: logs.length,
    gemini_calls: logs.filter((l) => l.gemini_used).length,
    success_rate: logs.length > 0
      ? Math.round((logs.filter((l) => l.success).length / logs.length) * 100)
      : 0,
    avg_duration_ms: logs.length > 0
      ? Math.round(logs.reduce((sum, l) => sum + (l.duration_ms ?? 0), 0) / logs.length)
      : 0,
    by_agent: Object.entries(
      logs.reduce((acc: Record<string, number>, l) => {
        acc[l.agent_name] = (acc[l.agent_name] ?? 0) + 1;
        return acc;
      }, {})
    ).map(([name, count]) => ({ name, count })),
  };

  return NextResponse.json({ logs, stats });
}
