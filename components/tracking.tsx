"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { consentCookie, readConsent, encodeConsent, defaultConsent, type TrackingIds } from "@/lib/tracking-shared";

type BrowserTag = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[][]; loaded?: boolean; version?: string; push?: BrowserTag };
type EventData = Record<string, string | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: BrowserTag;
    _fbq?: BrowserTag;
    TiktokAnalyticsObject?: string;
    ttq?: unknown[] & {
      methods?: string[];
      track?: (...args: unknown[]) => void;
      page?: (...args: unknown[]) => void;
      revokeConsent?: () => void;
      grantConsent?: () => void;
    };
  }
}

let activeIds: TrackingIds | undefined;
const observed = new Set<string>();

export function cookie(name: string) {
  return document.cookie.split("; ").find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

function loadScript(id: string, src: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.append(script);
}

function startTags(ids: TrackingIds) {
  const consent = readConsent(cookie(consentCookie));
  window.dataLayer ??= [];
  window.gtag ??= function () {
    // Google expects this command queue to contain Arguments objects.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("consent", "update", {
    analytics_storage: consent.analytics ? "granted" : "denied",
    ad_storage: consent.marketing ? "granted" : "denied",
    ad_user_data: consent.marketing ? "granted" : "denied",
    ad_personalization: consent.marketing ? "granted" : "denied",
  });
  const googleId = (consent.analytics && ids.ga4) || (consent.marketing && ids.google);
  if (googleId) {
    if (!document.getElementById("outrise-google")) window.gtag("js", new Date());
    loadScript("outrise-google", `https://www.googletagmanager.com/gtag/js?id=${googleId}`);
    if (consent.analytics && ids.ga4) window.gtag("config", ids.ga4, { send_page_view: false, allow_google_signals: consent.marketing });
    if (consent.marketing && ids.google) window.gtag("config", ids.google, { send_page_view: false });
  }
  if (ids.gtm && (consent.analytics || consent.marketing)) {
    if (!document.getElementById("outrise-gtm")) window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    loadScript("outrise-gtm", `https://www.googletagmanager.com/gtm.js?id=${ids.gtm}`);
  }
  if (!consent.marketing) {
    window.fbq?.("consent", "revoke");
    window.ttq?.revokeConsent?.();
    return;
  }
  if (ids.meta && !window.fbq) {
    const fbq: BrowserTag = (...args) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue?.push(args);
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = window._fbq = fbq;
    fbq("init", ids.meta);
    loadScript("outrise-meta", "https://connect.facebook.net/en_US/fbevents.js");
  }
  window.fbq?.("consent", "grant");
  if (ids.tiktok && !window.ttq) {
    window.TiktokAnalyticsObject = "ttq";
    const queue: NonNullable<Window["ttq"]> = [];
    queue.methods = ["page", "track", "ready", "revokeConsent", "grantConsent"];
    const install = (method: string) => Object.assign(queue, { [method]: (...args: unknown[]) => queue.push([method, ...args]) });
    queue.methods.forEach(install);
    Object.assign(queue, {
      _i: { [ids.tiktok]: [] },
      _t: { [ids.tiktok]: Date.now() },
      _o: { [ids.tiktok]: {} },
      _u: "https://analytics.tiktok.com/i18n/pixel/events.js",
    });
    window.ttq = queue;
    loadScript("outrise-tiktok", `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${ids.tiktok}&lib=ttq`);
  }
  window.ttq?.grantConsent?.();
}

