"use client";

import * as React from "react";

import { resendVerificationAction } from "@/app/actions/auth";
import { initialAuthState } from "@/lib/auth-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function ResendVerificationForm({ configured, email = "" }: { configured: boolean; email?: string }) {
  const [state, formAction, pending] = React.useActionState(resendVerificationAction, initialAuthState);

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
          Verify your email
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Your account needs a confirmed email before you can sign in. Enter it here to get a fresh link.
        </p>
      </header>

      <div className="space-y-3">
        {state.status === "success" ? <Alert variant="success">{state.message}</Alert> : null}
        {state.status === "error" && state.message ? (
          <Alert variant={configured ? "danger" : "warning"}>{state.message}</Alert>
        ) : null}
      </div>

      <form action={formAction} className="mt-5 space-y-5" noValidate>
        <Field id="email" label="Email address">
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={email}
            required
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Spinner /> Sending
            </>
          ) : (
            "Send verification email"
          )}
        </Button>
      </form>
    </div>
  );
}
