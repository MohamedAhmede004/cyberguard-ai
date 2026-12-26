import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-[11px] bg-gradient-brand shadow-[0_8px_24px_-10px_rgba(124,92,252,0.9)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5">
        <path
          d="M12 2.75 4.75 5.6v5.72c0 4.3 2.94 7.9 7.25 9.93 4.31-2.03 7.25-5.63 7.25-9.93V5.6L12 2.75Z"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M8.9 11.9l2.1 2.1 4.2-4.2"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute inset-0 rounded-[11px] ring-1 ring-inset ring-white/20" />
    </span>
  );
}

export function Logo({
  className,
  href = "/",
  compact = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none", className)}
      aria-label="CyberGuard AI home"
    >
      <LogoMark />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-semibold tracking-tight text-ink">
            CyberGuard<span className="text-primary-soft"> AI</span>
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted/80">
            Digital security
          </span>
        </span>
      )}
    </Link>
  );
}
