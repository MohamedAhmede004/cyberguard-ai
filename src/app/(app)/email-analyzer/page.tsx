import type { Metadata } from "next";
import { MailCheck } from "lucide-react";

import { AnalyzerPanel } from "@/components/tools/analyzer-panel";
import { ToolHeader } from "@/components/tools/tool-header";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Email Analyzer", robots: { index: false } };

export default async function EmailAnalyzerPage() {
  const user = isSupabaseConfigured() ? await getCurrentUser() : null;
  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={MailCheck}
        title="Email phishing analyzer"
        description="Paste the message, the sender and the subject. The tactics are named one by one, and every link is scored with the same model as the URL scanner."
        badge="Live"
      />
      <AnalyzerPanel kind="email" canSave={Boolean(user)} />
    </div>
  );
}
