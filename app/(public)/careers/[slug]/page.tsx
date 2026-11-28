import { PerformanceMarketerBrief } from "../performance-marketer-brief";
import { BusinessDevelopmentBrief } from "../business-development-brief";
import { ApplicationForm } from "@/components/application-form";
import { notFound } from "next/navigation";
import Link from "next/link";
import styles from "../job.module.css";
import { Breadcrumbs } from "@/components/ui";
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
  return <div className={styles.page}><div className={styles.shell}>
    <Breadcrumbs items={[{ name: "Careers", href: "/careers" }, { name: role.title, href: `/careers/${role.slug}` }]} />
    <header className={styles.header}>
      <p className={styles.team}>{role.team}</p><h1>{role.title}</h1><p>{role.summary}</p>
      <div className={styles.meta}><strong>{role.salary} BDT/month</strong>{role.experience && <span>{role.experience}</span>}{role.incentive && <span>{role.incentive}</span>}{role.location && <span>{role.location}</span>}</div>
    </header>
    <article className={styles.description}>
      <section><h2>Who we are</h2><p>Outrise Digital is a performance marketing and business growth agency in Dhaka. We help businesses acquire customers through Meta, Google and TikTok campaigns, then use sales and conversion data to guide their next move.</p></section>
      {role.responsibilities && role.skills ? <>
        <section><h2>Major tasks</h2><ol className={styles.tasks}>{role.responsibilities.map(item => <li key={item}>{item}</li>)}</ol></section>
        <section><h2>What you’ll bring</h2><ul className={styles.benefits}>{role.skills.map(item => <li key={item}>{item}</li>)}</ul></section>
      </> : role.slug === "senior-marketer" ? <PerformanceMarketerBrief /> : <BusinessDevelopmentBrief />}
    </article>
    <aside className={styles.cta}><div><strong>Ready to join the team?</strong><p>No account needed · CV required</p></div><a href="#apply">Apply for this role</a></aside>
    <ApplicationForm key={role.slug} slug={role.slug} title={role.title} team={role.team} />
    <Link href="/careers" className={styles.back}>All open positions</Link>
  </div></div>;
}
