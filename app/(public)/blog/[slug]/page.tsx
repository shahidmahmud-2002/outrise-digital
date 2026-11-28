import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleBody, ArticleDate, ArticleGrid } from "@/components/articles";
import { Breadcrumbs, Eyebrow, SectionHeading, StructuredData } from "@/components/ui";
import { getPosts, getSettings, imageUrl, pageMeta, siteOrigin } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = (await getPosts()).find(item => item.slug === slug);
  if (!post) notFound();
  const metadata = await pageMeta(`/blog/${slug}`, post.title, post.excerpt);
  const origin = siteOrigin();
  const cover = imageUrl(post.cover_url);
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article" as const, publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at, ...(origin && cover ? { images: [{ url: new URL(cover, origin).href, alt: post.cover_alt }] } : {}) } };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const post = posts.find(item => item.slug === slug);
  if (!post) notFound();
  const origin = siteOrigin();
  const cover = imageUrl(post.cover_url);
  const href = `/blog/${slug}`;
  const related = posts.filter(item => item.slug !== slug).slice(0, 3);
  return <>
    {origin && <StructuredData data={{
      "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt, mainEntityOfPage: origin + href,
      datePublished: post.published_at, dateModified: post.updated_at, author: { "@type": "Organization", name: settings.business_name },
      publisher: { "@id": `${origin}/#organization` }, ...(cover ? { image: new URL(cover, origin).href } : {}),
    }} />}
    <article>
      <header className="inner-hero"><div className="container">
        <Breadcrumbs items={[{ name: "Insights", href: "/blog" }, { name: post.title, href }]} />
        <Eyebrow>{post.blog_categories?.name ?? "Insights"}</Eyebrow><h1>{post.title}</h1>
        <p>{post.excerpt}</p><div className="article-date"><ArticleDate date={post.published_at} /></div>
      </div></header>
      <div className="container article-detail">{cover && <Image src={cover} alt={post.cover_alt} width={980} height={551} sizes="(max-width: 900px) 92vw, 820px" unoptimized={cover.startsWith("http")} />}<ArticleBody body={post.body} /></div>
    </article>
    {related.length > 0 && <section className="section section--soft"><div className="container"><SectionHeading title="More insights" /><ArticleGrid posts={related} /></div></section>}
  </>;
}
