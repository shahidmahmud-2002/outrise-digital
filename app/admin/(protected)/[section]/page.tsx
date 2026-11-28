import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { leadFilters, leadSearch } from "@/lib/admin-leads";
import { settingSections } from "@/lib/admin-inputs";
import { defaultSettings, statuses, bookingStatuses, type SiteSettings } from "@/lib/content";
import { imageUrl } from "@/lib/site";
import { AdminForm, CopyLink } from "../admin-form";
import { AdminHeading, AdminLink, AdminPanel, AdminTable, Badge, EditArea, EditCheck, EditInput, EditSelect, Revision, adminDate } from "../admin-ui";
import { saveCategory, saveFaq, saveSeo, saveSettings, uploadMedia } from "../actions";

type Params = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ section: string }>; searchParams: Promise<Params> };
type AdminDb = Awaited<ReturnType<typeof requireAdmin>>["db"];

const cannotLoad = <p className="form-status" role="alert">These records couldn’t be loaded.</p>;

const settingsCopy = {
  homepage: ["Homepage", "Edit section headings, hero text, and calls to action."],
  founder: ["Founder", "Manage the founder’s profile, portrait, mission, and vision."],
  settings: ["Site Settings", "Manage brand assets, contact channels, tracking identifiers, and default SEO."],
} as const;

function queryToSearch(query: Params) {
  return new URLSearchParams(Object.entries(query).flatMap(([key, value]) => typeof value === "string" ? [[key, value]] : []));
}

async function LeadList({ db, query }: { db: AdminDb; query: Params }) {
  const params = queryToSearch(query);
  const { q, status } = leadFilters(params);
  const page = Math.min(10000, Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  const size = 25;
  let search = db.from("leads").select("id,full_name,business_name,email,status,kind,created_at", { count: "exact" });
  if (status) search = search.eq("status", status);
  if (q) search = search.or(leadSearch(q));
  const { data, error, count } = await search.order("created_at", { ascending: false }).order("id").range((page - 1) * size, page * size - 1);
  const base = new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}) });
  const pageHref = (target: number) => `/admin/leads?${new URLSearchParams([...base, ["page", String(target)]])}`;
  return <>
    <AdminHeading title="Leads" intro="Review inquiries, update qualification status, or export your filtered list.">
      <a className="button button--outline" href={`/admin/leads/export?${base}`}>Export CSV</a>
    </AdminHeading>
    <AdminPanel>
      <form method="get" className="admin-form admin-filter">
        <EditInput name="q" label="Search leads" value={q} type="search" max={100} />
        <EditSelect name="status" label="Status" value={status} options={[["", "All statuses"], ...statuses.map(item => [item, item] as const)]} />
        <button className="button button--outline" type="submit">Apply filters</button>
        {(q || status) && <Link className="text-link" href="/admin/leads">Clear filters</Link>}
      </form>
      {error ? cannotLoad : <AdminTable headers={["Business", "Contact", "Email", "Type", "Status", "Submitted"]} rows={(data ?? []).map(lead => [
        <AdminLink key={lead.id} href={`/admin/leads/${lead.id}`}>{lead.business_name}</AdminLink>, lead.full_name, lead.email, lead.kind, <Badge key="status">{lead.status}</Badge>, adminDate(lead.created_at),
      ])} empty="No leads match these filters." />}
      {!error && (page > 1 || (count ?? 0) > size) && <nav className="admin-pagination" aria-label="Lead pages">
        {page > 1 && <AdminLink href={pageHref(page - 1)}>Previous</AdminLink>}<span>Page {page}</span>{page * size < (count ?? 0) && <AdminLink href={pageHref(page + 1)}>Next</AdminLink>}
      </nav>}
    </AdminPanel>
  </>;
}

async function ConsultationList({ db, query }: { db: AdminDb; query: Params }) {
  const status = bookingStatuses.find(value => value === query.status) ?? "";
  const page = Math.min(10000, Math.max(1, Number.parseInt(String(query.page ?? "1"), 10) || 1));
  const size = 25;
  let search = db.from("consultation_requests").select("id,preferred_at,scheduled_at,status,created_at,leads(business_name,full_name)", { count: "exact" });
  if (status) search = search.eq("status", status);
  const { data, error, count } = await search.order("created_at", { ascending: false }).order("id").range((page - 1) * size, page * size - 1);
  const rows = (data ?? []) as unknown as { id: string; preferred_at: string; scheduled_at: string | null; status: string; leads: { business_name: string; full_name: string } | null }[];
  const pageHref = (target: number) => `/admin/consultations?${new URLSearchParams({ ...(status ? { status } : {}), page: String(target) })}`;
  return <>
    <AdminHeading title="Consultations" intro="Review requests and schedule appointments. Times are displayed in Bangladesh Standard Time." />
    <AdminPanel>
      <form method="get" className="admin-form admin-filter">
        <EditSelect name="status" label="Booking status" value={status} options={[["", "All statuses"], ...bookingStatuses.map(item => [item, item] as const)]} />
        <button className="button button--outline" type="submit">Apply filter</button>
      </form>
      {error ? cannotLoad : <AdminTable headers={["Business", "Contact", "Requested time", "Scheduled time", "Status"]} rows={rows.map(booking => [
        <AdminLink key={booking.id} href={`/admin/consultations/${booking.id}`}>{booking.leads?.business_name ?? "View request"}</AdminLink>,
        booking.leads?.full_name ?? "—", adminDate(booking.preferred_at), adminDate(booking.scheduled_at), <Badge key="status">{booking.status}</Badge>,
      ])} empty="No consultation requests match this filter." />}
      {!error && (page > 1 || (count ?? 0) > size) && <nav className="admin-pagination" aria-label="Consultation pages">
        {page > 1 && <AdminLink href={pageHref(page - 1)}>Previous</AdminLink>}<span>Page {page}</span>{page * size < (count ?? 0) && <AdminLink href={pageHref(page + 1)}>Next</AdminLink>}
      </nav>}
    </AdminPanel>
  </>;
}

