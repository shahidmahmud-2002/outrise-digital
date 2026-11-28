import Link from "next/link";
import { redirect } from "next/navigation";
import { hiringAccess, hiringEnv, type Application } from "@/lib/applications";
import { openings } from "@/lib/careers";
import { adminDate, AdminHeading, AdminPanel } from "../(protected)/admin-ui";

const path = "/admin/applications";
const pageSize = 25;

export default async function Applications({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { DB, HIRING_OWNER_EMAIL } = hiringEnv();
  const { siteOwner, admin } = await hiringAccess();
  if (!siteOwner && !admin) {
    if (!DB || !HIRING_OWNER_EMAIL) redirect("/admin/login");
    return <main className="admin-login"><div className="admin-login-card">
      <h1>Job applications</h1><p>Sign in with the site owner’s account to review applications.</p>
      <a href="/signin-with-chatgpt?return_to=%2Fadmin%2Fapplications" target="_top" className="button button--primary">Sign in with ChatGPT</a>
    </div></main>;
  }
  const page = Math.max(1, Math.min(100000, Math.floor(Number((await searchParams).page) || 1)));
  const offset = (page - 1) * pageSize;
  let rows: Application[];
  if (DB) {
    rows = (await DB.prepare("SELECT * FROM job_applications ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?")
      .bind(pageSize + 1, offset).all<Application>()).results;
  } else {
    const { data, error } = await admin!.db.from("job_applications").select("*")
      .order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + pageSize);
    if (error) throw new Error("Cannot load job applications.");
    rows = data || [];
  }
  return <main className="container section">
    <AdminHeading title="Job applications" intro="Applications received through the careers pages, newest first." />
    {rows.length === 0 && <AdminPanel><p>No applications on this page.</p></AdminPanel>}
    {rows.slice(0, pageSize).map(row => <AdminPanel key={row.id} title={row.name}>
      <p><strong>{openings.find(job => job.slug === row.role)?.title ?? (row.role === "sales-and-support-executive" ? "Sales and Support Executive" : row.role)}</strong> · {adminDate(row.created_at)}</p>
      <p><a className="text-link" href={`mailto:${row.email}`}>{row.email}</a></p>
      <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{row.experience}</p>
      {row.cv_key && <>
        <p>{[row.phone, row.role_level, row.experience_level].filter(Boolean).join(" · ")}</p>
        {row.expected_salary && <p>Expected monthly salary (BDT): {row.expected_salary}</p>}
        {row.notice_period && <p>Notice period: {row.notice_period}</p>}
        {row.source && <p>Heard about Outrise through: {row.source}</p>}
        <p><a className="text-link" href={`/admin/applications/${row.id}/cv`}>Download CV</a></p>
      </>}
      {row.resume && <a className="text-link" href={row.resume} target="_blank" rel="noopener noreferrer">View CV or portfolio</a>}
    </AdminPanel>)}
    <div className="actions">{page > 1 && <Link className="text-link" href={`${path}?page=${page - 1}`}>Previous page</Link>}
      {rows.length > pageSize && <Link className="text-link" href={`${path}?page=${page + 1}`}>Next page</Link>}
      <Link className="text-link" href="/careers">View open positions</Link></div>
  </main>;
}
