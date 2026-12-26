import Link from "next/link";
import { Fingerprint, KeyRound, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/brand/logo";

const points = [
  {
    icon: ShieldCheck,
    title: "Every check is yours alone",
    body: "Row Level Security scopes each row to the signed-in account. No shared tables, no cross-account reads.",
  },
  {
    icon: KeyRound,
    title: "Passwords never touch our code",
    body: "Hashing and sessions are handled by Supabase Auth. We store a session cookie, nothing else.",
  },
  {
    icon: Fingerprint,
    title: "A history you control",
    body: "Your analysis history exists so you can spot patterns. You can delete any entry, or all of them.",
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.02fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface/40 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 -z-10 grid-pattern opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-1/3 -z-10 size-[34rem] rounded-full bg-primary/[0.14] blur-[120px]"
          aria-hidden="true"
        />

        <Logo />

        <div className="max-w-md">
          <h2 className="font-display text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
            Security that <span className="text-gradient-brand">explains itself.</span>
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
            A suspicious link, a strange email, a call that does not feel right - CyberGuard AI scores the risk
            and tells you the next step in plain language.
          </p>

          <ul className="mt-9 space-y-5">
            {points.map((point) => {
              const Icon = point.icon;
              return (
                <li key={point.title} className="flex gap-3.5">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-line-strong bg-white/[0.04] text-primary-soft">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-medium text-ink">{point.title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{point.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-muted/80">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Free-tier infrastructure · No card required
        </div>
      </aside>

      <main id="main" className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:hidden">
          <Logo />
          <Link href="/" className="text-[12.5px] text-muted transition-colors hover:text-ink">
            Back to site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-2 sm:px-8 lg:py-16">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <div className="flex items-center justify-center gap-5 px-5 pb-8 text-[11.5px] text-muted/70">
          <Link href="/privacy" className="transition-colors hover:text-muted">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-muted">
            Terms
          </Link>
          <Link href="/security" className="transition-colors hover:text-muted">
            Security
          </Link>
        </div>
      </main>
    </div>
  );
}
