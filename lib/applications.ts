import "server-only";
import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { serverDb } from "@/lib/db";

export type Application = {
  id: string; role: string; name: string; email: string;
  experience: string; resume: string; created_at: string;
};
type HiringEnv = { DB?: D1Database; HIRING_OWNER_EMAIL?: string };

export function hiringEnv(): HiringEnv {
  try {
    return getCloudflareContext().env as HiringEnv;
  } catch {
    return {};
  }
}

export async function saveApplication(row: Application) {
  const { DB } = hiringEnv();
  if (DB) {
    await DB.prepare("INSERT INTO job_applications (id, role, name, email, experience, resume, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING")
      .bind(row.id, row.role, row.name, row.email, row.experience, row.resume, row.created_at).run();
    return;
  }
  const db = serverDb();
  if (!db) throw new Error("Application storage unavailable");
  const { error } = await db.from("job_applications").upsert(row, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw error;
}
