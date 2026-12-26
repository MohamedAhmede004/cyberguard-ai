import { Database } from "lucide-react";

import { Alert } from "@/components/ui/alert";

/**
 * Shown when the build has no Supabase project attached yet.
 * It is deliberately explicit: the alternative would be a form that looks
 * functional and silently fails, which is worse than a clear instruction.
 */
export function SetupNotice() {
  return (
    <Alert variant="warning" className="mb-6">
      <div className="space-y-1.5">
        <p className="font-medium text-ink">Accounts are not connected yet</p>
        <p className="text-muted">
          This build is complete, but it needs your Supabase project before it can create or sign in to real
          accounts. Add these two values to <code className="rounded bg-black/40 px-1 py-0.5 text-[12px]">.env.local</code> and
          restart the server:
        </p>
        <ul className="space-y-0.5 pt-1 font-mono text-[11.5px] text-ink/80">
          <li>NEXT_PUBLIC_SUPABASE_URL</li>
          <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
        </ul>
        <p className="pt-1 text-[12px] text-muted">
          <Database className="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />
          Nothing you type is stored until then.
        </p>
      </div>
    </Alert>
  );
}
