import Link from "next/link";
import { ArticleGrid } from "@/components/articles";
import { Action, Breadcrumbs, Eyebrow } from "@/components/ui";
import { getPosts, getSettings, pageMeta } from "@/lib/site";

type Props = { searchParams: Promise<{ category?: string | string[] }> };
export const generateMetadata = () => pageMeta("/blog", "Marketing Insights", "Read Outrise Digital’s guidance on advertising strategy, creative testing, conversion measurement, and profitable growth.");

export default async function Blog({ searchParams }: Props) {
  const [settings, posts, query] = await Promise.all([getSettings(), getPosts(), searchParams]);
  const categories = [...new Map(posts.flatMap(post => post.blog_categories ? [[post.blog_categories.slug, post.blog_categories.name]] : [])).entries()];
  const active = typeof query.category === "string" && categories.some(([slug]) => slug === query.category) ? query.category : "";
  const visible = active ? posts.filter(post => post.blog_categories?.slug === active) : posts;
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Insights", href: "/blog" }]} />
      <Eyebrow>Insights</Eyebrow><h1>{settings.insights_heading}</h1>
      <p>Practical reading on paid media, creative testing, and measuring what matters to your business.</p>
    </div></section>
    <section className="section"><div className="container">
      {visible.length ? <>
        {categories.length > 0 && <nav className="article-filters" aria-label="Article categories"><Link aria-current={active ? undefined : "page"} href="/blog">All articles</Link>
          {categories.map(([slug, name]) => <Link aria-current={active === slug ? "page" : undefined} key={slug} href={`/blog?category=${slug}`}>{name}</Link>)}
        </nav>}
        <ArticleGrid posts={visible} />
      </> : <div className="message-card"><h2>Insights are in development.</h2><p>For help with a current marketing decision, explore our services or request a strategy call.</p>
        <div className="actions"><Action href="/services" variant="outline">{settings.explore_label}</Action><Action href="/book-consultation">{settings.strategy_label}</Action></div>
      </div>}
    </div></section>
  </>;
}
