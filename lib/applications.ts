import "server-only";
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { getAdmin } from "@/lib/auth";
import { serverDb } from "@/lib/db";

export type Application = {
  id: string; role: string; name: string; email: string;
  experience: string; resume: string; created_at: string;
  phone: string | null; role_level: string | null; experience_level: string | null;
  expected_salary: string | null; notice_period: string | null; source: string | null; cv_key: string | null;
};
type HiringEnv = { DB?: D1Database; BUCKET?: R2Bucket; HIRING_OWNER_EMAIL?: string };

export function hiringEnv(): HiringEnv {
  try { return getCloudflareContext().env as HiringEnv; }
  catch { return {}; }
}

export async function hiringAccess() {
  const { DB, HIRING_OWNER_EMAIL } = hiringEnv();
  const identity = await headers();
  const siteOwner = DB && HIRING_OWNER_EMAIL && identity.get("oai-authenticated-user-id") &&
    identity.get("oai-authenticated-user-email")?.toLowerCase() === HIRING_OWNER_EMAIL.toLowerCase();
  const admin = siteOwner ? null : await getAdmin();
  return { siteOwner, admin };
}

export async function saveApplication(row: Application, file: File) {
  const { DB, BUCKET } = hiringEnv();
  const key = row.cv_key!;
  if (DB) {
    if (!BUCKET) throw new Error("CV storage unavailable");
    await BUCKET.put(key, await file.arrayBuffer());
    let inserted: Application | null;
    try {
      inserted = await DB.prepare(`INSERT INTO job_applications
        (id,role,name,email,experience,resume,created_at,phone,role_level,experience_level,expected_salary,notice_period,source,cv_key)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING id`)
        .bind(row.id,row.role,row.name,row.email,row.experience,row.resume,row.created_at,row.phone,row.role_level,
          row.experience_level,row.expected_salary,row.notice_period,row.source,key).first<Application>();
    } catch (error) {
      const existing = await DB.prepare("SELECT cv_key FROM job_applications WHERE id=?").bind(row.id).first<Application>();
      if (existing?.cv_key !== key) await BUCKET.delete(key);
      if (!existing) throw error;
      return;
    }
    if (!inserted) await BUCKET.delete(key);
    return;
  }
  const db = serverDb();
  if (!db) throw new Error("Application storage unavailable");
  const bucket = db.storage.from("hiring-cvs");
  const upload = await bucket.upload(key,file,{ contentType: "application/octet-stream" });
  if (upload.error) throw upload.error;
  const { error, data } = await db.from("job_applications").upsert(row, { onConflict: "id", ignoreDuplicates: true }).select("id");
  if (error) {
    const check = await db.from("job_applications").select("cv_key").eq("id",row.id).maybeSingle();
    if (!check.error && check.data?.cv_key !== key) await bucket.remove([key]);
    if (check.error || !check.data) throw error;
  } else if (!data?.length) await bucket.remove([key]);
}
