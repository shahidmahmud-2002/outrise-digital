import { requireAdmin } from "@/lib/auth";
import { AdminHeading, AdminLink, AdminPanel, AdminTable, Badge, adminDate } from "./admin-ui";

export default async function AdminOverview() {
  const { db } = await requireAdmin();
  const [total, fresh, qualified, consultations, published, recent] = await Promise.all([
    db.from("leads").select("id", { count: "exact", head: true }),
    db.from("leads").select("id", { count: "exact", head: true }).eq("status", "New"),
    db.from("leads").select("id", { count: "exact", head: true }).eq("status", "Qualified"),
    db.from("consultation_requests").select("id", { count: "exact", head: true }),
    db.from("blog_posts").select("id", { count: "exact", head: true }).eq("published", true),
    db.from("leads").select("id,business_name,full_name,kind,status,created_at").order("created_at", { ascending: false }).limit(10),
  ]);
  const totals = [
    ["Total leads", total.count], ["New leads", fresh.count], ["Qualified leads", qualified.count],
    ["Consultation requests", consultations.count], ["Published articles", published.count],
  ] as const;
  return <>
    <AdminHeading title="Overview" intro="Review incoming leads, consultation requests, and published content." />
    <div className="admin-stats">{totals.map(([label, count]) => <div key={label}><span>{label}</span><strong>{count ?? "—"}</strong></div>)}</div>
    <AdminPanel title="Recent submissions">
      {recent.error ? <p className="form-status" role="alert">Submissions couldn’t be loaded.</p> : <AdminTable
        headers={["Business", "Contact", "Type", "Status", "Submitted"]}
        rows={(recent.data ?? []).map(lead => [<AdminLink key={lead.id} href={`/admin/leads/${lead.id}`}>{lead.business_name}</AdminLink>, lead.full_name, lead.kind, <Badge key="status">{lead.status}</Badge>, adminDate(lead.created_at)])}
        empty="No submissions yet."
      />}
    </AdminPanel>
  </>;
}