export function track(name: string, data: EventData = {}) {
  const ids = activeIds;
  if (!ids) return;
  const { analytics, marketing } = readConsent(cookie(consentCookie));
  if (!analytics && !marketing) return;
  const event = `outrise_${name}`;
  if (ids.gtm) window.dataLayer?.push({ event, analytics_consent: analytics, marketing_consent: marketing, ...data });
  if (analytics && ids.ga4) window.gtag?.("event", name === "page_view" ? "page_view" : event, { ...data, page_location: location.origin + location.pathname, send_to: ids.ga4 });
  if (!marketing) return;
  if (name === "page_view") {
    if (ids.meta) window.fbq?.("trackSingle", ids.meta, "PageView");
    if (ids.tiktok) window.ttq?.page?.();
  }
  if ((name === "lead_submitted" || name === "consultation_requested") && typeof data.event_id === "string") {
    if (ids.meta) window.fbq?.("trackSingle", ids.meta, "Lead", {}, { eventID: data.event_id });
    if (ids.tiktok) window.ttq?.track?.("SubmitForm", {}, { event_id: data.event_id });
    if (ids.google && ids.googleLabel) window.gtag?.("event", "conversion", { send_to: `${ids.google}/${ids.googleLabel}`, transaction_id: data.event_id });
  }
}

function recordPage(path: string) {
  if (observed.has(path)) return;
  if (!readConsent(cookie(consentCookie)).analytics && !readConsent(cookie(consentCookie)).marketing) return;
  observed.add(path);
  track("page_view", { page_path: path });
  if (/^\/services\/[^/]+$/.test(path)) track("service_view", { page_path: path });
}

export function Tracking({ ids }: { ids: TrackingIds }) {
  const path = usePathname();
  const configured = Boolean(ids.gtm || ids.ga4 || ids.meta || ids.google || ids.tiktok);
  const [show, setShow] = useState(false);
  const [everSet, setEverSet] = useState(false);
  const [draft, setDraft] = useState(defaultConsent);
  useEffect(() => {
    if (!configured) return;
    activeIds = ids;
    startTags(ids);
  }, [configured, ids]);

  useEffect(() => {
    if (!configured) return;
    observed.clear();
    recordPage(path);
  }, [configured, path]);

  useEffect(() => {
    if (!configured) return;
    const open = () => {
      const current = cookie(consentCookie);
      setDraft(readConsent(current));
      setEverSet(Boolean(current));
      setShow(true);
    };
    const schedule = window.setTimeout(() => {
      if (!cookie(consentCookie)) open();
      else setEverSet(true);
    }, 450);
    document.addEventListener("outrise-privacy", open);
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("[data-event]");
      const name = element?.dataset.event;
      if (!name) return;
      const href = element.getAttribute("href") || "";
      track(name, { page_path: location.pathname, ...(href.startsWith("/") ? { destination: href.split("?")[0] } : {}) });
    };
    document.addEventListener("click", handleClick);
    return () => {
      window.clearTimeout(schedule);
      document.removeEventListener("outrise-privacy", open);
      document.removeEventListener("click", handleClick);
    };
  }, [configured]);

  function save(value: typeof defaultConsent) {
    const previous = readConsent(cookie(consentCookie));
    document.cookie = `${consentCookie}=${encodeConsent(value)}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    setShow(false);
    setEverSet(true);
    if ((previous.analytics && !value.analytics) || (previous.marketing && !value.marketing)) {
      location.reload();
      return;
    }
    startTags(ids);
    recordPage(path);
  }

  if (!configured || !show) return null;
  return <aside className="cookie-panel" aria-labelledby="privacy-heading">
    <h2 id="privacy-heading">Privacy choices</h2>
    <p>Choose whether we can use optional cookies to measure site usage or advertising. <a href="/privacy-policy">Privacy Policy</a></p>
    <div className="cookie-options">
      <label><input type="checkbox" checked={draft.analytics} onChange={event => setDraft({ ...draft, analytics: event.target.checked })} /> Analytics</label>
      <label><input type="checkbox" checked={draft.marketing} onChange={event => setDraft({ ...draft, marketing: event.target.checked })} /> Advertising</label>
    </div>
    <div className="actions">
      <button className="button button--primary" type="button" onClick={() => save(draft)}>Save choices</button>
      <button className="button button--outline" type="button" onClick={() => save(defaultConsent)}>Reject optional</button>
      {everSet && <button className="plain-button" type="button" onClick={() => setShow(false)}>Close</button>}
    </div>
  </aside>;
}

export function PrivacyButton() {
  return <button type="button" className="plain-button privacy-button" onClick={() => document.dispatchEvent(new Event("outrise-privacy"))}>Cookie choices</button>;
}
