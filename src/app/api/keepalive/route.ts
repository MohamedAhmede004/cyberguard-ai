import { NextResponse } from "next/server";

/**
 * Daily keep-alive for the free Supabase project.
 *
 * A free Supabase project pauses after seven days without activity, which would
 * take the whole site down before a defence weeks away. Vercel Hobby allows one
 * cron a day; this handler does a single read against Supabase so the project
 * counts as active. It returns no user data and needs no session.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

  if (!url || !key) {
    return NextResponse.json({ ok: false, reason: "supabase-not-configured" }, { status: 503 });
  }

  try {
    // The auth health endpoint needs no key and reaches the database, which is
    // what the pause timer watches.
    const health = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    const rest = await fetch(`${url}/rest/v1/analysis_summary?select=user_id&limit=1`, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    return NextResponse.json({
      ok: health.ok || rest.status < 500,
      at: new Date().toISOString(),
      authHealth: health.status,
      rest: rest.status,
    });
  } catch {
    return NextResponse.json({ ok: false, reason: "unreachable" }, { status: 502 });
  }
}
