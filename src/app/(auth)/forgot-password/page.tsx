import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { SetupNotice } from "@/components/auth/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Request a password reset link for your CyberGuard AI account.",
};

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();
  return (
    <>
      {configured ? null : <SetupNotice />}
      <ForgotPasswordForm configured={configured} />
    </>
  );
}
