import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { serverDb } from "@/lib/db";
import { siteOrigin } from "@/lib/site";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || ["cross-site", "same-site"].includes(request.headers.get("sec-fetch-site") ?? "")) return false;
  try {
    const source = new URL(origin);
    if (source.origin !== origin || !/^https?:$/.test(source.protocol)) return false;
    if (source.origin === siteOrigin() || source.origin === new URL(request.url).origin) return true;
    return request.headers.get("sec-fetch-site") === "same-origin" && source.host === request.headers.get("host");
  } catch {
    return false;
  }
}

export function addressKey(headers: Pick<Headers, "get">) {
  const trusted = process.env.TRUST_PROXY_IP_HEADER;
  const header = process.env.VERCEL ? "x-vercel-forwarded-for" : trusted;
  const candidate = header ? headers.get(header)?.split(",")[0]?.trim() : undefined;
  return candidate && isIP(candidate) ? candidate : "shared";
}

export async function rateLimit(scope: string, key: string, limit: number, windowSeconds: number) {
  const db = serverDb();
  const secret = process.env.RATE_LIMIT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!db || !secret) return null;
  const hash = createHmac("sha256", secret).update(`${scope}:\0${key}`).digest("hex");
  const { data, error } = await db.rpc("consume_rate_limit", {
    p_key: hash, p_max: limit, p_window_seconds: windowSeconds,
  });
  return error ? null : data === true;
}

export async function readSmallJson(request: Request, maxBytes: number): Promise<unknown> {
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  const reader = request.body?.getReader();
  if (type !== "application/json" || !reader) throw new TypeError("Expected JSON");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) throw new RangeError("Request body is too large");
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
