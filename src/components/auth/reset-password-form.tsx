"use client";

import * as React from "react";
import Link from "next/link";

import { updatePasswordAction } from "@/app/actions/auth";
import { initialAuthState } from "@/lib/auth-state";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = React.useActionState(updatePasswordAction, initialAuthState);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const errors = state.fieldErrors ?? {};

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
          Choose a new password
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          You are signed in from the reset link. Pick a password you have not used on this account before.
        </p>
      </header>

      {state.status === "error" && state.message ? (
        <Alert variant={configured ? "danger" : "warning"} className="mb-5">
          {state.message}
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-5" noValidate>
        <Field
          id="password"
          label="New password"
          error={errors.password?.[0]}
          hint={errors.password ? undefined : "10 characters or more, with at least one number."}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="New password"
            required
            minLength={10}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
          />
        </Field>

        <PasswordStrength value={password} />

        <Field id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.[0]}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat the new password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            invalid={Boolean(errors.confirmPassword) || mismatch}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Spinner /> Updating password
            </>
          ) : (
            "Update password"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