async function ServiceList({ db }: { db: AdminDb }) {
  const { data, error } = await db.from("services").select("slug,data,published,sort_order").order("sort_order");
  return <>
    <AdminHeading title="Services" intro="Edit service pages and choose which services appear on the public website."><Link className="button button--primary" href="/admin/services/new">New Service</Link></AdminHeading>
    <AdminPanel>{error ? cannotLoad : <AdminTable headers={["Service", "Group", "Order", "Publication"]} rows={(data ?? []).map(row => [
      <AdminLink href={`/admin/services/${row.slug}`} key={row.slug}>{row.data.title}</AdminLink>,
      row.data.group === "core" ? "Core marketing" : "Growth solutions", row.sort_order, <Badge key="visibility">{row.published ? "Published" : "Draft"}</Badge>,
    ])} empty="No services have been created." />}</AdminPanel>
  </>;
}

async function PostList({ db }: { db: AdminDb }) {
  const { data, error } = await db.from("blog_posts").select("id,title,published,updated_at").order("updated_at", { ascending: false });
  return <>
    <AdminHeading title="Articles" intro="Review and edit draft articles before publishing.">
      <Link className="button button--outline" href="/admin/categories">Manage Categories</Link><Link className="button button--primary" href="/admin/blog/new">New Article</Link>
    </AdminHeading>
    <AdminPanel>{error ? cannotLoad : <AdminTable headers={["Article", "Publication", "Last updated"]} rows={(data ?? []).map(post => [
      <AdminLink href={`/admin/blog/${post.id}`} key={post.id}>{post.title}</AdminLink>, <Badge key="status">{post.published ? "Published" : "Draft"}</Badge>, adminDate(post.updated_at),
    ])} empty="No articles have been created." />}</AdminPanel>
  </>;
}

async function Categories({ db }: { db: AdminDb }) {
  const { data, error } = await db.from("blog_categories").select("*").order("name");
  return <>
    <AdminHeading title="Categories" intro="Create and update the categories used to organize articles." />
    <div className="admin-columns">
      <AdminPanel title="Existing categories">{error ? cannotLoad : !(data?.length) ? <p className="admin-empty">No categories yet.</p> :
        data.map(item => <details className="admin-details" key={item.id}><summary>{item.name}</summary><AdminForm action={saveCategory.bind(null, item.id)}>
          <Revision value={item.updated_at} /><EditInput name="name" label="Category name" value={item.name} required max={100} />
          <EditInput name="slug" label="URL slug" value={item.slug} required max={100} />
        </AdminForm></details>)}</AdminPanel>
      <AdminPanel title="New category"><AdminForm action={saveCategory.bind(null, null)} submit="Create category">
        <EditInput name="name" label="Category name" required max={100} /><EditInput name="slug" label="URL slug" required max={100} />
      </AdminForm></AdminPanel>
    </div>
  </>;
}

async function Faqs({ db }: { db: AdminDb }) {
  const { data, error } = await db.from("faqs").select("*").order("sort_order");
  return <>
    <AdminHeading title="Frequently asked questions" intro="Manage the FAQs displayed on the homepage." />
    <div className="admin-columns">
      <AdminPanel title="Existing FAQs">{error ? cannotLoad : !(data?.length) ? <p className="admin-empty">No FAQs yet.</p> :
        data.map(item => <details className="admin-details" key={item.id}><summary>{item.question} <Badge>{item.published ? "Published" : "Draft"}</Badge></summary><AdminForm action={saveFaq.bind(null, item.id)}>
          <Revision value={item.updated_at} /><EditInput name="question" label="Question" value={item.question} required max={220} />
          <EditArea name="answer" label="Answer" value={item.answer} required max={1600} />
          <EditInput name="sort_order" label="Display order" type="number" value={item.sort_order} required /><EditCheck name="published" label="Publish on homepage" checked={item.published} />
        </AdminForm></details>)}</AdminPanel>
      <AdminPanel title="New FAQ"><AdminForm action={saveFaq.bind(null, null)} submit="Create FAQ">
        <EditInput name="question" label="Question" required max={220} /><EditArea name="answer" label="Answer" required max={1600} />
        <EditInput name="sort_order" label="Display order" type="number" required value={100} /><EditCheck name="published" label="Publish on homepage" />
      </AdminForm></AdminPanel>
    </div>
  </>;
}

