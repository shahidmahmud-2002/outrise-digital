import { SocialLinks } from "./social-links";
import { Action, Breadcrumbs, ContactChannels, Eyebrow, Logo, Office, SectionHeading } from "@/components/ui";
import { LeadForm } from "@/components/lead-form";
import { getServices, getSettings, pageMeta } from "@/lib/site";

export const generateMetadata = () => pageMeta("/contact", "Contact", "Tell Outrise Digital about your business and get in touch about performance marketing, creative, or growth strategy.");

export default async function Contact() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  return <>
    <section className="inner-hero contact-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      <Eyebrow>Contact {settings.business_name}</Eyebrow><h1>Where is growth getting stuck?</h1>
      <p>Tell us what you want to improve. We’ll review your request and get back to you to discuss what makes sense for the business.</p>
    </div></section>
    <section className="contact-inquiry section--soft"><div className="container lead-layout">
      <div><SectionHeading title="Get in touch" /><div className="contact-card"><Logo settings={settings} /><Office settings={settings} /><ContactChannels settings={settings} /></div>
        <div className="section-action"><Action href="/book-consultation" variant="outline">{settings.strategy_label}</Action></div>
      </div>
      <LeadForm services={services.map(({ slug, title }) => ({ slug, title }))} source="/contact" mode="contact" />
    </div></section>
    <SocialLinks settings={settings} />
  </>;
}
