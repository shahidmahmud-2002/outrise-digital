import Image from "next/image";
import Link from "next/link";
import {
  ChartNoAxesCombined, CodeXml, Crosshair, Fingerprint, Focus, MapPin, ScanLine, Video,
} from "lucide-react";
import type { ReactNode } from "react";
import type { FAQ, Service, SiteSettings } from "@/lib/content";
import { PlatformIcon } from "@/components/platform-icons";
import { imageUrl, siteOrigin } from "@/lib/site";

export function Logo({ settings, symbol = false }: { settings: SiteSettings; symbol?: boolean }) {
  const fallback = symbol ? "/icons/temporary-symbol.svg" : "/images/brand/temporary-wordmark.svg";
  const src = (symbol ? settings.favicon : settings.logo) || fallback;
  return <Image className={symbol ? "brand-symbol" : "wordmark"} src={src} alt={settings.business_name} width={symbol ? 42 : 180} height={symbol ? 42 : 45} unoptimized />;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="eyebrow"><span aria-hidden="true" />{children}</div>;
}

export function Action({ href, children, variant = "primary", event = "cta_click" }: {
  href: string; children: ReactNode; variant?: "primary" | "outline" | "white" | "glass"; event?: string;
}) {
  return <Link href={href} className={`button button--${variant}`} data-event={event}>{children}</Link>;
}

export function SectionHeading({ label, title, intro, center = false }: {
  label?: string; title: string; intro?: string; center?: boolean;
}) {
  return <div className={`section-heading${center ? " section-heading--center" : ""}`}>
    {label && <Eyebrow>{label}</Eyebrow>}
    <h2>{title}</h2>
    {intro && <p>{intro}</p>}
  </div>;
}

const growthIcons = {
  branding: Fingerprint,
  "website-development": CodeXml,
  "creative-content": Focus,
  "video-production": Video,
  "growth-advisory": ChartNoAxesCombined,
  "conversion-tracking": ScanLine,
};

export function ServiceIcon({ service, size = 24 }: { service: Pick<Service, "slug" | "group">; size?: number }) {
  if (["meta-ads", "google-ads", "tiktok-ads"].includes(service.slug)) return <PlatformIcon slug={service.slug} size={size} />;
  const Icon = growthIcons[service.slug as keyof typeof growthIcons] ?? Crosshair;
  return <Icon width={size} height={size} aria-hidden="true" />;
}

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const trail = [{ name: "Home", href: "/" }, ...items];
  const origin = siteOrigin();
  return <>
    {origin && <StructuredData data={{
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: trail.map((item, i) => ({
        "@type": "ListItem", position: i + 1, name: item.name, item: new URL(item.href, origin).href,
      })),
    }} />}
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
      {trail.map((item, index) => <li key={item.href}>
        {index === trail.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.href}>{item.name}</Link>}
      </li>)}
    </ol></nav>
  </>;
}

export function StructuredData({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function FAQList({ questions }: { questions: FAQ[] }) {
  return <div className="faq-list">{questions.map((item, index) => <details key={`${item.question}-${index}`} className="faq">
    <summary><span>{item.question}</span><span className="faq-plus" aria-hidden="true" /></summary>
    <div className="faq-body"><p>{item.answer}</p></div>
  </details>)}</div>;
}

export function Conversion({ settings }: { settings: SiteSettings }) {
  return <section className="conversion">
    <div className="container conversion-inner">
      <div className="conversion-art" aria-hidden="true"><span /><span /><span /></div>
      <div><h2>{settings.conversion_heading}</h2><p>{settings.conversion_intro}</p></div>
      <div className="actions">
        <Action variant="white" href="/book-consultation">{settings.strategy_label}</Action>
        <Action variant="glass" href="/contact">{settings.contact_label}</Action>
      </div>
    </div>
  </section>;
}

export function FounderPortrait({ settings }: { settings: SiteSettings }) {
  const portrait = imageUrl(settings.founder_portrait);
  return <figure className="founder-portrait">
    {portrait ? <Image src={portrait} alt={settings.founder_name} width={760} height={840} sizes="(max-width: 767px) 92vw, 40vw" unoptimized={portrait.startsWith("http")} />
      : <div className="portrait-placeholder" role="img" aria-label="Temporary founder portrait placeholder">
        <div className="portrait-grid" aria-hidden="true" /><span aria-hidden="true">{settings.founder_name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>
        <small>Founder portrait placeholder</small>
      </div>}
    <figcaption><span>{settings.founder_name}</span><span>{settings.founder_role}</span></figcaption>
  </figure>;
}

export function Office({ settings }: { settings: SiteSettings }) {
  return <address className="office"><MapPin aria-hidden="true" size={19} /><span>{settings.office_address}</span></address>;
}

export function ContactChannels({ settings }: { settings: SiteSettings }) {
  return <div className="contact-channels">
    {settings.contact_email && <a data-event="email_click" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>}
    {settings.phone && <a data-event="phone_click" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a>}
    {settings.whatsapp && <a data-event="whatsapp_click" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>}
  </div>;
}
