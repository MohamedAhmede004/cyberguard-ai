import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { SetupNotice } from "@/components/auth/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your CyberGuard AI account.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  const next = safeNextPath(first(params.next));

  if (configured) {
    const user = await getCurrentUser();
    if (user) redirect(next);
  }

  const notices: { variant: "success" | "info" | "warning" | "danger"; message: string }[] = [];
  if (first(params.signedOut)) {
    notices.push({ variant: "info", message: "You have been signed out." });
  }
  if (first(params.passwordUpdated)) {
    notices.push({ variant: "success", message: "Password updated. Sign in with your new password." });
  }
  if (first(params.verified)) {
    notices.push({ variant: "success", message: "Email confirmed. Sign in to continue." });
  }
  if (first(params.error) === "auth-link") {
    notices.push({
      variant: "danger",
      message: "That link has expired or was already used. Request a new one below.",
    });
  }

  return (
    <>
      {configured ? null : <SetupNotice />}
      <LoginForm configured={configured} next={next === "/dashboard" ? undefined : next} notices={notices} />
    </>
  );
}
