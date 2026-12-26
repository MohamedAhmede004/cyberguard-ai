import { z } from "zod";

/**
 * Password rules, applied identically on the client (live hints) and on the
 * server (authoritative check inside the server action).
 * 10+ characters and mixed letters/numbers is the current NIST-friendly floor
 * for a service that will hold someone's security history.
 */
export const passwordRules = [
  { id: "length", label: "At least 10 characters", test: (v: string) => v.length >= 10 },
  { id: "letter", label: "One letter", test: (v: string) => /[a-zA-Z]/.test(v) },
  { id: "number", label: "One number", test: (v: string) => /[0-9]/.test(v) },
  { id: "symbol", label: "A symbol makes it stronger (optional)", test: (v: string) => /[^a-zA-Z0-9]/.test(v) },
] as const;

export function passwordScore(value: string) {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 10) score++;
  if (value.length >= 14) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^a-zA-Z0-9]/.test(value)) score++;
  return Math.min(score, 4);
}

const email = z
  .string({ required_error: "Enter your email address." })
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "That email address is too long.")
  .email("That does not look like a valid email address.")
  .transform((value) => value.toLowerCase());

const password = z
  .string({ required_error: "Enter a password." })
  .min(10, "Use at least 10 characters.")
  .max(72, "Use 72 characters or fewer.")
  .regex(/[a-zA-Z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const signUpSchema = z
  .object({
    fullName: z
      .string({ required_error: "Enter your full name." })
      .trim()
      .min(2, "Enter your full name.")
      .max(80, "Keep your name under 80 characters.")
      .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u, "Use letters, spaces, hyphens and apostrophes only."),
    email,
    password,
    confirmPassword: z.string({ required_error: "Confirm your password." }),
    acceptTerms: z
      .union([z.literal("on"), z.literal("true"), z.boolean()])
      .optional()
      .refine((value) => value === "on" || value === "true" || value === true, {
        message: "Please accept the terms to create an account.",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Both passwords must match.",
  });

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: "Enter your password." }).min(1, "Enter your password."),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string({ required_error: "Confirm your new password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Both passwords must match.",
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type FieldErrors = Record<string, string[] | undefined>;

export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const flattened = error.flatten();
  return flattened.fieldErrors as FieldErrors;
}
