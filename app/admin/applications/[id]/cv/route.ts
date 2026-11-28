import { z } from "zod";
import { hiringAccess, hiringEnv } from "@/lib/applications";
import { serverDb } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { siteOwner, admin } = await hiringAccess();
  if (!siteOwner && !admin) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response(null, { status: 404 });
  const { DB, BUCKET } = hiringEnv();
  const key = DB ? await DB.prepare("SELECT cv_key FROM job_applications WHERE id=?").bind(id).first<string>("cv_key")
    : (await admin!.db.from("job_applications").select("cv_key").eq("id",id).maybeSingle()).data?.cv_key;
  if (!key) return new Response(null, { status: 404 });
  const file = DB ? (await BUCKET?.get(key))?.body : (await serverDb()?.storage.from("hiring-cvs").download(key))?.data;
  if (!file) return new Response(null, { status: 404 });
  return new Response(file as BodyInit, { headers: {
    "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `attachment; filename="CV-${id}.${key.split(".").pop()}"`,
  } });
}
