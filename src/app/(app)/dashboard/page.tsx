import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Bot,
  Clock,
  Globe2,
  MailCheck,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { ActivityChart } from "@/components/dashboard/activity-chart";
import { RiskDonut } from "@/components/dashboard/risk-donut";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDashboardData, typeLabels, verdictLabels } from "@/lib/data/dashboard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
};

const tools = [
  { href: "/call-detector", label: "Scam call", icon: AudioLines },
  { href: "/scanner", label: "Website scan", icon: Globe2 },
  { href: "/email-analyzer", label: "Email check", icon: MailCheck },
  { href: "/assistant", label: "Ask the assistant", icon: Bot },
];

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function relative(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} d ago`;
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const data =
    isSupabaseConfigured() && user
      ? await getDashboardData(supabase, user.id)
      : await getDashboardData(supabase, "00000000-0000-0000-0000-000000000000");

  const fullName = (user?.user_metadata?.full_name as string | undefined) ?? "";
  const firstName = fullName.trim().split(" ")[0] || user?.email?.split("@")[0] || "there";

  const stats = [
    { label: "Total checks", value: data.total, hint: "saved analyses", icon: Sparkles, tone: "text-primary-soft" },
    { label: "Threats found", value: data.threats, hint: "suspicious or high risk", icon: ShieldAlert, tone: "text-danger" },
    { label: "Safe results", value: data.safe, hint: "nothing suspicious found", icon: ShieldCheck, tone: "text-success" },
    {
      label: "Last check",
      value: data.lastActivityAt ? relative(data.lastActivityAt) : "-",
      hint: "most recent activity",
      icon: Clock,
      tone: "text-accent",
    },
  ];

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft">Overview</p>
          <h1 className="mt-2 font-display text-[1.9rem] font-semibold tracking-[-0.025em] text-ink sm:text-[2.2rem]">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted">
            Everything you have checked, and how much of it was risky. Every number here comes from your own rows.
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link href="/history">
            View history
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      {!data.databaseReady ? (
        <div className="rounded-2xl border border-warning/30 bg-warning/[0.07] p-5">
          <p className="text-[13.5px] font-medium text-ink">The database tables are not created yet</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
            Run{" "}
            <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[11.5px]">
              supabase/migrations/20261226000000_init_schema.sql
            </code>{" "}
            in your Supabase project&apos;s SQL editor, then reload. Until then this dashboard has nothing to count.
          </p>
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-line bg-card/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">{stat.label}</p>
                <Icon className={`size-4 ${stat.tone}`} aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-[1.7rem] font-semibold leading-none tracking-tight text-ink">
                {stat.value}
              </p>
              <p className="mt-2 text-[11.5px] text-muted/80">{stat.hint}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-line bg-card/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[15.5px] font-semibold text-ink">Activity, last 30 days</h2>
              <p className="mt-1 text-[12px] text-muted">Checks saved and threats found, per day.</p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px] text-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" /> Checks
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-danger" aria-hidden="true" /> Threats
              </span>
            </div>
          </div>
          <div className="mt-4">
            <ActivityChart data={data.days} />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card/60 p-5">
          <h2 className="font-display text-[15.5px] font-semibold text-ink">Risk overview</h2>
          <p className="mt-1 text-[12px] text-muted">How your saved results split.</p>
          <div className="mt-5">
            <RiskDonut safe={data.safe} suspicious={data.suspicious} highRisk={data.highRisk} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-line bg-card/60">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-[15.5px] font-semibold text-ink">Recent activity</h2>
            <Link href="/history" className="text-[12px] text-accent hover:underline">
              See all
            </Link>
          </div>

          {data.recent.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl border border-line bg-white/[0.03]">
                <ShieldCheck className="size-5 text-muted" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[13.5px] font-medium text-ink">No checks saved yet</p>
              <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted">
                When you run a scan or ask the assistant a question and choose to save it, it appears here with its
                score and reasons.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.recent.map((row) => (
                <li key={row.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">
                      {row.subject || typeLabels[row.type]}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-muted">
                      {typeLabels[row.type]} · {formatDate(row.created_at)}
                    </span>
                  </span>
                  <Badge
                    variant={row.verdict === "safe" ? "success" : row.verdict === "suspicious" ? "warning" : "danger"}
                  >
                    {verdictLabels[row.verdict]}
                  </Badge>
                  <span className="w-10 text-right font-mono text-[12px] text-muted">{row.score}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-card/60 p-5">
          <h2 className="font-display text-[15.5px] font-semibold text-ink">Quick access</h2>
          <p className="mt-1 text-[12px] text-muted">Start a check.</p>
          <div className="mt-4 grid gap-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-3.5 py-3 transition-colors hover:border-primary/35 hover:bg-white/[0.05]"
                >
                  <span className="grid size-8 place-items-center rounded-lg border border-primary/25 bg-primary/[0.1] text-primary-soft">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1 text-[13px] font-medium text-ink">{tool.label}</span>
                  <ArrowUpRight
                    className="size-4 text-muted transition-colors group-hover:text-primary-soft"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
