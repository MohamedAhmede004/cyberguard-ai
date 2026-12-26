import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[2.35rem]">
        {title}
      </h2>
      {body ? <p className="mt-4 text-[15px] leading-relaxed text-muted">{body}</p> : null}
    </div>
  );
}
