import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { sessionDb } from "@/lib/db";

export const getAdmin = cache(async () => {
  const db = await sessionDb();
  if (!db) return null;
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) return null;
  const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return profile?.role === "admin" ? { db, user } : null;
});

export async function requireAdmin() {
  const session = await getAdmin();
  if (!session) redirect("/admin/login");
  return session;
}
