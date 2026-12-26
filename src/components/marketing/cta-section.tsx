import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="border-t border-line py-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/[0.16] via-card/60 to-accent/[0.08] px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute inset-0 dot-pattern opacity-[0.15]" aria-hidden="true" />
          <div
            className="pointer-events-none absolute left-1/2 top-0 -z-0 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-[1.9rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.4rem]">
              Check the next suspicious thing in under a minute
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              Create an account and keep a private history of every check, so you can see the pattern the next
              time something feels off.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group">
                <Link href="/signup">
                  Create your free account
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/login">I already have an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
