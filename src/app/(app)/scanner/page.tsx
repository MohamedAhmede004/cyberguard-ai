import type { Metadata } from "next";
import { Globe2 } from "lucide-react";

import { AnalyzerPanel } from "@/components/tools/analyzer-panel";
import { ToolHeader } from "@/components/tools/tool-header";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Website Scanner", robots: { index: false } };

export default async function ScannerPage() {
  const user = isSupabaseConfigured() ? await getCurrentUser() : null;
  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={Globe2}
        title="Website & URL scanner"
        description="Paste a link before you open it. Only the address itself is read: nothing is fetched, so a bad link cannot reach your network."
        badge="Live"
      />
      <AnalyzerPanel kind="url" canSave={Boolean(user)} />
    </div>
  );
}
