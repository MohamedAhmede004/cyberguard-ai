"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { SETUP_MESSAGE, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

const schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Keep your name under 80 characters.")
    .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u, "Use letters, spaces, hyphens and apostrophes only."),
});

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const raw = formData.get("fullName");
  const parsed = schema.safeParse({ fullName: typeof raw === "string" ? raw : "" });

  if (!parsed.success) {
    return { status: "error", fieldErrors: parsed.error.flatten().fieldErrors, message: "Check the highlighted field." };
  }

  if (!isSupabaseConfigured()) return { status: "error", message: SETUP_MESSAGE };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { status: "error", message: "Your session expired. Sign in again." };

  // RLS: a user may only update their own profile row.
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message:
        error.code === "42P01"
          ? "The profiles table does not exist yet. Run the Stage 3 migration first."
          : error.message,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { status: "success", message: "Profile updated." };
}
