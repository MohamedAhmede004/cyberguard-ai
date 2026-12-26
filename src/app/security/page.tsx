import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";

import { LegalSection, PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Security model",
  description:
    "How CyberGuard AI protects accounts and data: Supabase Auth, Postgres Row Level Security, server-only keys and honest limits.",
};

const controls = [
  {
    title: "Authentication",
    body: "Supabase Auth handles sign-up, email verification, sessions and password resets. Passwords are hashed by the provider; this codebase never sees or stores them. Sessions are cookies refreshed by middleware on every request.",
  },
  {
    title: "Authorisation",
    body: "Every table has Row Level Security enabled with policies keyed on auth.uid(). A query from one account cannot return another account's rows, even if a route is called directly with a valid session token.",
  },
  {
    title: "Secrets",
    body: "Only the public anon key reaches the browser. Threat-intelligence and AI keys live in server environment variables and are used inside server actions and route handlers, never in client components.",
  },
  {
    title: "Input and output",
    body: "Every form is validated with the same schema on the client and on the server. Results are rendered as text, never as HTML, so a submitted link or email cannot inject markup into a page.",
  },
];

const limits = [
  "A verdict is advisory. No scanner can promise a site, message or call is safe.",
  "The URL scanner never fetches the submitted address, so it cannot be used as a proxy or to reach internal hosts (SSRF).",
  "Free-tier services have quotas. When a quota is reached the result says so instead of silently degrading.",
  "The live call detector listens through the browser microphone only. It cannot access calls made in other apps or on another device.",
];

export default function SecurityPage() {
  return (
    <PageShell
      eyebrow="Trust"
      title="Security model"
      intro="CyberGuard AI is a security product, so it has to be held to the same standard it asks of other software. This page explains how accounts, data and keys are protected, and where the limits are."
      updated="December 2026"
    >
      <LegalSection title="How access is controlled">
        <div className="grid gap-3 sm:grid-cols-2">
          {controls.map((control) => (
            <div key={control.title} className="rounded-xl border border-line bg-card/50 p-5">
              <h3 className="text-[14px] font-medium text-ink">{control.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{control.body}</p>
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection title="What is stored">
        <ul className="space-y-2">
          <li className="flex gap-2">
            <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
            <span>
              <strong>Account:</strong> your name, email and hashed password (held by Supabase Auth).
            </span>
          </li>
          <li className="flex gap-2">
            <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
            <span>
              <strong>Analysis history:</strong> the type of check, the content you submitted, the score, the
              reasons and the time. Visible only to you, deletable by you.
            </span>
          </li>
          <li className="flex gap-2">
            <X className="mt-1 size-4 shrink-0 text-danger" aria-hidden="true" />
            <span>
              <strong>Audio:</strong> not recorded, not stored and not uploaded by this app. The browser&apos;s own
              speech service does the transcription, so in Chrome and Edge the audio goes to that vendor&apos;s
              service; only the transcript text is sent to our server, and only the text you agree to save is
              kept.
            </span>
          </li>
          <li className="flex gap-2">
            <X className="mt-1 size-4 shrink-0 text-danger" aria-hidden="true" />
            <span>
              <strong>Passwords and codes:</strong> never requested by any tool. Your password goes straight from
              the sign-up, sign-in or reset form to Supabase Auth, which stores it as a bcrypt hash with a
              per-user salt in its own table. This app has no password column anywhere (21 columns across
              profiles, analyses and the summary view, none of them password-like), never reads that table, and
              never logs a password or echoes one back in an error. Reset links carry a one-time token that is
              exchanged for a session and never logged or stored.
            </span>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Known limits">
        <ul className="list-disc space-y-2 pl-5">
          {limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </LegalSection>

      <LegalSection title="Reporting a problem">
        <p>
          If you find a way around the access controls, the place to report it is the repository&apos;s security
          policy rather than a public issue. The same applies to a result that is confidently wrong: those are
          treated as bugs, because a wrong verdict is worse than no verdict.
        </p>
        <p className="pt-2">
          <Link href="/#features" className="inline-flex items-center gap-1.5 text-accent hover:underline">
            See what each detector checks
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </p>
      </LegalSection>
    </PageShell>
  );
}
