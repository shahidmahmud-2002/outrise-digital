import Link from "next/link";
import { Breadcrumbs, Eyebrow } from "@/components/ui";
import { openings } from "@/lib/careers";
import { pageMeta } from "@/lib/site";
import styles from "./careers.module.css";

export const generateMetadata = () => pageMeta("/careers", "Careers", "Explore current marketing, sales and client support openings at Outrise Digital, including responsibilities and monthly salary ranges.");

export default function CareersPage() {
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Careers", href: "/careers" }]} />
      <Eyebrow>Careers</Eyebrow>
      <h1>Join the <span className="text-brand">Outrisers</span>.</h1>
      <p>Join the people who plan campaigns, study what converts and help clients grow.</p>
    </div></section>
    <section className="section"><div className="container">
      <h2 className="section-subtitle">Open positions</h2>
      <ul className={styles.openings}>{openings.map(role => <li key={role.slug}>
        <Link className={styles.row} href={`/careers/${role.slug}`}>
          <div><span className="functional-label">{role.team}</span><h3>{role.title}</h3>{role.experience && <span>{role.experience}</span>}<p>{role.summary}</p></div>
          <div className={styles.pay}><strong>{role.salary}</strong><span>BDT per month</span>{role.incentive && <span>+ {role.incentive}</span>}</div>
          <span className="text-link">View role</span>
        </Link>
      </li>)}</ul>
    </div></section>
  </>;
}
