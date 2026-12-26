/**
 * Single place that answers "is this build connected to a Supabase project?".
 * Stage 1-2 ships the full auth UI and server actions; the project itself is
 * created in Stage 3. Until the two public values exist, the UI says so
 * plainly instead of pretending a login worked.
 */
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export function isSupabaseConfigured(): boolean {
  return /^https?:\/\/.+/.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;
}

export const SETUP_MESSAGE =
  "Accounts are not connected yet. This build needs your Supabase project: add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev server. Nothing was created.";
