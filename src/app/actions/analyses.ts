"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  type: z.enum(["url", "email", "call", "assistant"]),
  subject: z.string().max(2048).optional(),
  content: z.string().max(20000).optional(),
  score: z.number().int().min(0).max(100),
  verdict: z.enum(["safe", "suspicious", "high_risk"]),
  reasons: z.array(z.object({ code: z.string(), label: z.string(), detail: z.string(), weight: z.number() })).max(30),
  recommendations: z.array(z.string()).max(20).optional(),
  model: z.string().max(80).optional(),
});

export type SaveState = { status: "idle" | "error" | "saved"; message?: string; id?: string };

export async function saveAnalysisAction(input: unknown): Promise<SaveState> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { status: "error", message: "That result could not be saved." };
  if (!isSupabaseConfigured()) return { status: "error", message: "Sign in to save results to your history." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Sign in to save results to your history." };

  const { data, error } = await supabase
    .from("analyses")
    .insert({
      user_id: user.id,
      type: parsed.data.type,
      subject: parsed.data.subject ?? null,
      content: parsed.data.content ?? null,
      score: parsed.data.score,
      verdict: parsed.data.verdict,
      reasons: parsed.data.reasons,
      recommendations: parsed.data.recommendations ?? [],
      model: parsed.data.model ?? null,
    })
    .select("id")
    .single();

  if (error) return { status: "error", message: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/history");
  return { status: "saved", id: data.id, message: "Saved to your history." };
}

export async function deleteAnalysisAction(formData: FormData) {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return;
  if (!isSupabaseConfigured()) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  // RLS restricts this to the owner's rows; the eq() makes the intent explicit.
  await supabase.from("analyses").delete().eq("id", id).eq("user_id", user.id);

  revalidatePath("/history");
  revalidatePath("/dashboard");
}
