import type { MetadataRoute } from "next";
import { openings } from "@/lib/careers";
import { getPosts, getSeo, getServices, siteOrigin } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  const [services, posts, seo] = await Promise.all([getServices(), getPosts(), getSeo()]);
  const blocked = new Set(seo.filter(item => item.no_index).map(item => item.path));
  const staticPaths = ["/", "/about", "/careers", "/services", "/blog", "/contact", "/book-consultation", "/privacy-policy", "/terms"];
  return [
    ...staticPaths.map(path => ({ url: origin + path })),
    ...openings.map(role => ({ url: `${origin}/careers/${role.slug}` })),
    ...services.map(service => ({ url: `${origin}/services/${service.slug}` })),
    ...posts.map(post => ({ url: `${origin}/blog/${post.slug}`, lastModified: post.updated_at })),
  ].filter(item => !blocked.has(new URL(item.url).pathname));
}
