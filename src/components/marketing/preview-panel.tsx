import { Link2, ShieldAlert, Sparkles } from "lucide-react";

const bars = [10, 22, 38, 18, 46, 62, 34, 52, 74, 40, 28, 58, 80, 46, 30, 64, 42, 24, 54, 36, 20, 44, 28, 16];

/**
 * A static, clearly-labelled preview of the scanner interface. It is example
 * content on the marketing page, not a live analysis.
 */
export function PreviewPanel() {
  return (
    <div className="relative w-full min-w-0">
      <div
        className="pointer-events-none absolute -inset-10 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(124,92,252,0.22),transparent_70%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface/80 shadow-[0_40px_120px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {/* window chrome */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-black/30 px-2.5 py-1.5">
            <Link2 className="size-3 shrink-0 text-muted" aria-hidden="true" />
            <span className="truncate font-mono text-[11px] text-muted">http://secure-login.paypa1-verify.com/verify</span>
          </div>
          <span className="shrink-0 rounded-full border border-line-strong px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            Preview
          </span>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex items-start gap-4">
            <div className="relative grid size-[74px] shrink-0 place-items-center">
              <svg viewBox="0 0 80 80" className="size-[74px] -rotate-90">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#FF4D6D"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${(92 / 100) * 213.6} 213.6`}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <span className="font-display text-[19px] font-semibold leading-none text-ink">92</span>
                <span className="mt-0.5 text-[9px] uppercase tracking-wider text-muted">/ 100</span>
              </div>
            </div>

            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/35 bg-danger/12 px-2.5 py-1 text-[11px] font-semibold text-danger">
                  <ShieldAlert className="size-3" aria-hidden="true" />
                  Phishing
                </span>
                <span className="text-[11px] text-muted">High risk</span>
              </div>
              <p className="text-[13px] leading-relaxed text-ink/85">
                This link imitates a payment brand on a look-alike domain and asks for a login on a page that
                does not belong to that brand.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/80">Why</p>
            {[
              "Brand name placed in the subdomain, not the domain",
              "Look-alike characters: paypa1",
              "Credential path /verify on a non-brand host",
            ].map((reason) => (
              <div
                key={reason}
                className="flex items-start gap-2 rounded-lg border border-line bg-white/[0.02] px-2.5 py-2"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-danger" aria-hidden="true" />
                <span className="text-[12px] leading-snug text-ink/80">{reason}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/[0.08] px-3 py-2.5">
            <Sparkles className="size-3.5 shrink-0 text-primary-soft" aria-hidden="true" />
            <p className="text-[11.5px] leading-snug text-ink/85">
              <span className="font-medium">Next step:</span> do not sign in. Close the page and reach the brand
              through its own app.
            </p>
          </div>
        </div>
      </div>

      {/* floating live-call chip */}
      <div className="relative z-10 mt-3 ml-3 w-[228px] rounded-xl border border-line-strong bg-card/95 p-3 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:ml-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-1.5 animate-ping rounded-full bg-danger opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-danger" />
            </span>
            Live call
          </span>
          <span className="text-[10px] font-medium text-danger">78 risk</span>
        </div>
        <div className="mt-2 flex h-7 items-end gap-[3px]" aria-hidden="true">
          {bars.map((height, index) => (
            <span
              key={index}
              className="w-full rounded-sm bg-gradient-to-t from-primary/40 to-accent/80"
              style={{ height: `${height}%`, opacity: 0.55 + (height / 100) * 0.45 }}
            />
          ))}
        </div>
        <p className="mt-2 truncate text-[10.5px] text-muted">&quot;Give me the code we just sent you...&quot;</p>
      </div>

    </div>
  );
}
