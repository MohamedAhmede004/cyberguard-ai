"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";

import { requestPasswordResetAction } from "@/app/actions/auth";
import { initialAuthState } from "@/lib/auth-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = React.useActionState(requestPasswordResetAction, initialAuthState);
  const errors = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div className="animate-fade-up space-y-5 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-accent/30 bg-accent/10">
          <MailCheck className="size-6 text-accent" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Check your email</h1>
          <p className="text-[14px] leading-relaxed text-muted">{state.message}</p>
        </div>
        <Button asChild variant="secondary" className="w-full">
          <Link href="/login">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">Reset your password</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Enter the email you signed up with and we will send a link to set a new password.
        </p>
      </header>

      {state.status === "error" && state.message ? (
        <Alert variant={configured ? "danger" : "warning"} className="mb-5">
          {state.message}
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-5" noValidate>
        <Field id="email" label="Email address" error={errors.email?.[0]}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Spinner /> Sending link
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-accent underline-offset-2 hover:underline">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
