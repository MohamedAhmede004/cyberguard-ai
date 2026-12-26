import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", invalid, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex h-11 w-full rounded-xl border border-line-strong bg-surface/70 px-3.5 py-2 text-[15px] text-ink shadow-inner shadow-black/20 transition-colors",
          "placeholder:text-muted/60",
          "hover:border-white/20",
          "focus:border-primary/70 focus:outline-none focus:ring-4 focus:ring-primary/15",
          "disabled:cursor-not-allowed disabled:opacity-60",
          invalid && "border-danger/70 focus:border-danger focus:ring-danger/20",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
