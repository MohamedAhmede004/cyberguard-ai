import type { Metadata } from "next";
import { BookOpenCheck } from "lucide-react";

import { ToolHeader } from "@/components/tools/tool-header";
import { playbooks } from "@/lib/detection/assistant";

export const metadata: Metadata = { title: "Security Awareness", robots: { index: false } };

export default function AwarenessPage() {
  return (
    <div className="mx-auto max-w-[900px]">
      <ToolHeader
        icon={BookOpenCheck}
        title="Security awareness"
        description="The same playbooks the assistant answers from, written as guides. Each one lists its sources."
      />

      <div className="space-y-3">
        {playbooks.map((playbook) => (
          <details key={playbook.id} className="group rounded-2xl border border-line bg-card/60 p-5">
            <summary className="cursor-pointer list-none">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-ink">{playbook.title}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{playbook.summary}</p>
                </div>
                <span className="mt-0.5 text-[11px] text-muted/70 group-open:hidden">Open</span>
              </div>
            </summary>

            <div className="mt-4 space-y-3">
              <ol className="space-y-1.5">
                {playbook.steps.map((step, index) => (
                  <li key={step} className="flex gap-2 text-[13px] leading-relaxed text-ink/90">
                    <span className="mt-0.5 font-mono text-[11px] text-primary-soft">{index + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted/80">Do not</p>
                <ul className="mt-1 list-disc pl-5">
                  {playbook.donts.map((item) => (
                    <li key={item} className="text-[12.5px] leading-relaxed text-muted">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted/80">When to escalate</p>
                <ul className="mt-1 list-disc pl-5">
                  {playbook.escalate.map((item) => (
                    <li key={item} className="text-[12.5px] leading-relaxed text-muted">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-[11px] text-muted/70">Sources: {playbook.sources.join(" · ")}</p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
