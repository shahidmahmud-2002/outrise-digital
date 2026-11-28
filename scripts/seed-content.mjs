import { writeFileSync } from "node:fs";
import { services, faqs, defaultSettings } from "../lib/content.ts";
import { draftArticles } from "../lib/articles.ts";

const sql = value => "'" + value.replaceAll("'", "''") + "'";
const json = value => sql(JSON.stringify(value)) + "::jsonb";
const slug = value => value.toLowerCase().replaceAll(" ", "-");
const statements = [
  "begin;",
  "insert into public.site_settings(id,data) values ('site'," + json(defaultSettings) + ");",
  "insert into public.services(slug,data,published,sort_order) values\n" + services.map(({ slug, ...service }, index) => "(" + [sql(slug), json(service), "true", (index + 1) * 10].join(",") + ")").join(",\n") + ";",
  "insert into public.faqs(question,answer,published,sort_order) values\n" + faqs.map(({ question, answer }, index) => "(" + [sql(question), sql(answer), "true", (index + 1) * 10].join(",") + ")").join(",\n") + ";",
  "insert into public.blog_categories(slug,name) values\n" + [...new Set(draftArticles.map(post => post.category))].map(name => "(" + [sql(slug(name)), sql(name)].join(",") + ")").join(",\n") + ";",
  "insert into public.blog_posts(slug,title,excerpt,body,category_id,published) values\n" + draftArticles.map(post => "(" +
    [sql(post.slug), sql(post.title), sql(post.excerpt), sql(post.body), "(select id from public.blog_categories where slug=" + sql(slug(post.category)) + ")", "false"].join(",") + ")").join(",\n") + ";",
  "commit;",
];
writeFileSync("supabase/migrations/202611280002_content.sql", statements.join("\n\n") + "\n");
