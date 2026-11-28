import { z } from "zod";
import { defaultSettings, type SiteSettings } from "@/lib/content";
import { shortText, slugSchema } from "@/lib/validation";

export const uuidSchema = z.uuid();
export const orderSchema = z.coerce.number().int().min(-1000).max(10000);
export const pathSchema = z.string().trim().max(200).regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);
export const imageField = z.string().trim().max(700).refine(value => {
  if (!value) return true;
  if (/^\/(?!\/)[\w/.-]+$/.test(value)) return !value.split("/").includes("..");
  try {
    const url = new URL(value);
    return !url.username && !url.password && (url.protocol === "https:" || (url.protocol === "http:" && /^(127\.0\.0\.1|localhost)$/.test(url.hostname)));
  } catch {
    return false;
  }
}, "Use a site path or HTTPS URL.");
export const revisionSchema = z.iso.datetime({ offset: true });

const items = (min: number, max: number) => z.array(shortText(330)).min(min).max(max);
const qa = z.object({ question: shortText(220), answer: shortText(1600) });
const step = z.object({ title: shortText(150), text: shortText(1600) });

export const serviceSchema = z.object({
  data: z.object({
    title: shortText(100), group: z.enum(["core", "growth"]), short: shortText(190), headline: shortText(160),
    intro: shortText(1200), problemTitle: shortText(160), problem: shortText(1600),
    capabilities: items(1, 30), workflow: z.array(step).min(1).max(10),
    benefits: items(1, 15), tools: items(1, 20), faqs: z.array(qa).max(20), related: z.array(slugSchema).max(9),
  }),
  slug: slugSchema, sort_order: orderSchema, published: z.boolean(),
});

export const postSchema = z.object({
  title: shortText(200), slug: slugSchema, excerpt: shortText(350),
  body: shortText(32000), category_id: uuidSchema.nullable(), cover_url: imageField, cover_alt: shortText(200, 0),
  published: z.boolean(),
});

export const categorySchema = z.object({ slug: slugSchema, name: shortText(100) });
export const faqSchema = qa.extend({ sort_order: orderSchema, published: z.boolean() });
export const seoSchema = z.object({ path: pathSchema, title: shortText(120, 0), description: shortText(320, 0), social_image: imageField, no_index: z.boolean() });

export const settingSections = {
  homepage: [
    ["hero_eyebrow", "Hero eyebrow"], ["hero_first_line", "Headline first line"], ["hero_second_line", "Headline second line"],
    ["hero_highlight", "Headline accent"], ["hero_intro", "Hero description"],
    ["platform_heading", "Platforms heading"], ["pain_heading", "Challenges heading"], ["pain_intro", "Challenges description"], ["core_heading", "Core marketing heading"], ["core_intro", "Core marketing description"],
    ["growth_heading", "Growth solutions heading"], ["growth_intro", "Growth solutions description"], ["process_heading", "Process heading"], ["process_intro", "Process description"], ["intelligence_heading", "Measurement heading"], ["intelligence_intro", "Measurement description"],
    ["industries_heading", "Industries heading"], ["industries_intro", "Industries description"], ["reasons_heading", "Agency principles heading"], ["reasons_intro", "Agency principles description"], ["tools_heading", "Tools heading"],
    ["insights_heading", "Insights heading"], ["faq_heading", "FAQ heading"], ["conversion_heading", "Conversion heading"],
    ["conversion_intro", "Conversion description"], ["contact_heading", "Inquiry section heading"], ["contact_intro", "Inquiry section description"],
    ["audit_label", "Growth audit CTA"], ["explore_label", "Services CTA"], ["strategy_label", "Strategy call CTA"], ["contact_label", "Contact CTA"],
    ["tagline", "Brand positioning line"],
  ],
  founder: [
    ["founder_name", "Founder name"], ["founder_role", "Founder designation"], ["founder_portrait", "Portrait URL"],
    ["founder_heading", "Founder section heading"], ["founder_bio", "Founder biography"],
    ["founder_message", "Founder message"], ["mission", "Mission"], ["vision", "Vision"],
  ],
  settings: [
    ["business_name", "Business name"], ["logo", "Logo URL"], ["favicon", "Favicon URL"], ["office_address", "Office address"],
    ["contact_email", "Contact email"], ["phone", "Phone number"], ["whatsapp", "WhatsApp number with country code"],
    ["facebook", "Facebook URL"], ["linkedin", "LinkedIn URL"], ["instagram", "Instagram URL"], ["youtube", "YouTube URL"],
    ["gtm_id", "Google Tag Manager container ID"], ["ga4_id", "Google Analytics 4 measurement ID"], ["meta_pixel_id", "Meta Pixel ID"],
    ["google_ads_id", "Google Ads conversion ID"], ["google_ads_label", "Google Ads conversion label"], ["tiktok_pixel_id", "TikTok Pixel ID"],
    ["seo_title", "Default SEO title"], ["seo_description", "Default meta description"], ["social_image", "Default social image URL"],
  ],
} as const satisfies Record<string, readonly (readonly [keyof SiteSettings, string])[]>;

function optionalMatch(regex: RegExp, note: string) {
  return z.string().trim().max(500).refine(value => !value || regex.test(value), note);
}

function externalLink(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

const settingValidators: Partial<Record<keyof SiteSettings, z.ZodType<string>>> = {
  logo: imageField, favicon: imageField, founder_portrait: imageField, social_image: imageField,
  contact_email: z.union([z.literal(""), z.email()]),
  phone: optionalMatch(/^\+?[0-9 ()-]{7,30}$/, "Enter a valid phone number."),
  whatsapp: optionalMatch(/^\+?\d{8,15}$/, "Use the country code followed by the phone number."),
  ...Object.fromEntries(["facebook", "linkedin", "instagram", "youtube"].map(key => [key, z.string().trim().max(500).refine(externalLink, "Use an HTTPS social profile URL.")])),
  gtm_id: optionalMatch(/^GTM-[A-Z0-9]{4,20}$/, "Use a valid GTM container ID."),
  ga4_id: optionalMatch(/^G-[A-Z0-9]{5,20}$/, "Use a valid GA4 measurement ID."),
  meta_pixel_id: optionalMatch(/^\d{5,24}$/, "Use a numeric Meta Pixel ID."),
  google_ads_id: optionalMatch(/^AW-\d{6,20}$/, "Use a Google Ads ID starting with AW-."),
  google_ads_label: optionalMatch(/^[A-Za-z0-9_-]{4,45}$/, "Use a valid Google Ads conversion label."),
  tiktok_pixel_id: optionalMatch(/^[A-Z0-9]{10,32}$/, "Use a valid TikTok Pixel ID."),
};

export function parseSettings(kind: keyof typeof settingSections, form: FormData) {
  const values: Partial<SiteSettings> = {};
  for (const [key, label] of settingSections[kind]) {
    const schema = settingValidators[key] ?? shortText((key.endsWith("_intro") || ["mission", "vision", "founder_bio", "founder_message"].includes(key)) ? 2000 : 320, defaultSettings[key] ? 1 : 0);
    const result = schema.safeParse(form.get(key));
    if (!result.success) return { error: `${label} — ${result.error.issues[0].message}` } as const;
    values[key] = result.data;
  }
  return { values } as const;
}
