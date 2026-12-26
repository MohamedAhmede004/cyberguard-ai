import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function ToolHeader({
  icon: Icon,
  title,
  description,
  badge,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <header className="mb-6">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-11 place-items-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/[0.18] to-accent/[0.08] text-primary-soft">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {badge ? <Badge variant="success">{badge}</Badge> : null}
      </div>
      <h1 className="mt-4 font-display text-[1.8rem] font-semibold tracking-[-0.025em] text-ink">{title}</h1>
      <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{description}</p>
    </header>
  );
}