async function Settings({ db, section }: { db: AdminDb; section: keyof typeof settingSections }) {
  const { data, error } = await db.from("site_settings").select("data,updated_at").eq("id", "site").maybeSingle();
  const [title, intro] = settingsCopy[section];
  const fields = { ...defaultSettings, ...data?.data } as SiteSettings;
  return <>
    <AdminHeading title={title} intro={intro} />
    <AdminPanel>{error || !data ? cannotLoad : <AdminForm action={saveSettings.bind(null, section)}>
      <Revision value={data.updated_at} />
      <div className="admin-field-grid">{settingSections[section].map(([name, label]) => {
        const long = name.endsWith("_intro") || ["mission", "vision", "founder_bio", "founder_message", "seo_description"].includes(name);
        return long ? <EditArea key={name} name={name} label={label} value={fields[name]} rows={3} max={2000} /> : <EditInput key={name} name={name} label={label} value={fields[name]} max={700} />;
      })}</div>
    </AdminForm>}</AdminPanel>
  </>;
}

async function SeoList({ db }: { db: AdminDb }) {
  const { data, error } = await db.from("seo_metadata").select("*").order("path");
  return <>
    <AdminHeading title="SEO metadata" intro="Override page titles, descriptions, social images, and indexing preferences." />
    <div className="admin-columns">
      <AdminPanel title="Page overrides">{error ? cannotLoad : !(data?.length) ? <p className="admin-empty">Pages currently use their default metadata.</p> :
        data.map(item => <details className="admin-details" key={item.path}><summary>{item.path}</summary><AdminForm action={saveSeo.bind(null, item.path)}>
          <Revision value={item.updated_at} /><EditInput name="title" label="Page title" value={item.title} max={120} />
          <EditArea name="description" label="Meta description" value={item.description} max={320} rows={2} />
          <EditInput name="social_image" label="Social image URL" value={item.social_image} max={700} />
          <EditCheck name="no_index" label="Exclude this page from indexing" checked={item.no_index} />
        </AdminForm></details>)}</AdminPanel>
      <AdminPanel title="New override"><AdminForm action={saveSeo.bind(null, null)} submit="Create override">
        <EditInput name="path" label="Page path (for example, /about)" required max={200} /><EditInput name="title" label="Page title" max={120} />
        <EditArea name="description" label="Meta description" max={320} rows={2} />
        <EditInput name="social_image" label="Social image URL" max={700} /><EditCheck name="no_index" label="Exclude this page from indexing" />
      </AdminForm></AdminPanel>
    </div>
  </>;
}

async function Media({ db, query }: { db: AdminDb; query: Params }) {
  const { data, error } = await db.from("media_assets").select("*").order("created_at", { ascending: false });
  const bucket = db.storage.from("site-media");
  return <>
    <AdminHeading title="Media library" intro="Upload images and copy their URLs into founder, branding, article, or SEO fields." />
    {query.uploaded === "1" && <p className="form-success" role="status">Image uploaded.</p>}
    <div className="admin-columns">
      <AdminPanel title="Stored images">{error ? cannotLoad : !(data?.length) ? <p className="admin-empty">No images uploaded yet.</p> :
        <div className="admin-assets">{data.map(asset => {
          const url = imageUrl(bucket.getPublicUrl(asset.storage_path).data.publicUrl);
          return <article key={asset.id}>
            {url && <Image src={url} alt={asset.alt} width={180} height={100} unoptimized />}
            <AdminLink href={`/admin/media/${asset.id}`}>{asset.label}</AdminLink>
            {url && <CopyLink url={url} />}
          </article>;
        })}</div>}</AdminPanel>
      <AdminPanel title="Upload image"><AdminForm action={uploadMedia} submit="Upload image">
        <label>Image file<input type="file" name="image" accept="image/png,image/jpeg,image/webp,image/avif" required /></label>
        <p>PNG, JPEG, WebP, and AVIF up to 5 MB. Uploaded images are publicly accessible by URL.</p>
        <EditInput name="label" label="Library label" required max={120} /><EditInput name="alt" label="Alt text" max={200} />
      </AdminForm></AdminPanel>
    </div>
  </>;
}

export default async function AdminSection({ params, searchParams }: Props) {
  const [{ section }, query, { db }] = await Promise.all([params, searchParams, requireAdmin()]);
  switch (section) {
    case "leads": return <LeadList db={db} query={query} />;
    case "consultations": return <ConsultationList db={db} query={query} />;
    case "services": return <ServiceList db={db} />;
    case "blog": return <PostList db={db} />;
    case "categories": return <Categories db={db} />;
    case "faqs": return <Faqs db={db} />;
    case "homepage":
    case "founder":
    case "settings": return <Settings db={db} section={section} />;
    case "seo": return <SeoList db={db} />;
    case "media": return <Media db={db} query={query} />;
    default: notFound();
  }
}
