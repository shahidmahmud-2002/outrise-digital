import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { imageUrl, type Post } from "@/lib/site";

export function ArticleDate({ date }: { date: string | null }) {
  if (!date) return null;
  return <time dateTime={date}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(date))}</time>;
}

export function ArticleGrid({ posts }: { posts: Post[] }) {
  return <div className="article-grid">{posts.map(post => {
    const cover = imageUrl(post.cover_url);
    return <Link className="article-card" key={post.id} href={`/blog/${post.slug}`}>
      <div className="article-cover">{cover ? <Image src={cover} alt={post.cover_alt || ""} width={640} height={360} sizes="(max-width: 767px) 92vw, 33vw" unoptimized={cover.startsWith("http")} /> : <BookOpen aria-hidden="true" size={39} />}</div>
      <div className="article-summary"><div className="article-meta">{post.blog_categories?.name && <span>{post.blog_categories.name}</span>}<ArticleDate date={post.published_at} /></div>
        <h3>{post.title}</h3><p>{post.excerpt}</p><span className="text-link">Read article</span>
      </div>
    </Link>;
  })}</div>;
}

export function ArticleBody({ body }: { body: string }) {
  return <div className="article-body">{body.split(/\r?\n\s*\r?\n/).map((section, index) => {
    const [first, ...rest] = section.split(/\r?\n/);
    if (first.startsWith("## ")) return <section key={index}><h2>{first.slice(3)}</h2>{rest.length > 0 && <p>{rest.join(" ")}</p>}</section>;
    if (first.startsWith("- ") && rest.every(line => line.startsWith("- "))) return <ul key={index}>{[first, ...rest].map((line, i) => <li key={i}>{line.slice(2)}</li>)}</ul>;
    return <p key={index}>{section}</p>;
  })}</div>;
}
