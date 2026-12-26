import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PreviewPanel } from "@/components/marketing/preview-panel";

const meta = ["Free to use", "No card required", "Private analysis history"];

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pb-24 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-[-18rem] -z-10 size-[46rem] -translate-x-1/2 rounded-full bg-primary/[0.12] blur-[120px]"
        aria-hidden="true"
      />

      <div className="container-page grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        <div className="min-w-0 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] py-1 pl-1 pr-3.5 text-[12px] text-muted">
            <span className="grid size-6 place-items-center rounded-full bg-gradient-brand">
              <Sparkles className="size-3 text-white" aria-hidden="true" />
            </span>
            AI-assisted checks, explained in plain language
          </span>

          <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3.4rem] lg:text-[3.6rem]">
            Know what is risky
            <br className="hidden sm:block" /> before you <span className="text-gradient-brand">click, pay</span>{" "}
            or share a code.
          </h1>

          <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-muted">
            CyberGuard AI checks a suspicious link, an email, or the call you are on right now. You get a risk
            score from 0 to 100, the exact reasons behind it, and the one next step that actually helps.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="group">
              <Link href="/signup">
                Create your free account
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/login">Sign in</Link>
            </Button>
          </div>

          <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            {meta.map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <Check className="size-3.5 text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 animate-fade-in lg:pl-4">
          <PreviewPanel />
        </div>
      </div>

      <div className="container-page mt-14">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-white/[0.02] px-6 py-5 sm:flex-row sm:justify-between">
          <p className="flex items-center gap-2 text-[12.5px] text-muted">
            <ShieldCheck className="size-4 text-primary-soft" aria-hidden="true" />
            Built on Next.js, Supabase and Postgres Row Level Security.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11.5px] uppercase tracking-[0.12em] text-muted/70">
            <span>4 detectors</span>
            <span className="hidden size-1 rounded-full bg-muted/40 sm:block" />
            <span>Explainable verdicts</span>
            <span className="hidden size-1 rounded-full bg-muted/40 sm:block" />
            <span>Free-tier only</span>
          </div>
        </div>
      </div>
    </section>
  );
}
