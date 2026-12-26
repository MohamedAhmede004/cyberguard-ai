import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { trustPoints } from "@/lib/site";

export function SecuritySection() {
  return (
    <section id="security" className="relative scroll-mt-24 border-t border-line py-24">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Security and privacy"
            title="A security product has to be secure itself"
            body="The same rules that protect a bank dashboard apply here: every row scoped to its owner, every key on the server, every result explainable."
          />
          <Link
            href="/security"
            className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:text-accent-soft"
          >
            Read the security model
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {trustPoints.map((point) => (
            <div
              key={point.title}
              className="rounded-2xl border border-line bg-surface/40 p-6 transition-colors hover:border-line-strong"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-lg border border-success/25 bg-success/10 text-success">
                  <Lock className="size-3.5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-[15.5px] font-semibold text-ink">{point.title}</h3>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
