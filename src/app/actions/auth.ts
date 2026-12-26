"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { SITE_URL, SETUP_MESSAGE, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { type AuthState } from "@/lib/auth-state";
import { safeNextPath } from "@/lib/utils";
import {
  fieldErrorsFrom,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
} from "@/lib/validation/auth";


function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Turn Supabase auth errors into something a person can act on. */
function friendlyAuthError(message: string, code?: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "That email and password do not match an account.";
  if (m.includes("email not confirmed")) return "Confirm your email first - check your inbox for the verification link.";
  if (m.includes("user already registered") || code === "user_already_exists")
    return "An account with that email already exists. Sign in instead, or reset your password.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Wait a minute and try again.";
  if (m.includes("password should be")) return message;
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "That email address was rejected. Check it and try again.";
  return message || "Something went wrong. Please try again.";
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    fullName: readString(formData, "fullName"),
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
    acceptTerms: formData.get("acceptTerms"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), message: "Check the highlighted fields." };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SETUP_MESSAGE };
  }

  const { fullName, email, password } = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${SITE_URL}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  // Supabase returns a user with no session when email confirmation is on.
  if (data.user && !data.session) {
    return {
      status: "success",
      email,
      message: "Account created. Check your inbox for the verification link, then sign in.",
    };
  }

  redirect("/dashboard");
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), message: "Check the highlighted fields." };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SETUP_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  revalidatePath("/", "layout");
  redirect(safeNextPath(readString(formData, "next")));
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/login?signedOut=1");
}

export async function requestPasswordResetAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = forgotPasswordSchema.safeParse({ email: readString(formData, "email") });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), message: "Check the highlighted fields." };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SETUP_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/reset-password`,
  });

  if (error && (error.message.toLowerCase().includes("rate") || error.message.toLowerCase().includes("too many"))) {
    return { status: "error", message: "Too many reset emails requested. Wait a few minutes and try again." };
  }

  // Always the same answer, so the form cannot be used to discover accounts.
  return {
    status: "success",
    email: parsed.data.email,
    message: "If an account exists for that address, a reset link is on its way. The link expires after a short time.",
  };
}

export async function updatePasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = resetPasswordSchema.safeParse({
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), message: "Check the highlighted fields." };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: SETUP_MESSAGE };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "This reset link has expired or was already used. Request a new one from the forgot password page.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  // Force a fresh sign-in with the new password, and clear the recovery session.
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login?passwordUpdated=1");
}

export async function resendVerificationAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = readString(formData, "email").trim().toLowerCase();
  if (!email) return { status: "error", message: "Enter the email address you signed up with." };
  if (!isSupabaseConfigured()) return { status: "error", message: SETUP_MESSAGE };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${SITE_URL}/auth/callback?next=/dashboard` },
  });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  return { status: "success", message: "Verification email sent. Check your inbox, including spam." };
}
