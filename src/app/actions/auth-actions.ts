"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  signUpSchema,
  signInSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/security/auth-validation";
import { checkRateLimit } from "@/lib/security/rate-limit";

async function getClientKey(prefix: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return `${prefix}:${ip}`;
}

async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export async function signUpAction(rawData: unknown) {
  if (!checkRateLimit(await getClientKey("signup"), 10, 60_000)) {
    return { ok: false, error: "Too many attempts. Please wait 1 minute." };
  }
  const parsed = signUpSchema.safeParse(rawData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { player_name, efootball_user_id, device_name, email, password } = parsed.data;
  const supabase = await createServerSupabase();
  const origin = await getOrigin();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/app`,
      data: { player_name, efootball_user_id, device_name },
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("rate limit") || msg.includes("too many")) {
      return { ok: false, error: "Too many signups right now. Please try again in a few minutes." };
    }
    if (msg.includes("already registered") || msg.includes("already exists")) {
      return { ok: false, error: "This Gmail is already registered. Please Sign In instead." };
    }
    if (msg.includes("database error")) {
      return { ok: false, error: "This eFootball User ID is already registered by another player." };
    }
    return { ok: false, error: error.message || "Registration failed. Please try again." };
  }

  return {
    ok: true,
    message: data.session
      ? "Account created! Tap Sign In to enter the stadium."
      : "Account created! Check your Gmail inbox to verify and Sign In.",
  };
}

export async function signInAction(rawData: unknown) {
  if (!checkRateLimit(await getClientKey("signin"), 15, 60_000)) {
    return { ok: false, error: "Too many login attempts. Please wait 1 minute." };
  }
  const parsed = signInSchema.safeParse(rawData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid credentials" };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("not confirmed")) {
      return { ok: false, error: "Please verify your Gmail first, or contact Admin." };
    }
    return { ok: false, error: "Invalid Gmail or password." };
  }

  return { ok: true };
}

export async function forgotPasswordAction(rawData: unknown) {
  if (!checkRateLimit(await getClientKey("forgot"), 5, 60_000)) {
    return { ok: false, error: "Too many requests. Please wait 1 minute." };
  }
  const parsed = forgotPasswordSchema.safeParse(rawData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid Gmail" };
  }

  const supabase = await createServerSupabase();
  const origin = await getOrigin();

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
  });

  return {
    ok: true,
    message: "If this Gmail is registered, a password reset link has been sent.",
  };
}

export async function resetPasswordAction(rawData: unknown) {
  const parsed = resetPasswordSchema.safeParse(rawData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid password" };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Reset session expired. Request a new link." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: "Could not update password." };

  return { ok: true };
}

export async function signOutAction() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
