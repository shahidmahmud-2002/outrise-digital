import { BusinessDevelopmentBrief } from "../business-development-brief";
import { ApplicationForm } from "@/components/application-form";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Breadcrumbs, Eyebrow } from "@/components/ui";
import { openings } from "@/lib/careers";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

function getRole(slug: string) {
  const role = openings.find(item => item.slug === slug);
  if (!role) notFound();
  return role;
}

export async function generateMetadata({ params }: Props) {
  const role = getRole((await params).slug);
  return pageMeta(`/careers/${role.slug}`, role.title + " | Careers", role.summary);
}

export default async function RolePage({ params }: Props) {
  const role = getRole((await params).slug);
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Careers", href: "/careers" }, { name: role.title, href: `/careers/${role.slug}` }]} />
      <Eyebrow>{role.team}</Eyebrow>
      <h1>{role.title}</h1><p>{role.summary}</p>
      <p><strong>{role.salary}</strong> BDT per month{role.incentive && ` + ${role.incentive}`}</p>
      {role.location && <p>{role.location}</p>}
      <div className="actions"><a className="button button--primary" href="#apply">Apply for this role</a></div>
    </div></section>
    {role.responsibilities && role.skills ? <section className="section"><div className="container detail-split">
      <div><h2 className="section-subtitle">What you’ll do</h2>
        <ul className="check-list">{role.responsibilities.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div><h2 className="section-subtitle">What you’ll bring</h2>
        <ul className="check-list">{role.skills.map(item => <li key={item}>{item}</li>)}</ul></div>
    </div></section> : <BusinessDevelopmentBrief />}
    <ApplicationForm key={role.slug} slug={role.slug} title={role.title} />
    <div className="container section-action"><Link href="/careers" className="text-link">All open positions</Link></div>
  </>;
}
