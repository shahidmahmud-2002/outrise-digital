import { getAdmin } from "@/lib/auth";
import { leadFilters, leadSearch } from "@/lib/admin-leads";

const columns = [
  "id", "created_at", "status", "full_name", "business_name", "email", "phone", "website_url", "facebook_url",
  "industry", "services", "budget", "challenge", "message", "notes", "kind", "source", "consent_at",
];

function csv(value: unknown) {
  let text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+\-@\t\r\n]/u.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const admin = await getAdmin();
  if (!admin) return new Response("Administrator sign-in required.", { status: 401, headers: { "Cache-Control": "no-store" } });
  if (["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")) {
    return new Response("Open the export from the admin dashboard.", { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  const { q, status } = leadFilters(new URL(request.url).searchParams);
  const db = admin.db;
  const encoder = new TextEncoder();
  let offset = 0;
  let done = false;
  const size = 500;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(encoder.encode("\uFEFF" + columns.join(",") + "\r\n")); },
    async pull(controller) {
      if (done) {
        controller.close();
        return;
      }
      let query = db.from("leads").select(columns.join(","));
      if (status) query = query.eq("status", status);
      if (q) query = query.or(leadSearch(q));
      const { data, error } = await query.order("created_at", { ascending: false }).order("id").range(offset, offset + size - 1);
      if (error) {
        controller.error(new Error("Lead export could not be completed."));
        return;
      }
      const records = (data ?? []) as unknown as Record<string, unknown>[];
      offset += records.length;
      done = records.length < size;
      controller.enqueue(encoder.encode(records.map(record => columns.map(column => csv(record[column])).join(",") + "\r\n").join("")));
    },
    cancel() { done = true; },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="outrise-leads.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
