import "server-only";
import { readConsent, type TrackingIds } from "@/lib/tracking-shared";

type ReadCookie = (name: string) => string | undefined;

function match(value: string | undefined, pattern: RegExp) {
  return value && pattern.test(value) ? value : undefined;
}

export async function sendConversion(ids: TrackingIds, cookie: ReadCookie, id: string, source: string) {
  if (!readConsent(cookie("outrise_consent")).marketing) return;
  const metaToken = process.env.META_CAPI_ACCESS_TOKEN;
  const version = match(process.env.META_GRAPH_API_VERSION, /^v\d{2}\.0$/);
  const tiktokToken = process.env.TIKTOK_EVENTS_API_ACCESS_TOKEN;
  const fbp = match(cookie("_fbp"), /^fb\.\d{1,2}\.\d{10,16}\.\d{3,25}$/);
  const fbc = match(cookie("_fbc"), /^fb\.\d{1,2}\.\d{10,16}\.[\w-]{8,450}$/);
  const ttp = match(cookie("_ttp"), /^[\w.-]{10,200}$/);
  const time = Math.floor(Date.now() / 1000);
  const requests: Promise<Response>[] = [];
  if (ids.meta && metaToken && version && (fbp || fbc)) {
    requests.push(fetch(`https://graph.facebook.com/${version}/${ids.meta}/events`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${metaToken}` },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ data: [{ event_name: "Lead", event_time: time, event_id: id, action_source: "website", event_source_url: source, user_data: { fbp, fbc } }] }),
    }));
  }
  if (ids.tiktok && tiktokToken && ttp) {
    requests.push(fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST", headers: { "Content-Type": "application/json", "Access-Token": tiktokToken },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ event_source: "web", event_source_id: ids.tiktok, data: [{ event: "SubmitForm", event_time: time, event_id: id, user: { ttp }, page: { url: source } }] }),
    }));
  }
  const results = await Promise.allSettled(requests);
  if (results.some(result => result.status === "rejected" || !result.value.ok)) console.error("Server conversion delivery failed", { id });
}
