import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth/sign-up-form";
import { SetupNotice } from "@/components/auth/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a private CyberGuard AI account to check links, emails and calls.",
};

export default function SignUpPage() {
  const configured = isSupabaseConfigured();
  return (
    <>
      {configured ? null : <SetupNotice />}
      <SignUpForm configured={configured} />
    </>
  );
}
