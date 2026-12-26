"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { signInAction } from "@/app/actions/auth";
import { initialAuthState } from "@/lib/auth-state";
import { PasswordInput } from "@/components/auth/password-input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type Notice = { variant: "success" | "info" | "warning" | "danger"; message: string };

export function LoginForm({
  configured,
  next,
  notices = [],
}: {
  configured: boolean;
  next?: string;
  notices?: Notice[];
}) {
  const [state, formAction, pending] = React.useActionState(signInAction, initialAuthState);
  const errors = state.fieldErrors ?? {};

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">Welcome back</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Sign in to see your checks, your history and your security overview.
        </p>
      </header>

      <div className="space-y-3">
        {notices.map((notice) => (
          <Alert key={notice.message} variant={notice.variant}>
            {notice.message}
          </Alert>
        ))}
        {state.status === "error" && state.message ? (
          <Alert variant={configured ? "danger" : "warning"}>{state.message}</Alert>
        ) : null}
      </div>

      <form action={formAction} className="mt-5 space-y-5" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}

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

        <Field id="password" label="Password" error={errors.password?.[0]}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            required
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
        </Field>

        <div className="flex items-center justify-between">
          <Link href="/forgot-password" className="text-[12.5px] text-accent underline-offset-2 hover:underline">
            Forgot your password?
          </Link>
          <Link href="/verify-email" className="text-[12.5px] text-muted transition-colors hover:text-ink">
            Resend verification
          </Link>
        </div>

        <Button type="submit" size="lg" className="group w-full" disabled={pending}>
          {pending ? (
            <>
              <Spinner /> Signing in
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        New to CyberGuard AI?{" "}
        <Link href="/signup" className="font-medium text-accent underline-offset-2 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
