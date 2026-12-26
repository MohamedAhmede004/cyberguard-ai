import { redirect } from "next/navigation";

import { AppShell } from "@/components/app/sidebar";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect("/login?next=/dashboard");

  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const fullName = (user.user_metadata?.full_name as string | undefined) ?? "";
  const name = fullName.trim() || user.email?.split("@")[0] || "there";
  const initials =
    (fullName || user.email || "CG")
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CG";

  return (
    <AppShell user={{ email: user.email ?? "", name, initials }}>{children}</AppShell>
  );
}
