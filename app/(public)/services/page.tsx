import { Action, Breadcrumbs, Conversion, Eyebrow, SectionHeading } from "@/components/ui";
import { CoreServices, GrowthServices } from "@/components/service-cards";
import { getServices, getSettings, pageMeta } from "@/lib/site";

export const generateMetadata = () => pageMeta("/services", "Performance Marketing Services", "Explore Outrise Digital’s Meta Ads, Google Ads, TikTok Ads, and growth services.");

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const core = services.filter(service => service.group === "core");
  const growth = services.filter(service => service.group === "growth");
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Services", href: "/services" }]} />
      <Eyebrow>Our services</Eyebrow><h1>Customer acquisition, backed by better marketing decisions.</h1>
      <p>From paid advertising to the website and creative behind it, find the right help for the part of your business you want to grow.</p>
      <div className="actions"><Action href="/#growth-audit">{settings.audit_label}</Action></div>
    </div></section>
    {core.length > 0 && <section className="section"><div className="container">
      <SectionHeading label="Core marketing" title="Performance marketing" intro="Choose a channel based on how buyers discover and purchase what you sell." /><CoreServices services={core} />
    </div></section>}
    {growth.length > 0 && <section className="section section--soft"><div className="container">
      <SectionHeading label="Growth solutions" title="Build what better campaigns depend on." /><GrowthServices services={growth} />
    </div></section>}
    {!services.length && <section className="section"><div className="container"><p>Explore your options with us on a strategy call.</p></div></section>}
    <Conversion settings={settings} />
  </>;
}
