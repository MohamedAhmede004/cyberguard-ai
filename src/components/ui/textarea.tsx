import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, invalid, ...props }, ref) => (
  <textarea
    ref={ref}
    aria-invalid={invalid || undefined}
    className={cn(
      "flex w-full rounded-xl border border-line-strong bg-surface/70 px-3.5 py-3 text-[14px] leading-relaxed text-ink shadow-inner shadow-black/20 transition-colors",
      "placeholder:text-muted/60 hover:border-white/20 focus:border-primary/70 focus:outline-none focus:ring-4 focus:ring-primary/15",
      invalid && "border-danger/70",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
