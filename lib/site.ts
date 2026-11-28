import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import { publicDb } from "@/lib/db";
import { defaultSettings, faqs, services, type FAQ, type Service, type SiteSettings } from "@/lib/content";

export type Post = {
  id: string; slug: string; title: string; excerpt: string; body: string;
  cover_url: string; cover_alt: string; published_at: string | null; updated_at: string;
  blog_categories: { name: string; slug: string } | null;
};
export type Seo = { path: string; title: string; description: string; social_image: string; no_index: boolean };

export function siteOrigin() {
  const value = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

export function imageUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (url.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(url.hostname)) ? url.href : "";
  } catch {
    return "";
  }
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const result = await publicDb()?.from("site_settings").select("data").eq("id", "site").maybeSingle();
  const settings = { ...defaultSettings };
  const data = result?.data?.data;
  if (data && typeof data === "object") {
    for (const key of Object.keys(settings) as (keyof SiteSettings)[]) {
      if (typeof data[key] === "string") settings[key] = data[key];
    }
  }
  for (const key of ["logo", "favicon", "founder_portrait", "social_image", "facebook", "linkedin", "instagram", "youtube"] as const) {
    settings[key] = imageUrl(settings[key]);
  }
  if (settings.logo === "/images/brand/temporary-wordmark.svg") settings.logo = defaultSettings.logo;
  if (settings.favicon === "/icons/temporary-symbol.svg") settings.favicon = defaultSettings.favicon;
  settings.founder_portrait ||= defaultSettings.founder_portrait;
  return settings;
});

export const getServices = cache(async (): Promise<Service[]> => {
  const db = publicDb();
  if (!db) return services;
  const { data } = await db.from("services").select("slug,data").eq("published", true).order("sort_order");
  return (data ?? []).map(({ slug, data }) => ({ ...data, slug } as Service));
});

export const getFaqs = cache(async (): Promise<FAQ[]> => {
  const db = publicDb();
  if (!db) return faqs;
  const { data } = await db.from("faqs").select("question,answer").eq("published", true).order("sort_order");
  return data ?? [];
});

export const getSeo = cache(async (): Promise<Seo[]> => {
  const { data } = await publicDb()?.from("seo_metadata").select("path,title,description,social_image,no_index") ?? {};
  return data ?? [];
});

export const getPosts = cache(async (): Promise<Post[]> => {
  const db = publicDb();
  if (!db) return [];
  const { data } = await db.from("blog_posts")
    .select("id,slug,title,excerpt,body,cover_url,cover_alt,published_at,updated_at,blog_categories(name,slug)")
    .eq("published", true).order("published_at", { ascending: false });
  return (data ?? []) as unknown as Post[];
});

export async function pageMeta(path: string, title: string, description: string, noIndex = false): Promise<Metadata> {
  const [settings, rows] = await Promise.all([getSettings(), getSeo()]);
  const edit = rows.find(row => row.path === path);
  const origin = siteOrigin();
  const headline = edit?.title || (path === "/" ? settings.seo_title : `${title} | ${settings.business_name}`);
  const summary = edit?.description || (path === "/" ? settings.seo_description : description);
  const image = imageUrl(edit?.social_image || settings.social_image) || "/images/brand/social-card.png";
  return {
    title: headline,
    description: summary,
    alternates: origin ? { canonical: new URL(path, origin).href } : undefined,
    robots: noIndex || edit?.no_index || !origin ? { index: false, follow: !noIndex } : undefined,
    openGraph: {
      type: "website", title: headline, description: summary, siteName: settings.business_name,
      ...(origin ? { url: new URL(path, origin).href, images: [{ url: new URL(image, origin).href, alt: settings.business_name }] } : {}),
    },
    twitter: { card: "summary_large_image", title: headline, description: summary,
      ...(origin ? { images: [new URL(image, origin).href] } : {}) },
  };
}
