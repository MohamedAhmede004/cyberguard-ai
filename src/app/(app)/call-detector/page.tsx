import type { Metadata } from "next";
import { AudioLines } from "lucide-react";

import { CallPanel } from "@/components/tools/call-panel";
import { ToolHeader } from "@/components/tools/tool-header";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Scam Call Detector", robots: { index: false } };

export default async function CallDetectorPage() {
  const user = isSupabaseConfigured() ? await getCurrentUser() : null;
  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={AudioLines}
        title="Live scam call detector"
        description="Start listening and the browser transcribes what it hears. Requests for a code, bank impersonation and payment pressure are flagged as they arrive."
        badge="Live"
      />
      <CallPanel canSave={Boolean(user)} />
    </div>
  );
}
