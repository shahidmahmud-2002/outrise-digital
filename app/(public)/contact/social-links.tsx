import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/ui";
import type { SiteSettings } from "@/lib/content";
import styles from "./social-links.module.css";

const channels = [
  { name: "Facebook", description: "Campaign breakdowns and agency updates" },
  { name: "Instagram", description: "Reels, creative tests and studio life" },
  { name: "YouTube", description: "Performance marketing walkthroughs" },
  { name: "Behance", description: "Brand identities and design projects" },
  { name: "LinkedIn", description: "Agency news and marketing insights" },
  { name: "WhatsApp", description: "Conversations with our team" },
];

export function SocialLinks({ settings }: { settings: SiteSettings }) {
  return <section id="follow-connect" aria-labelledby="connect-title" className={styles.section}>
    <div className={`container ${styles.panel}`}>
      <div className={styles.intro}>
        <h2 id="connect-title" className={styles.kicker}>Follow &amp; connect</h2>
        <div className={styles.logo}><Logo settings={settings} /></div>
        <p className={styles.summary}>Explore the creative work, campaign lessons and people behind Outrise.</p>
      </div>
      <ul className={styles.grid}>{channels.map(({ name, description }) =>
        <li key={name}><Link href="/" className={styles.card} data-platform={name.toLowerCase()} aria-label={`${name} — Outrise Digital home`}>
          <span className={styles.icon}><Image src={`/icons/social/${name.toLowerCase()}.svg`} width={22} height={22} unoptimized alt="" /></span>
          <strong>{name}</strong><span className={styles.detail}>{description}</span>
        </Link></li>
      )}</ul>
    </div>
  </section>;
}
