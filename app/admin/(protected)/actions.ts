"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { bookingStatuses, statuses } from "@/lib/content";
import { categorySchema, faqSchema, imageField, parseSettings, postSchema, revisionSchema, seoSchema, serviceSchema, uuidSchema } from "@/lib/admin-inputs";
import { shortText } from "@/lib/validation";

export type AdminState = { ok?: boolean; message?: string };
const invalid = { ok: false, message: "Check the required fields, lengths, and formatting." };
const missing = { ok: false, message: "This record has changed or been removed. Refresh the page before saving." };
const lineList = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
function value(form: FormData, key: string) {
  const raw = form.get(key);
  return typeof raw === "string" ? raw.trim() : "";
}
function checked(form: FormData, name: string) { return form.get(name) === "on"; }
function revision(form: FormData) {
  return revisionSchema.safeParse(value(form, "revision"));
}
function failures(error: { code?: string } | null) {
  if (!error) return null;
  if (error.code === "23505") return { ok: false, message: "That slug, path, or appointment time is already in use." };
  if (error.code === "22023") return { ok: false, message: "Choose a future appointment time." };
  return { ok: false, message: "We couldn’t save the change. Please try again." };
}

function refreshContent() {
  revalidateTag("public-content", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

export async function logout() {
  const { db } = await requireAdmin();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function saveLead(id: string, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const edit = z.object({ id: uuidSchema, status: z.enum(statuses), notes: shortText(6000, 0), revision: revisionSchema }).safeParse({
    id, status: value(form, "status"), notes: value(form, "notes"), revision: value(form, "revision"),
  });
  if (!edit.success) return invalid;
  const result = await db.from("leads").update({ status: edit.data.status, notes: edit.data.notes }).eq("id", id).eq("updated_at", edit.data.revision).select("id").maybeSingle();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Lead updated." };
}

export async function deleteLead(id: string, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const expected = revision(form);
  if (!uuidSchema.safeParse(id).success || !expected.success || !checked(form, "confirm_delete")) return invalid;
  const result = await db.from("leads").delete().eq("id", id).eq("updated_at", expected.data).select("id").maybeSingle();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  revalidatePath("/admin", "layout");
  redirect("/admin/leads");
}

export async function saveConsultation(id: string, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const input = z.object({ id: uuidSchema, notes: shortText(6000, 0), status: z.enum(bookingStatuses), revision: revisionSchema }).safeParse({
    id, notes: value(form, "notes"), status: value(form, "status"), revision: value(form, "revision"),
  });
  if (!input.success) return invalid;
  const date = value(form, "scheduled_date");
  const time = value(form, "scheduled_time");
  const stamp = `${date}T${time}:00+06:00`;
  const required = ["Approved", "Rescheduled", "Completed"].includes(input.data.status);
  if (required && (!z.iso.date().safeParse(date).success || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || Number.isNaN(Date.parse(stamp)))) return { message: "Enter a valid scheduled date and time." };
  const { data, error } = await db.rpc("update_consultation", { p_id: id, p_status: input.data.status, p_scheduled_at: required ? new Date(stamp).toISOString() : null, p_notes: input.data.notes, p_expected: input.data.revision });
  if (error) return failures(error)!;
  if (!data) return missing;
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Consultation updated." };
}

export async function saveService(existing: string | null, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const pairs = (name: string, first: string, second: string) => lineList(value(form, name)).map(line => {
    const at = line.indexOf("|");
    return { [first]: at < 0 ? line : line.slice(0, at), [second]: at < 0 ? "" : line.slice(at + 1) };
  });
  const parsed = serviceSchema.safeParse({
    slug: existing ?? value(form, "slug"), published: checked(form, "published"), sort_order: value(form, "sort_order"),
    data: {
      title: value(form, "title"), group: value(form, "group"), short: value(form, "short"), headline: value(form, "headline"),
      intro: value(form, "intro"), problemTitle: value(form, "problemTitle"), problem: value(form, "problem"),
      capabilities: lineList(value(form, "capabilities")), workflow: pairs("workflow", "title", "text"), benefits: lineList(value(form, "benefits")),
      tools: lineList(value(form, "tools")), faqs: pairs("faqs", "question", "answer"), related: lineList(value(form, "related")),
    },
  });
  if (!parsed.success || parsed.data.slug === "new") return invalid;
  const expected = revision(form);
  if (existing && !expected.success) return missing;
  const query = db.from("services");
  const result = existing && expected.success
    ? await query.update(parsed.data).eq("slug", existing).eq("updated_at", expected.data).select("slug").maybeSingle()
    : await query.insert(parsed.data).select("slug").single();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  if (!existing) redirect(`/admin/services/${result.data.slug}`);
  return { ok: true, message: "Service saved." };
}

export async function savePost(id: string | null, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  if (id && !uuidSchema.safeParse(id).success) return invalid;
  const parsed = postSchema.safeParse({
    title: value(form, "title"), slug: value(form, "slug"), excerpt: value(form, "excerpt"), body: value(form, "body"),
    category_id: value(form, "category_id") || null, cover_url: value(form, "cover_url"), cover_alt: value(form, "cover_alt"), published: checked(form, "published"),
  });
  if (!parsed.success) return invalid;
  const expected = revision(form);
  if (id && !expected.success) return missing;
  const old = id ? await db.from("blog_posts").select("published,published_at").eq("id", id).maybeSingle() : null;
  if (old?.error) return failures(old.error)!;
  if (id && !old?.data) return missing;
  const published_at = parsed.data.published ? (old?.data?.published ? old.data.published_at : new Date().toISOString()) : null;
  const row = { ...parsed.data, published_at };
  const table = db.from("blog_posts");
  const result = id && expected.success
    ? await table.update(row).eq("id", id).eq("updated_at", expected.data).select("id").maybeSingle()
    : await table.insert(row).select("id").single();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  if (!id) redirect(`/admin/blog/${result.data.id}`);
  return { ok: true, message: "Article saved." };
}

export async function saveCategory(id: string | null, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const parsed = categorySchema.safeParse({ slug: value(form, "slug"), name: value(form, "name") });
  const expected = revision(form);
  if (!parsed.success || (id && (!uuidSchema.safeParse(id).success || !expected.success))) return invalid;
  const table = db.from("blog_categories");
  const result = id && expected.success ? await table.update(parsed.data).eq("id", id).eq("updated_at", expected.data).select("id").maybeSingle() : await table.insert(parsed.data).select("id").single();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  if (!id) redirect("/admin/categories");
  return { ok: true, message: "Category saved." };
}

export async function saveFaq(id: string | null, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const parsed = faqSchema.safeParse({ question: value(form, "question"), answer: value(form, "answer"), sort_order: value(form, "sort_order"), published: checked(form, "published") });
  const expected = revision(form);
  if (!parsed.success || (id && (!uuidSchema.safeParse(id).success || !expected.success))) return invalid;
  const table = db.from("faqs");
  const result = id && expected.success ? await table.update(parsed.data).eq("id", id).eq("updated_at", expected.data).select("id").maybeSingle() : await table.insert(parsed.data).select("id").single();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  if (!id) redirect("/admin/faqs");
  return { ok: true, message: "FAQ saved." };
}

export async function saveSettings(kind: "homepage" | "founder" | "settings", _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const parsed = parseSettings(kind, form);
  if ("error" in parsed) return { message: parsed.error };
  const expected = revision(form);
  if (!expected.success) return missing;
  const { data: prior, error } = await db.from("site_settings").select("data").eq("id", "site").eq("updated_at", expected.data).maybeSingle();
  if (error) return failures(error)!;
  if (!prior) return missing;
  const result = await db.from("site_settings").update({ data: { ...prior.data, ...parsed.values } }).eq("id", "site").eq("updated_at", expected.data).select("id").maybeSingle();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  return { ok: true, message: "Settings saved." };
}

export async function saveSeo(existing: string | null, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const parsed = seoSchema.safeParse({
    path: existing ?? value(form, "path"), title: value(form, "title"), description: value(form, "description"),
    social_image: value(form, "social_image"), no_index: checked(form, "no_index"),
  });
  const expected = revision(form);
  if (!parsed.success || (existing && !expected.success)) return invalid;
  const table = db.from("seo_metadata");
  const result = existing && expected.success ? await table.update(parsed.data).eq("path", existing).eq("updated_at", expected.data).select("path").maybeSingle() : await table.insert(parsed.data).select("path").single();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  refreshContent();
  if (!existing) redirect("/admin/seo");
  return { ok: true, message: "Metadata saved." };
}

const mimeTypes = {
  "image/png": { ext: "png", matches: (buffer: Uint8Array) => [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => buffer[i] === byte) },
  "image/jpeg": { ext: "jpg", matches: (buffer: Uint8Array) => buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255 },
  "image/webp": { ext: "webp", matches: (buffer: Uint8Array) => new TextDecoder().decode(buffer.slice(0, 4)) === "RIFF" && new TextDecoder().decode(buffer.slice(8, 12)) === "WEBP" },
  "image/avif": { ext: "avif", matches: (buffer: Uint8Array) => /^(?:ftypavif|ftypavis)$/.test(new TextDecoder().decode(buffer.slice(4, 12))) },
};
const assetSchema = z.object({ label: shortText(120), alt: shortText(200, 0) });

export async function uploadMedia(_prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const file = form.get("image");
  const input = assetSchema.safeParse({ label: value(form, "label"), alt: value(form, "alt") });
  if (!(file instanceof File) || !input.success || file.size < 12 || file.size > 5 * 1024 * 1024) return { message: "Choose an image file up to 5 MB and enter a label." };
  const format = Object.hasOwn(mimeTypes, file.type) ? mimeTypes[file.type as keyof typeof mimeTypes] : undefined;
  if (!format?.matches(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) return { message: "Upload a valid PNG, JPEG, WebP, or AVIF image." };
  const path = `${crypto.randomUUID()}.${format.ext}`;
  const bucket = db.storage.from("site-media");
  const uploaded = await bucket.upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
  if (uploaded.error) return { message: "The image could not be uploaded." };
  const { error } = await db.from("media_assets").insert({ ...input.data, storage_path: path, bytes: file.size, mime_type: file.type });
  if (error) {
    await bucket.remove([path]);
    return failures(error)!;
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?uploaded=1");
}

export async function saveMedia(id: string, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const expected = revision(form);
  const parsed = assetSchema.safeParse({ label: value(form, "label"), alt: value(form, "alt") });
  if (!uuidSchema.safeParse(id).success || !parsed.success || !expected.success) return invalid;
  const result = await db.from("media_assets").update(parsed.data).eq("id", id).eq("updated_at", expected.data).select("id").maybeSingle();
  if (result.error) return failures(result.error)!;
  if (!result.data) return missing;
  revalidatePath("/admin/media");
  return { ok: true, message: "Image details saved." };
}

export async function deleteMedia(id: string, _prior: AdminState, form: FormData): Promise<AdminState> {
  const { db } = await requireAdmin();
  const expected = revision(form);
  if (!uuidSchema.safeParse(id).success || !expected.success || !checked(form, "confirm_delete")) return invalid;
  const record = await db.from("media_assets").select("storage_path").eq("id", id).eq("updated_at", expected.data).maybeSingle();
  if (record.error) return failures(record.error)!;
  if (!record.data) return missing;
  const bucket = db.storage.from("site-media");
  const url = bucket.getPublicUrl(record.data.storage_path).data.publicUrl;
  if (!imageField.safeParse(url).success) return invalid;
  const [site, posts, metadata] = await Promise.all([
    db.from("site_settings").select("data").eq("id", "site").maybeSingle(),
    db.from("blog_posts").select("id").eq("cover_url", url).limit(1),
    db.from("seo_metadata").select("path").eq("social_image", url).limit(1),
  ]);
  if (site.error || posts.error || metadata.error) return { message: "Couldn’t check whether this image is in use." };
  if (Object.values(site.data?.data ?? {}).includes(url) || posts.data?.length || metadata.data?.length) return { message: "This image is in use. Update the page or setting that uses it first." };
  const removed = await bucket.remove([record.data.storage_path]);
  if (removed.error) return { message: "The image could not be removed from storage." };
  const dropped = await db.from("media_assets").delete().eq("id", id);
  if (dropped.error) return failures(dropped.error)!;
  revalidatePath("/admin/media");
  redirect("/admin/media");
}
