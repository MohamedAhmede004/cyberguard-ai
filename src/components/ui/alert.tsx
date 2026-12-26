import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative flex w-full gap-3 rounded-xl border px-4 py-3 text-[13px] leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        info: "border-accent/25 bg-accent/[0.07] text-ink/90 [&>svg]:text-accent",
        success: "border-success/30 bg-success/[0.08] text-ink/90 [&>svg]:text-success",
        warning: "border-warning/30 bg-warning/[0.08] text-ink/90 [&>svg]:text-warning",
        danger: "border-danger/35 bg-danger/[0.09] text-ink/90 [&>svg]:text-danger",
        neutral: "border-line-strong bg-white/[0.03] text-muted [&>svg]:text-muted",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: ShieldAlert,
  neutral: Info,
} as const;

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  hideIcon?: boolean;
}

export function Alert({ className, variant = "info", hideIcon, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? "info"];
  return (
    <div role="status" className={cn(alertVariants({ variant }), className)} {...props}>
      {hideIcon ? null : <Icon aria-hidden="true" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
