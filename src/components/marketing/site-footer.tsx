import Link from "next/link";
import { Github, Linkedin } from "lucide-react";

import { Logo } from "@/components/brand/logo";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#live-detection", label: "Live call detection" },
      { href: "/signup", label: "Create account" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/security", label: "Security model" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/forgot-password", label: "Reset password" },
      { href: "/signup", label: "Sign up" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-[13.5px] leading-relaxed text-muted">
            A security companion that explains the risk in plain language and tells you what to do next - for
            links, emails, calls and the questions in between.
          </p>
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/MohamedAhmede004"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub profile"
              className="grid size-9 place-items-center rounded-xl border border-line-strong text-muted transition-colors hover:border-primary/40 hover:text-ink"
            >
              <Github className="size-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/elmaghrabyij"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="LinkedIn profile"
              className="grid size-9 place-items-center rounded-xl border border-line-strong text-muted transition-colors hover:border-primary/40 hover:text-ink"
            >
              <Linkedin className="size-4" />
            </a>
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">{column.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[13.5px] text-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-3 py-6 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CyberGuard AI. A graduation project by Mohamed Ahmed.</p>
          <p className="text-muted/80">
            Verdicts are advisory. No scanner can promise a site is safe.
          </p>
        </div>
      </div>
    </footer>
  );
}
