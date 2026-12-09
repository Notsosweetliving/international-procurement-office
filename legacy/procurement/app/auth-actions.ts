"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { serverLog } from "@/lib/monitoring/logger";
import { safeReturnPath } from "@/lib/auth/return-path";
import { validRegistrationInput, registrationErrorMessage } from "@/lib/auth/registration";
import { demoMode } from "@/lib/opportunities/demo";
export type AuthState = { error?: string; message?: string };
export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const db = await createClient();
  if (!db) return { error: "Supabase is not configured for this environment." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = safeReturnPath(form.get("next"));
  if (!email || password.length < 6)
    return {
      error: "Enter a valid email and a password of at least 6 characters.",
    };
  try {
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      serverLog("warn", "auth_sign_in_rejected", { error: error.message });
      return { error: "Email or password is incorrect." };
    }
  } catch (error) {
    serverLog("error", "auth_sign_in_failed", {
      error: error instanceof Error ? error.message : "Unknown auth error",
    });
    return { error: "Sign in is temporarily unavailable. Please try again." };
  }
  redirect(next);
}
export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  if (demoMode()) return { error: "Account creation is paused during the demonstration preview." };
  const db = await createClient();
  if (!db) return { error: "Supabase is not configured for this environment." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const marketingOptIn = form.get("marketingOptIn") === "true";
  const next = safeReturnPath(form.get("next"));
  if (!validRegistrationInput(email, password))
    return {
      error: "Enter a valid email and a password of 8 to 128 characters.",
    };
  let signup;
  try {
    signup = await db.auth.signUp({
      email,
      password,
      options: { data: { marketing_opt_in: marketingOptIn } },
    });
  } catch (error) {
    serverLog("error", "auth_sign_up_failed", {
      error: error instanceof Error ? error.message : "Unknown auth error",
    });
    return {
      error: "Account creation is temporarily unavailable. Please try again.",
    };
  }
  const { data, error } = signup;
  if (error) return { error: registrationErrorMessage(error) };
  if (data.session) redirect(next === "/dashboard" ? "/onboarding" : next);
  return { message: "Check your email to confirm your account, then sign in." };
}
export async function signOut() {
  const db = await createClient();
  if (db) {
    try {
      await db.auth.signOut();
    } catch (error) {
      serverLog("warn", "auth_sign_out_failed", {
        error: error instanceof Error ? error.message : "Unknown auth error",
      });
    }
  }
  redirect("/");
}
