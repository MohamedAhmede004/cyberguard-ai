import type { createClient } from "@/lib/supabase/server";
import type { AnalysisRow, AnalysisType, RiskLevel } from "@/lib/supabase/database.types";

/** The exact server client type, so the schema generics always line up. */
type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

export type DayPoint = { day: string; label: string; checks: number; threats: number };

export type DashboardData = {
  total: number;
  threats: number;
  safe: number;
  suspicious: number;
  highRisk: number;
  byType: { type: AnalysisType; count: number }[];
  recent: AnalysisRow[];
  days: DayPoint[];
  lastActivityAt: string | null;
  /** false when the Stage 3 migration has not been applied to the project yet */
  databaseReady: boolean;
};

export const emptyDashboard: DashboardData = {
  total: 0,
  threats: 0,
  safe: 0,
  suspicious: 0,
  highRisk: 0,
  byType: [],
  recent: [],
  days: [],
  lastActivityAt: null,
  databaseReady: true,
};

const TYPES: AnalysisType[] = ["url", "email", "call", "assistant"];

function isMissingRelation(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "42P01" || // undefined_table
    error.code === "PGRST205" || // table not found in schema cache
    Boolean(error.message?.toLowerCase().includes("does not exist"))
  );
}

function buildDays(rows: { created_at: string; verdict: RiskLevel }[], days = 30): DayPoint[] {
  const buckets = new Map<string, { checks: number; threats: number }>();
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), { checks: 0, threats: 0 });
  }
  for (const row of rows) {
    const key = row.created_at.slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.checks += 1;
    if (row.verdict !== "safe") bucket.threats += 1;
  }
  return [...buckets.entries()].map(([day, value]) => ({
    day,
    label: new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    checks: value.checks,
    threats: value.threats,
  }));
}

/**
 * Reads everything the dashboard needs in one round of parallel queries.
 * Every query is scoped by Row Level Security; `userId` is passed explicitly so
 * the intent is visible in the code as well as in the policy.
 */
export async function getDashboardData(supabase: ServerSupabase, userId: string): Promise<DashboardData> {
  const since = new Date();
  since.setDate(since.getDate() - 29);

  const [totalRes, threatRes, safeRes, summaryRes, recentRes, timelineRes] = await Promise.all([
    supabase.from("analyses").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase
      .from("analyses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("verdict", ["suspicious", "high_risk"]),
    supabase
      .from("analyses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("verdict", "safe"),
    supabase.from("analysis_summary").select("type, verdict, total, last_at").eq("user_id", userId),
    supabase
      .from("analyses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("analyses")
      .select("created_at, verdict")
      .eq("user_id", userId)
      .gte("created_at", since.toISOString()),
  ]);

  if (isMissingRelation(totalRes.error) || isMissingRelation(summaryRes.error)) {
    return { ...emptyDashboard, databaseReady: false };
  }

  const summary = summaryRes.data ?? [];
  const counts = new Map<AnalysisType, number>();
  let safe = 0;
  let suspicious = 0;
  let highRisk = 0;

  for (const row of summary) {
    counts.set(row.type, (counts.get(row.type) ?? 0) + row.total);
    if (row.verdict === "safe") safe += row.total;
    else if (row.verdict === "suspicious") suspicious += row.total;
    else if (row.verdict === "high_risk") highRisk += row.total;
  }

  const recent = (recentRes.data ?? []) as AnalysisRow[];

  return {
    total: totalRes.count ?? 0,
    threats: threatRes.count ?? (suspicious + highRisk),
    safe: safeRes.count ?? safe,
    suspicious,
    highRisk,
    byType: TYPES.map((type) => ({ type, count: counts.get(type) ?? 0 })).filter((row) => row.count > 0),
    recent,
    days: buildDays(timelineRes.data ?? []),
    lastActivityAt: recent[0]?.created_at ?? null,
    databaseReady: true,
  };
}

export const typeLabels: Record<AnalysisType, string> = {
  url: "Website scan",
  email: "Email check",
  call: "Call check",
  assistant: "Assistant question",
};

export const verdictLabels: Record<RiskLevel, string> = {
  safe: "Safe",
  suspicious: "Suspicious",
  high_risk: "High risk",
};
