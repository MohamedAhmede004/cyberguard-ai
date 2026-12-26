"use client";

import { cn } from "@/lib/utils";
import { passwordRules, passwordScore } from "@/lib/validation/auth";

const labels = ["Too weak", "Weak", "Fair", "Strong", "Very strong"];
const tones = ["bg-danger", "bg-danger", "bg-warning", "bg-success", "bg-success"];

export function PasswordStrength({ value }: { value: string }) {
  const score = passwordScore(value);

  // Nothing to show before the user starts typing, and no reserved gap.
  if (value.length === 0) return null;

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i < score ? tones[score] : "bg-white/10",
              )}
            />
          ))}
        </div>
        <span className="w-20 text-right text-[11px] font-medium text-muted">{labels[score]}</span>
      </div>
      <ul className="grid gap-1 sm:grid-cols-2">
        {passwordRules.slice(0, 3).map((rule) => {
          const passed = rule.test(value);
          return (
            <li key={rule.id} className="flex items-center gap-1.5 text-[11.5px] text-muted">
              <span
                className={cn(
                  "grid size-3.5 place-items-center rounded-full border text-[8px]",
                  passed ? "border-success/60 bg-success/20 text-success" : "border-white/15 text-transparent",
                )}
                aria-hidden="true"
              >
                ✓
              </span>
              <span className={passed ? "text-ink/70" : undefined}>{rule.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
