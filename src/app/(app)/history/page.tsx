import type { Metadata } from "next";
import Link from "next/link";
import { History as HistoryIcon, Trash2 } from "lucide-react";

import { deleteAnalysisAction } from "@/app/actions/analyses";
import { ToolHeader } from "@/components/tools/tool-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { typeLabels, verdictLabels } from "@/lib/data/dashboard";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import type { AnalysisRow } from "@/lib/supabase/database.types";

export const metadata: Metadata = { title: "My History", robots: { index: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const filters = [
  { value: "", label: "All" },
  { value: "url", label: "Links" },
  { value: "email", label: "Emails" },
  { value: "call", label: "Calls" },
  { value: "assistant", label: "Assistant" },
];

export default async function HistoryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const type = typeof params.type === "string" ? params.type : "";
  const user = await getCurrentUser();
  const supabase = await createClient();

  let rows: AnalysisRow[] = [];
  let missing = false;

  if (user) {
    let query = supabase
      .from("analyses")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (type) query = query.eq("type", type as AnalysisRow["type"]);
    const { data, error } = await query;
    if (error) missing = error.code === "42P01" || error.code === "PGRST205";
    rows = (data ?? []) as AnalysisRow[];
  }

  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={HistoryIcon}
        title="My history"
        description="Every check you chose to save. Private to your account, and deletable one row at a time."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value ? `/history?type=${filter.value}` : "/history"}
            className={`rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
              type === filter.value
                ? "border-primary/40 bg-primary/[0.12] text-ink"
                : "border-line-strong text-muted hover:text-ink"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {missing ? (
        <p className="rounded-2xl border border-warning/30 bg-warning/[0.07] p-4 text-[13px] text-muted">
          The analyses table does not exist yet. Run the Stage 3 migration.
        </p>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card/60 p-10 text-center">
          <p className="text-[14px] font-medium text-ink">Nothing saved yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted">
            Run a check and choose &quot;Save to history&quot; to keep it here with its score and reasons.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start gap-3 rounded-2xl border border-line bg-card/60 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-ink">{row.subject || typeLabels[row.type]}</p>
                <p className="mt-1 text-[11.5px] text-muted">
                  {typeLabels[row.type]} · {new Date(row.created_at).toLocaleString("en-GB")} · {row.model ?? "model"}
                </p>
                {Array.isArray(row.reasons) && row.reasons.length ? (
                  <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-muted/90">
                    {(row.reasons as { label: string }[]).map((reason) => reason.label).join(" · ")}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={row.verdict === "safe" ? "success" : row.verdict === "suspicious" ? "warning" : "danger"}>
                  {verdictLabels[row.verdict]} {row.score}
                </Badge>
                <form action={deleteAnalysisAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <Button type="submit" variant="ghost" size="icon" aria-label="Delete this entry">
                    <Trash2 className="size-4 text-muted" aria-hidden="true" />
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
