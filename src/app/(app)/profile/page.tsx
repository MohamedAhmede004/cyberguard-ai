import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, Mail, ShieldCheck } from "lucide-react";

import { ProfileForm } from "@/components/app/profile-form";
import { Alert } from "@/components/ui/alert";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Profile Settings", robots: { index: false } };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, created_at")
    .eq("id", user?.id ?? "")
    .maybeSingle<{ full_name: string; created_at: string }>();

  const fullName = profile?.full_name || (user?.user_metadata?.full_name as string | undefined) || "";
  const tableMissing = error?.code === "42P01" || error?.code === "PGRST205";

  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft">Account</p>
        <h1 className="mt-2 font-display text-[1.9rem] font-semibold tracking-[-0.025em] text-ink">
          Profile settings
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Your name and the details tied to your account. Nothing here is shared with anyone else.
        </p>
      </header>

      {tableMissing ? (
        <Alert variant="warning">
          The <code className="font-mono text-[11.5px]">profiles</code> table does not exist yet. Run the Stage 3
          migration in your Supabase SQL editor, then reload this page.
        </Alert>
      ) : null}

      <section className="rounded-2xl border border-line bg-card/60 p-6">
        <h2 className="font-display text-[15.5px] font-semibold text-ink">Your details</h2>
        <div className="mt-4">
          <ProfileForm defaultName={fullName} disabled={tableMissing} />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
            <Mail className="size-3.5" aria-hidden="true" /> Email
          </p>
          <p className="mt-2 truncate text-[13.5px] text-ink">{user?.email}</p>
          <p className="mt-1 text-[11.5px] text-muted">
            {user?.email_confirmed_at ? "Confirmed" : "Not confirmed yet"}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface/50 p-5">
          <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> Account
          </p>
          <p className="mt-2 text-[13.5px] text-ink">
            Member since{" "}
            {new Date(user?.created_at ?? Date.now()).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="mt-1 font-mono text-[11px] text-muted/80">{user?.id.slice(0, 8)}…</p>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-card/60 p-6">
        <h2 className="font-display text-[15.5px] font-semibold text-ink">Password and security</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          Passwords are hashed by Supabase Auth and never stored by this application. Changing your password goes
          through the same reset flow as a forgotten one.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/forgot-password"
            className="inline-flex items-center gap-2 rounded-xl border border-line-strong px-3.5 py-2 text-[12.5px] font-medium text-ink transition-colors hover:border-primary/40"
          >
            <KeyRound className="size-3.5" aria-hidden="true" />
            Change password
          </Link>
        </div>
      </section>
    </div>
  );
}
