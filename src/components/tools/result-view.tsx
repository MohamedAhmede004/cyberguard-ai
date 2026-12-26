"use client";

import * as React from "react";
import { Check, Copy, Save, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";

import { saveAnalysisAction } from "@/app/actions/analyses";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ToolResult = {
  score: number;
  verdict: "safe" | "suspicious" | "high_risk";
  reasons: { code: string; label: string; detail: string; weight: number }[];
  model: string;
  intelligence?: { service: string; status: string; detail: string; link?: string }[];
  links?: { url: string; score: number; verdict: string }[];
  decisive?: string[];
  floorApplied?: boolean;
};

function decisiveLabel(result: ToolResult) {
  const codes = result.decisive ?? [];
  const labels = result.reasons.filter((reason) => codes.includes(reason.code)).map((reason) => reason.label.toLowerCase());
  if (!labels.length) return "a decisive signal";
  return labels.slice(0, 2).join(" and ");
}

const tone = {
  safe: { ring: "#00D68F", badge: "success" as const, label: "Safe", Icon: ShieldCheck },
  suspicious: { ring: "#FFB547", badge: "warning" as const, label: "Suspicious", Icon: TriangleAlert },
  high_risk: { ring: "#FF4D6D", badge: "danger" as const, label: "High risk", Icon: ShieldAlert },
};

export function ResultView({
  result,
  save,
  canSave,
}: {
  result: ToolResult;
  save: { type: "url" | "email" | "call" | "assistant"; subject?: string; content?: string };
  canSave: boolean;
}) {
  const { ring, badge, label, Icon } = tone[result.verdict];
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const circumference = 2 * Math.PI * 34;

  async function onSave() {
    setState("saving");
    const response = await saveAnalysisAction({
      ...save,
      score: result.score,
      verdict: result.verdict,
      reasons: result.reasons,
      model: result.model,
    });
    setState(response.status === "saved" ? "saved" : "error");
    setMessage(response.message ?? null);
  }

  async function onCopy() {
    await navigator.clipboard.writeText(
      [`${label} - ${result.score}/100 (${result.model})`, ...result.reasons.map((r) => `- ${r.label}: ${r.detail}`)].join("\n"),
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-card/70 p-5">
      <div className="flex items-start gap-4">
        <div className="relative grid size-[92px] shrink-0 place-items-center">
          <svg viewBox="0 0 80 80" className="size-[92px] -rotate-90">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke={ring}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(result.score / 100) * circumference} ${circumference}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
            <span className="font-display text-[21px] font-semibold leading-none text-ink">{result.score}</span>
            <span className="text-[9px] uppercase leading-none tracking-[0.08em] text-muted">of 100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={badge}>
              <Icon className="size-3" aria-hidden="true" />
              {label}
            </Badge>
            <span className="text-[11.5px] text-muted">{result.model}</span>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {result.reasons.length
              ? `${result.reasons.length} signal${result.reasons.length === 1 ? "" : "s"} found, heaviest first.`
              : "No risky signals were found in what you submitted."}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted/80">
            {result.floorApplied
              ? `Score sums the signals, but ${decisiveLabel(result)} is decisive on its own: a decisive signal scores 75, and with a second signal behind it 90. Both are high risk.`
              : "Verdict from the score band: 0-39 safe, 40-69 suspicious, 70-100 high risk."}
          </p>
        </div>
      </div>

      {result.reasons.length ? (
        <ul className="mt-5 space-y-2">
          {result.reasons.map((reason) => (
            <li key={reason.code} className="rounded-xl border border-line bg-white/[0.02] p-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-medium text-ink">{reason.label}</p>
                <span className="shrink-0 font-mono text-[11px] text-muted">+{reason.weight}</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{reason.detail}</p>
            </li>
          ))}
        </ul>
      ) : null}

      {result.links?.length ? (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">Links found</p>
          <ul className="mt-2 space-y-1.5">
            {result.links.map((link) => (
              <li key={link.url} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
                <span className="truncate font-mono text-[11.5px] text-ink/80">{link.url}</span>
                <span
                  className={cn(
                    "shrink-0 text-[11.5px]",
                    link.verdict === "safe" ? "text-success" : link.verdict === "suspicious" ? "text-warning" : "text-danger",
                  )}
                >
                  {link.score}/100
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {result.intelligence?.length ? (
        <div className="mt-4 space-y-1">
          {result.intelligence.map((item) => (
            <p key={item.service} className="text-[11.5px] leading-relaxed text-muted/90">
              <span className="font-medium text-ink/80">{item.service}:</span> {item.detail}
              {item.link && /google/i.test(item.service) ? (
                <>
                  {" "}
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-dotted underline-offset-2 hover:text-ink"
                  >
                    Google advisory
                  </a>
                </>
              ) : null}
            </p>
          ))}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={onSave} disabled={!canSave || state === "saving" || state === "saved"}>
          <Save className="size-3.5" aria-hidden="true" />
          {state === "saved" ? "Saved" : state === "saving" ? "Saving" : "Save to history"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onCopy}>
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy result"}
        </Button>
        {!canSave ? <span className="text-[11.5px] text-muted">Sign in to keep results.</span> : null}
        {message ? <span className="text-[11.5px] text-muted">{message}</span> : null}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-muted/70">
        Advisory result, not a guarantee. The reasons are listed above so you can judge them yourself.
      </p>
    </div>
  );
}
