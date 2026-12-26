"use client";

import * as React from "react";

import { updateProfileAction, type ProfileState } from "@/app/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const initialState: ProfileState = { status: "idle" };

export function ProfileForm({ defaultName, disabled }: { defaultName: string; disabled?: boolean }) {
  const [state, formAction, pending] = React.useActionState(updateProfileAction, initialState);
  const error = state.fieldErrors?.fullName?.[0];

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "success" ? <Alert variant="success">{state.message}</Alert> : null}
      {state.status === "error" && state.message ? <Alert variant="danger">{state.message}</Alert> : null}

      <Field
        id="fullName"
        label="Full name"
        error={error}
        hint={error ? undefined : "Shown on your dashboard and in your profile."}
      >
        <Input
          id="fullName"
          name="fullName"
          defaultValue={defaultName}
          autoComplete="name"
          placeholder="Your name"
          required
          invalid={Boolean(error)}
          disabled={disabled}
        />
      </Field>

      <Button type="submit" disabled={pending || disabled}>
        {pending ? (
          <>
            <Spinner /> Saving
          </>
        ) : (
          "Save changes"
        )}
      </Button>
    </form>
  );
}
