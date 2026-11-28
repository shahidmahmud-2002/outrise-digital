"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionDb } from "@/lib/db";
import { addressKey, rateLimit } from "@/lib/security";

const credentials = z.object({ email: z.string().trim().max(254).pipe(z.email()), password: z.string().min(1).max(256) });
export type LoginState = { error?: string };

export async function signIn(_state: LoginState, data: FormData): Promise<LoginState> {
  const parsed = credentials.safeParse({ email: data.get("email"), password: data.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password." };
  const db = await sessionDb();
  if (!db) return { error: "Administrator access is unavailable until Supabase is configured." };
  const ip = addressKey(await headers());
  const [addressAllowed, accountAllowed] = await Promise.all([
    rateLimit("admin-ip", ip, ip === "shared" ? 80 : 25, 900),
    rateLimit("admin-account", parsed.data.email.toLowerCase(), 8, 900),
  ]);
  if (addressAllowed === null || accountAllowed === null) return { error: "Sign-in is temporarily unavailable." };
  if (!addressAllowed || !accountAllowed) return { error: "Too many sign-in attempts. Please try again later." };
  const { data: result, error } = await db.auth.signInWithPassword(parsed.data);
  if (error || !result.user) return { error: "The credentials do not match an administrator account." };
  const { data: profile } = await db.from("profiles").select("role").eq("id", result.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await db.auth.signOut({ scope: "local" });
    return { error: "The credentials do not match an administrator account." };
  }
  redirect("/admin");
}
