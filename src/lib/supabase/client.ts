"use client";

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database.types";

import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

/** Browser client. Only the public anon key is used here, and RLS protects every row. */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
