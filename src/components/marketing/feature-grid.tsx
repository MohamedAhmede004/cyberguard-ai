import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { features } from "@/lib/site";

export function FeatureGrid() {
  return (
    <section id="features" className="relative scroll-mt-24 border-t border-line pb-24 pt-16">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="What is inside"
            title="Four detectors, one account, one clear answer"
            body="Each tool answers the same question in a different place: is this safe, how do you know, and what should you do about it."
          />
          <p className="max-w-xs text-[13px] leading-relaxed text-muted/80">
            Every result carries its reasons. Nothing is marked safe on a hunch, and nothing is marked dangerous
            without an explanation you can read.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            const isLink = feature.status === "live";
            const card = (
              <div className="group relative flex h-full flex-col gap-4 rounded-2xl border border-line bg-card/60 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card/90 hover:shadow-[0_24px_60px_-40px_rgba(124,92,252,0.8)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-xl border border-primary/25 bg-gradient-to-br from-primary/[0.18] to-accent/[0.08] text-primary-soft">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-line-strong px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted/80">
                    {feature.tag}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-[17px] font-semibold tracking-tight text-ink">
                    {feature.title}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-muted">{feature.description}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  {feature.status === "building" ? (
                    <span className="text-[11.5px] text-muted/70">In build</span>
                  ) : (
                    <span className="text-[11.5px] text-success">Available now</span>
                  )}
                  {isLink ? (
                    <ArrowUpRight
                      className="size-4 text-muted transition-colors group-hover:text-primary-soft"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </div>
            );

            return isLink ? (
              <Link key={feature.id} href={feature.href} className="block h-full rounded-2xl">
                {card}
              </Link>
            ) : (
              <div key={feature.id} className="h-full">
                {card}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
