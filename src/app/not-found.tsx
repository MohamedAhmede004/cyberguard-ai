import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern" aria-hidden="true" />
      <header className="container-page flex h-[68px] items-center">
        <Logo />
      </header>

      <main id="main" className="container-page flex flex-1 items-center py-16">
        <div className="mx-auto max-w-lg text-center">
          <p className="font-mono text-[13px] tracking-[0.2em] text-primary-soft">404</p>
          <h1 className="mt-4 font-display text-[2.1rem] font-semibold tracking-[-0.02em] text-ink">
            This page is not here
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
            The link may be out of date, or the page may belong to a part of the product that has not shipped yet.
            Nothing was lost.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to home
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/login">
                <Compass className="size-4" aria-hidden="true" />
                Sign in
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="container-page py-8 text-center text-[11.5px] text-muted/70">
        CyberGuard AI - your intelligent digital security companion
      </footer>
    </div>
  );
}
