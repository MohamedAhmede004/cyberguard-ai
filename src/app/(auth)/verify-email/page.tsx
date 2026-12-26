import type { Metadata } from "next";

import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { SetupNotice } from "@/components/auth/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Resend the verification link for your CyberGuard AI account.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : "";
  const configured = isSupabaseConfigured();

  return (
    <>
      {configured ? null : <SetupNotice />}
      <ResendVerificationForm configured={configured} email={email} />
    </>
  );
}
