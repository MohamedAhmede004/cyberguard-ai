/** Shared shape for auth server-action results. Kept out of the "use server"
 * module because such a file may only export async functions. */
export type AuthState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Email to show on a "check your inbox" success screen. */
  email?: string;
};

export const initialAuthState: AuthState = { status: "idle" };
