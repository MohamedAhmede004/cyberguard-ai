import { AlertTriangle, Check, Mic, ShieldAlert } from "lucide-react";

import { SectionHeading } from "@/components/marketing/section-heading";
import { Badge } from "@/components/ui/badge";

const signals = [
  "Requests for a one-time code",
  "Bank or police impersonation",
  "Pressure to pay or transfer now",
  "Requests for a password",
  "Threats that the account will be suspended",
];

const bars = [16, 30, 46, 24, 58, 72, 44, 66, 88, 52, 36, 70, 92, 60, 40, 76, 54, 30, 62, 44, 26, 50, 34, 20, 46, 28];

export function LiveDetection() {
  return (
    <section id="live-detection" className="relative scroll-mt-24 overflow-hidden border-t border-line py-24">
      <div
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 bg-[radial-gradient(ellipse_at_right,rgba(0,212,255,0.08),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="container-page grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <Badge variant="accent" className="mb-5">
            <Mic className="size-3" aria-hidden="true" />
            Real-time
          </Badge>
          <SectionHeading
            eyebrow="Scam call detector"
            title="Watch the risk score move while the call is still happening"
            body="Press start, and the browser transcribes what it hears. Short segments are scored as they arrive, so a request for a code shows up as a warning before the call ends, not after."
          />

          <ul className="mt-7 grid gap-2.5">
            {signals.map((signal) => (
              <li key={signal} className="flex items-center gap-2.5 text-[13.5px] text-ink/85">
                <span className="grid size-5 place-items-center rounded-full border border-danger/30 bg-danger/10">
                  <ShieldAlert className="size-3 text-danger" aria-hidden="true" />
                </span>
                {signal}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex items-start gap-3 rounded-xl border border-line bg-white/[0.02] p-4">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <p className="text-[12.5px] leading-relaxed text-muted">
              It listens through your browser microphone, so it works when the call is on speaker or you are
              reading the conversation to it. It cannot tap into calls made in other apps or on another device,
              and it will not claim to.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface/80 shadow-[0_40px_120px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="relative grid size-8 place-items-center rounded-full bg-danger/15">
                  <span className="absolute inset-0 animate-pulse-ring rounded-full border border-danger/40" />
                  <Mic className="size-3.5 text-danger" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-ink">Listening</p>
                  <p className="font-mono text-[10.5px] text-muted">00:47</p>
                </div>
              </div>
              <span className="rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-warning">
                Risk 71
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex h-20 items-end gap-[3px] rounded-xl border border-line bg-black/25 px-3 py-2" aria-hidden="true">
                {bars.map((height, index) => (
                  <span
                    key={index}
                    className="w-full rounded-sm bg-gradient-to-t from-primary/30 via-primary/60 to-accent/90"
                    style={{ height: `${height}%`, opacity: 0.45 + (height / 100) * 0.55 }}
                  />
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/80">Transcript</p>
                {[
                  { who: "Caller", text: "Your card was flagged for a suspicious transfer. I can stop it now." },
                  { who: "Caller", text: "Read me the six-digit code we just sent to your phone." },
                ].map((line, index) => (
                  <div key={index} className="rounded-lg border border-line bg-white/[0.02] px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wider text-muted/70">{line.who}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-ink/85">{line.text}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-danger/30 bg-danger/[0.08] p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-danger">
                  <ShieldAlert className="size-3.5" aria-hidden="true" />
                  One-time code requested
                </p>
                <p className="mt-1.5 text-[12px] leading-snug text-ink/85">
                  No bank, courier or support agent needs the code sent to your phone. End the call and dial the
                  number printed on your card.
                </p>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-muted">
                <Check className="size-3.5 text-success" aria-hidden="true" />
                Audio is not uploaded or stored
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
