"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, MailCheck } from "lucide-react";

import { signUpAction } from "@/app/actions/auth";
import { initialAuthState } from "@/lib/auth-state";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function SignUpForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = React.useActionState(signUpAction, initialAuthState);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const errors = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div className="animate-fade-up space-y-5 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-success/30 bg-success/10">
          <MailCheck className="size-6 text-success" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Check your inbox</h1>
          <p className="text-[14px] leading-relaxed text-muted">
            We sent a verification link to{" "}
            <span className="font-medium text-ink">{state.email}</span>. Open it to activate your account, then
            sign in.
          </p>
        </div>
        <Alert variant="neutral" className="text-left">
          Nothing in spam? The link can take a minute. You can request another one from the verification page.
        </Alert>
        <div className="grid gap-2">
          <Button asChild>
            <Link href="/login">Go to sign in</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href={`/verify-email?email=${encodeURIComponent(state.email ?? "")}`}>Resend the email</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <h1 className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
          Create your account
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          One private account for every check, with the history that goes with it.
        </p>
      </header>

      {state.status === "error" && state.message ? (
        <Alert variant={configured ? "danger" : "warning"} className="mb-5">
          {state.message}
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-5" noValidate>
        <Field id="fullName" label="Full name" error={errors.fullName?.[0]}>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            placeholder="Mohamed Ahmed"
            required
            invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
          />
        </Field>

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

        <Field
          id="password"
          label="Password"
          error={errors.password?.[0]}
          hint={errors.password ? undefined : "10 characters or more, with at least one number."}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            required
            minLength={10}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
          />
        </Field>

        <PasswordStrength value={password} />

        <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.[0]}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            invalid={Boolean(errors.confirmPassword) || mismatch}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <Checkbox id="acceptTerms" name="acceptTerms" className="mt-0.5" aria-describedby="acceptTerms-hint" />
            <label htmlFor="acceptTerms" id="acceptTerms-hint" className="text-[12.5px] leading-relaxed text-muted">
              I agree to the{" "}
              <Link href="/terms" className="text-accent underline-offset-2 hover:underline">
                terms of use
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" className="text-accent underline-offset-2 hover:underline">
                privacy policy
              </Link>
              .
            </label>
          </div>
          {errors.acceptTerms?.[0] ? (
            <p role="alert" className="text-[12px] text-danger">
              {errors.acceptTerms[0]}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" className="group w-full" disabled={pending}>
          {pending ? (
            <>
              <Spinner /> Creating account
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
