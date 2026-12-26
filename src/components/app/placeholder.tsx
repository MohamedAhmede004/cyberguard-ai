import Link from "next/link";
import { ArrowLeft, ArrowRight, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ToolPlaceholder({
  title,
  stage,
  summary,
  icon: Icon,
  planned,
  note,
}: {
  title: string;
  stage: string;
  summary: string;
  icon: LucideIcon;
  planned: string[];
  note?: string;
}) {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-[12.5px] text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to overview
        </Link>
      </div>

      <div className="rounded-2xl border border-line bg-card/60 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <span className="grid size-12 place-items-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/[0.18] to-accent/[0.08] text-primary-soft">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <Badge variant="warning">{stage}</Badge>
        </div>

        <h1 className="mt-5 font-display text-[1.7rem] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">{summary}</p>

        <div className="mt-6 rounded-xl border border-line bg-white/[0.02] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">What this page will do</p>
          <ul className="mt-3 space-y-2">
            {planned.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink/85">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/70" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
          {note ??
            "This page is deliberately not a mockup: there is no fake result, no disabled button that looks like it works, and no placeholder data. It becomes a working tool in the stage above."}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href="/dashboard">
              Overview
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/history">History</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
