import { after, NextResponse, type NextRequest } from "next/server";
import { serverDb } from "@/lib/db";
import { requestSchema } from "@/lib/validation";
import { addressKey, rateLimit, readSmallJson, sameOrigin } from "@/lib/security";
import { getSettings, siteOrigin } from "@/lib/site";
import { trackingIds } from "@/lib/tracking-shared";
import { sendConversion } from "@/lib/conversions";
import { notifyLead } from "@/lib/notifications";

function reply(message: string, status: number, fields?: Record<string, string>, retryAfter?: number) {
  return NextResponse.json({ message, fields }, {
    status,
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

const unavailable = "The form is temporarily unavailable. Please try again later.";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply("This form must be submitted from the website.", 403);
  let body: unknown;
  try {
    body = await readSmallJson(request, 16000);
  } catch (error) {
    return reply("The form data is invalid or too large.", error instanceof RangeError ? 413 : 400);
  }
  const input = requestSchema.safeParse(body);
  if (!input.success) return reply("Review the highlighted fields to send your request.", 422,
    Object.fromEntries(input.error.issues.filter(issue => issue.path.length).map(issue => [String(issue.path[0]), issue.message])));
  if (input.data.trap) return reply("We couldn’t send your request. Reload the page and try again.", 400);

  const expectedSource = { audit: "/", contact: "/contact", consultation: "/book-consultation" };
  if (input.data.mode === "service" ? !input.data.source.startsWith("/services/") : input.data.source !== expectedSource[input.data.mode]) {
    return reply("This form was submitted from an invalid page.", 422);
  }

  const db = serverDb();
  if (!db) return reply(unavailable, 503);
  const allowed = await rateLimit("lead", addressKey(request.headers), 8, 900);
  if (allowed === null) return reply(unavailable, 503);
  if (!allowed) return reply("Too many requests. Please try again in a few minutes.", 429, undefined, 900);

  const { request_key: key, preferred_date: date, preferred_time: time, consent, trap, ...stored } = input.data;
  if (!consent || trap) return reply("Please check your consent and try again.", 422);
  const preferred = stored.mode === "consultation" ? new Date(`${date}T${time}:00+06:00`).toISOString() : null;
  const { data: lead, error } = await db.rpc("capture_lead", { p_input: stored, p_request_key: key, p_preferred_at: preferred }).single<{ id: string; created: boolean }>();
  if (error?.code === "22023") return reply("One of the selected services is unavailable. Refresh the page and try again.", 422);
  if (error || !lead) {
    console.error("Lead persistence failed", { code: error?.code });
    return reply(unavailable, 503);
  }
  if (lead.created) {
    const consentCookies = new Map(request.cookies.getAll().map(({ name, value }) => [name, value]));
    after(async () => {
      try {
        const settings = await getSettings();
        const origin = siteOrigin();
        await Promise.all([
          notifyLead(input.data, lead.id, settings.business_name, origin ? `${origin}/admin/leads/${lead.id}` : undefined),
          origin ? sendConversion(trackingIds(settings), name => consentCookies.get(name), lead.id, `${origin}${stored.source}`) : undefined,
        ]);
      } catch {
        console.error("Lead follow-up failed", { id: lead.id });
      }
    });
  }
  return NextResponse.json({ eventId: lead.id }, { status: lead.created ? 201 : 200, headers: { "Cache-Control": "no-store" } });
}
