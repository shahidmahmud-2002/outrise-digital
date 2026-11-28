import Link from "next/link";
import { businessTimeZone, navLinks, type SiteSettings, type Service } from "@/lib/content";
import { ContactChannels, Logo, Office } from "@/components/ui";
import { trackingIds } from "@/lib/tracking-shared";
import { PrivacyButton } from "@/components/tracking";

export function Footer({ settings, services }: { settings: SiteSettings; services: Service[] }) {
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: businessTimeZone }).format(new Date());
  const social = [{ name: "Facebook", url: settings.facebook }, { name: "LinkedIn", url: settings.linkedin }, { name: "Instagram", url: settings.instagram }, { name: "YouTube", url: settings.youtube }];
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-main">
        <div className="footer-brand"><Link href="/" aria-label={`${settings.business_name} home`}><Logo settings={settings} /></Link><p>{settings.tagline}</p><Office settings={settings} /><ContactChannels settings={settings} />
          {social.some(item => item.url) && <div className="footer-social">{social.filter(item => item.url).map(item => <a key={item.name} href={item.url} target="_blank" rel="noreferrer">{item.name}</a>)}</div>}
        </div>
        <div><h2>Explore</h2>{[...navLinks.slice(1, 2), { label: "Services", href: "/services" }, ...navLinks.slice(2)].map(item => <Link href={item.href} key={item.href}>{item.label}</Link>)}<Link href="/book-consultation">Free Strategy Call</Link></div>
        <div><h2>Core Marketing</h2>{services.filter(item => item.group === "core").map(item => <Link key={item.slug} href={`/services/${item.slug}`}>{item.title}</Link>)}</div>
        <div><h2>Growth Solutions</h2>{services.filter(item => item.group === "growth").map(item => <Link key={item.slug} href={`/services/${item.slug}`}>{item.title}</Link>)}</div>
      </div>
      <div className="footer-bottom"><p>© {year} {settings.business_name}.</p><div><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms & Conditions</Link>{Object.values(trackingIds(settings)).some(Boolean) && <PrivacyButton />}</div></div>
    </div>
  </footer>;
}
