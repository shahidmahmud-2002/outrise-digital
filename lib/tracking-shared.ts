export const consentCookie = "outrise_consent";
export type Consent = { analytics: boolean; marketing: boolean };
export const defaultConsent = { analytics: false, marketing: false };

export function readConsent(value?: string): Consent {
  return { analytics: /^a1m[01]$/.test(value ?? ""), marketing: /^a[01]m1$/.test(value ?? "") };
}

export function encodeConsent(consent: Consent) {
  return `a${Number(consent.analytics)}m${Number(consent.marketing)}`;
}

export type TrackingIds = { gtm: string; ga4: string; meta: string; google: string; googleLabel: string; tiktok: string };

export function trackingIds(data: {
  gtm_id: string; ga4_id: string; meta_pixel_id: string; google_ads_id: string; google_ads_label: string; tiktok_pixel_id: string;
}): TrackingIds {
  const match = (value: string, pattern: RegExp) => pattern.test(value) ? value : "";
  return {
    gtm: match(data.gtm_id, /^GTM-[A-Z0-9]{4,20}$/),
    ga4: match(data.ga4_id, /^G-[A-Z0-9]{5,20}$/),
    meta: match(data.meta_pixel_id, /^\d{5,24}$/),
    google: match(data.google_ads_id, /^AW-\d{6,20}$/),
    googleLabel: match(data.google_ads_label, /^[A-Za-z0-9_-]{4,45}$/),
    tiktok: match(data.tiktok_pixel_id, /^[A-Z0-9]{10,32}$/),
  };
}
