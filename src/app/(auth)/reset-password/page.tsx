import type { Metadata } from "next";
import Link from "next/link";
import { Link2Off } from "lucide-react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { SetupNotice } from "@/components/auth/setup-notice";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Set a new password for your CyberGuard AI account.",
};

export default async function ResetPasswordPage() {
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <>
        <SetupNotice />
        <ResetPasswordForm configured={false} />
      </>
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="animate-fade-up space-y-5 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-warning/30 bg-warning/10">
          <Link2Off className="size-6 text-warning" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">This link is no longer valid</h1>
          <p className="text-[14px] leading-relaxed text-muted">
            Reset links expire quickly and can only be used once. Request a fresh one and open it in the same
            browser.
          </p>
        </div>
        <div className="grid gap-2">
          <Button asChild>
            <Link href="/forgot-password">Request a new link</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <ResetPasswordForm configured />;
}
