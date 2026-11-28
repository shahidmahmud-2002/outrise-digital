import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/site";
import { bookingStatuses, statuses, type Service } from "@/lib/content";
import { uuidSchema } from "@/lib/admin-inputs";
import { slugSchema, urlSchema } from "@/lib/validation";
import { AdminForm, CopyLink } from "../../admin-form";
import { AdminHeading, AdminLink, AdminPanel, Badge, EditArea, EditCheck, EditInput, EditSelect, Revision, adminDate, appointmentFields } from "../../admin-ui";
import { deleteLead, deleteMedia, saveConsultation, saveLead, saveMedia, savePost, saveService } from "../../actions";

type Props = { params: Promise<{ section: string; record: string }> };
type AdminDb = Awaited<ReturnType<typeof requireAdmin>>["db"];
type RecordProps = { db: AdminDb; record: string };
const statusOptions = statuses.map(status => [status, status] as const);
const bookingOptions = bookingStatuses.map(status => [status, status] as const);

function Blank({ value }: { value: string }) {
  return <span>{value || "—"}</span>;
}

function RecordInfo({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="record-info">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function SubmittedLink({ url }: { url: string }) {
  return url && urlSchema.safeParse(url).success ? <a className="admin-link" href={url} target="_blank" rel="noreferrer">{url}</a> : <Blank value={url} />;
}

async function Lead({ db, record }: RecordProps) {
  if (!uuidSchema.safeParse(record).success) notFound();
  const { data: lead, error } = await db.from("leads").select("*").eq("id", record).maybeSingle();
  if (error) throw new Error("Could not load lead");
  if (!lead) notFound();
  const { data: booking } = lead.kind === "consultation"
    ? await db.from("consultation_requests").select("id,status").eq("lead_id", record).maybeSingle()
    : { data: null };

  return <>
    <AdminHeading title={lead.business_name} intro={`Submitted ${adminDate(lead.created_at)} (Dhaka time)`}>
      <AdminLink href="/admin/leads">All leads</AdminLink>{booking && <AdminLink href={`/admin/consultations/${booking.id}`} >Consultation request</AdminLink>}
    </AdminHeading>
    <div className="admin-columns">
      <AdminPanel title="Lead details">
        <RecordInfo items={[
          ["Reference", lead.id], ["Full name", lead.full_name], ["Email", <a key="email" className="admin-link" href={`mailto:${lead.email}`}>{lead.email}</a>],
          ["Phone", <a key="phone" className="admin-link" href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`}>{lead.phone}</a>],
          ["Website", <SubmittedLink key="web" url={lead.website_url} />], ["Facebook page", <SubmittedLink key="fb" url={lead.facebook_url} />],
          ["Industry", lead.industry], ["Services", lead.services.join(", ")], ["Budget", lead.budget], ["Source", lead.source],
          ["Form type", lead.kind], ["Consent recorded", adminDate(lead.consent_at)], ["Challenge", lead.challenge], ["Message", <Blank key="message" value={lead.message} />],
        ]} />
      </AdminPanel>
      <div>
        <AdminPanel title="Status and internal notes"><AdminForm action={saveLead.bind(null, record)}>
          <Revision value={lead.updated_at} /><EditSelect name="status" label="Lead status" value={lead.status} options={statusOptions} required />
          <EditArea name="notes" label="Internal notes" value={lead.notes} />
        </AdminForm></AdminPanel>
        <AdminPanel title="Delete this lead"><p>Deleting this record also removes its linked consultation request.</p>
          <AdminForm action={deleteLead.bind(null, record)} submit="Delete lead" danger>
            <Revision value={lead.updated_at} /><EditCheck name="confirm_delete" label="Confirm permanent deletion" required />
          </AdminForm>
        </AdminPanel>
      </div>
    </div>
  </>;
}

async function Consultation({ db, record }: RecordProps) {
  if (!uuidSchema.safeParse(record).success) notFound();
  const { data, error } = await db.from("consultation_requests").select("*,leads(id,business_name,full_name,email,phone,challenge,services,budget)").eq("id", record).maybeSingle();
  if (error) throw new Error("Could not load consultation");
  if (!data) notFound();
  const lead = data.leads as unknown as { id: string; business_name: string; full_name: string; email: string; phone: string; challenge: string; budget: string; services: string[] } | null;
  const fields = appointmentFields(data.scheduled_at || (data.status === "Requested" ? data.preferred_at : null));
  return <>
    <AdminHeading title={lead?.business_name || "Consultation request"} intro="Appointment times are in Bangladesh Standard Time.">
      <AdminLink href="/admin/consultations">All consultations</AdminLink>{lead && <AdminLink href={`/admin/leads/${lead.id}`}>View lead</AdminLink>}
    </AdminHeading>
    <div className="admin-columns">
      <AdminPanel title="Request details"><RecordInfo items={[
        ["Status", <Badge key="status">{data.status}</Badge>], ["Preferred time", adminDate(data.preferred_at)], ["Scheduled time", adminDate(data.scheduled_at)],
        ["Contact", lead?.full_name || "—"], ["Email", lead?.email || "—"], ["Phone", lead?.phone || "—"],
        ["Services", lead?.services.join(", ") || "—"], ["Budget", lead?.budget || "—"], ["Challenge", lead?.challenge || "—"],
      ]} /></AdminPanel>
      <AdminPanel title="Schedule and notes">
        <p>Choose Approved to accept a time or Rescheduled to record a different time. Contact the prospect to agree on the appointment.</p>
        <AdminForm action={saveConsultation.bind(null, record)}>
          <Revision value={data.updated_at} />
          <EditSelect name="status" label="Booking status" value={data.status} options={bookingOptions} required />
          <div className="admin-field-grid"><EditInput name="scheduled_date" label="Scheduled date" type="date" value={fields.date} /><EditInput name="scheduled_time" label="Scheduled time" type="time" value={fields.time} /></div>
          <EditArea name="notes" label="Internal notes" value={data.notes} />
        </AdminForm>
      </AdminPanel>
    </div>
  </>;
}

async function ServiceEditor({ db, record }: RecordProps) {
  if (!slugSchema.safeParse(record).success) notFound();
  const creating = record === "new";
  const result = creating ? null : await db.from("services").select("*").eq("slug", record).maybeSingle();
  if (result?.error) throw new Error("Could not load service");
  if (!creating && !result?.data) notFound();
  const data = result?.data;
  const service = data?.data as Omit<Service, "slug"> | undefined;
  return <>
    <AdminHeading title={service?.title || "New service"} intro="Add service-specific detail and choose whether the service is published.">
      <AdminLink href="/admin/services">All services</AdminLink>{data?.published && <AdminLink href={`/services/${record}`}>View service</AdminLink>}
    </AdminHeading>
    <AdminPanel><AdminForm action={saveService.bind(null, creating ? null : record)} submit={creating ? "Create service" : "Save service"}>
      <Revision value={data?.updated_at} />
      <div className="admin-field-grid">
        <EditInput name="title" label="Service title" value={service?.title} required max={100} />
        <EditInput name="slug" label="URL slug" value={data?.slug} required max={100} readOnly={!creating} />
        <EditSelect name="group" label="Service group" value={service?.group || "growth"} required options={[["growth", "Growth solutions"], ["core", "Core marketing"]]} />
        <EditInput name="sort_order" label="Display order" value={data?.sort_order || 0} type="number" required />
      </div>
      <EditInput name="short" label="Short value proposition" value={service?.short} required max={190} />
      <EditInput name="headline" label="Page headline" value={service?.headline} required max={160} />
      <EditArea name="intro" label="Service overview" value={service?.intro} required max={1200} rows={3} />
      <EditInput name="problemTitle" label="Problem headline" value={service?.problemTitle} required max={160} />
      <EditArea name="problem" label="Problem description" value={service?.problem} required max={1600} rows={3} />
      <div className="admin-field-grid">
        <EditArea name="capabilities" label="Capabilities (one per line)" value={service?.capabilities.join("\n")} rows={7} required max={9900} />
        <EditArea name="workflow" label="Method (one Title | Description per line)" value={service?.workflow.map(step => `${step.title} | ${step.text}`).join("\n")} rows={7} required max={18000} />
        <EditArea name="benefits" label="Business benefits (one per line)" value={service?.benefits.join("\n")} required max={4950} />
        <EditArea name="tools" label="Tools and resources (one per line)" value={service?.tools.join("\n")} required max={6600} />
        <EditArea name="faqs" label="FAQs (one Question | Answer per line)" value={service?.faqs.map(faq => `${faq.question} | ${faq.answer}`).join("\n")} max={37000} />
        <EditArea name="related" label="Related service slugs (one per line)" value={service?.related.join("\n")} max={910} />
      </div>
      <EditCheck name="published" label="Publish on the public website" checked={data?.published} />
    </AdminForm></AdminPanel>
  </>;
}

async function ArticleEditor({ db, record }: RecordProps) {
  const creating = record === "new";
  if (!creating && !uuidSchema.safeParse(record).success) notFound();
  const [result, categories] = await Promise.all([
    creating ? null : db.from("blog_posts").select("*").eq("id", record).maybeSingle(),
    db.from("blog_categories").select("id,name").order("name"),
  ]);
  if (result?.error || categories.error) throw new Error("Could not load article editor");
  if (!creating && !result?.data) notFound();
  const post = result?.data;
  return <>
    <AdminHeading title={post?.title || "New article"} intro="Keep a draft until the article is ready for editorial publication.">
      <AdminLink href="/admin/blog">All articles</AdminLink>{post?.published && <AdminLink href={`/blog/${post.slug}`}>View article</AdminLink>}
    </AdminHeading>
    <AdminPanel><AdminForm action={savePost.bind(null, creating ? null : record)} submit={creating ? "Create article" : "Save article"}>
      <Revision value={post?.updated_at} />
      <EditInput name="title" label="Article title" value={post?.title} max={200} required />
      <div className="admin-field-grid">
        <EditInput name="slug" label="URL slug" value={post?.slug} max={100} required />
        <EditSelect name="category_id" label="Category" value={post?.category_id ?? ""} options={[["", "Uncategorized"], ...(categories.data ?? []).map(item => [item.id, item.name] as const)]} />
      </div>
      <EditArea name="excerpt" label="Excerpt" value={post?.excerpt} max={350} rows={3} required />
      <p className="editor-help">Separate paragraphs with a blank line. Begin a section heading with ## or a list item with a hyphen.</p>
      <EditArea name="body" label="Article body" value={post?.body} max={32000} rows={18} required />
      <div className="admin-field-grid">
        <EditInput name="cover_url" label="Cover image URL" value={post?.cover_url} max={700} />
        <EditInput name="cover_alt" label="Cover image alt text" value={post?.cover_alt} max={200} />
      </div>
      <EditCheck name="published" label="Publish after editorial review" checked={post?.published} />
    </AdminForm></AdminPanel>
  </>;
}

async function MediaEditor({ db, record }: RecordProps) {
  if (!uuidSchema.safeParse(record).success) notFound();
  const { data, error } = await db.from("media_assets").select("*").eq("id", record).maybeSingle();
  if (error) throw new Error("Could not load image");
  if (!data) notFound();
  const url = imageUrl(db.storage.from("site-media").getPublicUrl(data.storage_path).data.publicUrl);
  return <>
    <AdminHeading title={data.label} intro={`${Math.round(data.bytes / 1024)} KB · ${data.mime_type}`}><AdminLink href="/admin/media">Media library</AdminLink></AdminHeading>
    <div className="admin-columns">
      <AdminPanel title="Image">
        {url && <><Image className="admin-asset-image" src={url} width={640} height={360} alt={data.alt} unoptimized /><CopyLink url={url} /></>}
      </AdminPanel>
      <div>
        <AdminPanel title="Image details"><AdminForm action={saveMedia.bind(null, record)}>
          <Revision value={data.updated_at} /><EditInput name="label" label="Library label" value={data.label} max={120} required /><EditInput name="alt" label="Alt text" value={data.alt} max={200} />
        </AdminForm></AdminPanel>
        <AdminPanel title="Remove image"><AdminForm action={deleteMedia.bind(null, record)} submit="Delete image" danger>
          <Revision value={data.updated_at} /><EditCheck name="confirm_delete" label="Confirm permanent deletion" required />
        </AdminForm></AdminPanel>
      </div>
    </div>
  </>;
}

export default async function AdminRecord({ params }: Props) {
  const [{ section, record }, { db }] = await Promise.all([params, requireAdmin()]);
  if (section === "leads") return <Lead db={db} record={record} />;
  if (section === "consultations") return <Consultation db={db} record={record} />;
  if (section === "services") return <ServiceEditor db={db} record={record} />;
  if (section === "blog") return <ArticleEditor db={db} record={record} />;
  if (section === "media") return <MediaEditor db={db} record={record} />;
  return <div className="admin-panel"><h1>Record unavailable</h1><Link className="admin-link" href="/admin">Go to overview</Link></div>;
}
