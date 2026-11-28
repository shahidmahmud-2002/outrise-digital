import { notFound } from "next/navigation";
import { CircleCheck, Layers3 } from "lucide-react";
import Link from "next/link";
import { getServices, getSettings, pageMeta, siteOrigin } from "@/lib/site";
import { Action, Breadcrumbs, Conversion, Eyebrow, FAQList, SectionHeading, ServiceIcon, StructuredData } from "@/components/ui";
import { GrowthChart } from "@/components/ecosystem";
import { LeadForm } from "@/components/lead-form";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = (await getServices()).find(item => item.slug === slug);
  if (!service) notFound();
  return pageMeta(`/services/${slug}`, service.title, service.intro);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const service = services.find(item => item.slug === slug);
  if (!service) notFound();
  const href = `/services/${slug}`;
  const origin = siteOrigin();
  const related = service.related.map(item => services.find(relatedService => relatedService.slug === item)).filter(item => item !== undefined);

  return <>
    {origin && <StructuredData data={{
      "@context": "https://schema.org", "@type": "Service", name: service.title, description: service.intro, url: origin + href,
      provider: { "@id": `${origin}/#agency` }, areaServed: ["Bangladesh", "International"],
    }} />}
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Services", href: "/services" }, { name: service.title, href }]} />
      <div className="inner-hero-grid">
        <div><Eyebrow>{service.group === "core" ? "Performance marketing" : "Growth solutions"}</Eyebrow>
          <h1>{service.headline}</h1><p>{service.intro}</p>
          <div className="actions"><Action href="#service-inquiry">{settings.audit_label}</Action><Action variant="outline" href="/book-consultation">{settings.strategy_label}</Action></div>
        </div>
        <div className={`service-hero-card ${service.group === "core" ? "service-hero-card--core" : ""}`}>
          <span className="service-icon"><ServiceIcon service={service} size={31} /></span><h2>{service.title}</h2><p>{service.short}</p>
          {service.group === "core" ? <div className="service-chart"><GrowthChart theme={slug === "google-ads" ? "blue" : slug === "tiktok-ads" ? "ink" : "red"} /><span>Illustrative model</span></div>
            : <div className="service-tools-preview">{service.tools.slice(0, 3).map(tool => <span key={tool}><Layers3 size={15} aria-hidden="true" />{tool}</span>)}</div>}
        </div>
      </div>
    </div></section>
    <section className="section"><div className="container detail-split">
      <SectionHeading label="The challenge" title={service.problemTitle} intro={service.problem} />
      <div><h2 className="section-subtitle">What we can help with</h2><ul className="check-list">
        {service.capabilities.map(item => <li key={item}><CircleCheck size={19} aria-hidden="true" />{item}</li>)}
      </ul></div>
    </div></section>
    <section className="section section--soft"><div className="container">
      <SectionHeading label="Methodology" title={`How we approach ${service.title}.`} />
      <div className="method-grid">{service.workflow.map((step, index) => <article key={step.title}><span className="functional-label">Step 0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
    </div></section>
    <section className="section"><div className="container detail-split">
      <div><h2 className="section-subtitle">What this helps you do</h2><ul className="check-list">{service.benefits.map(item => <li key={item}><CircleCheck size={19} aria-hidden="true" />{item}</li>)}</ul></div>
      <div><h2 className="section-subtitle">Tools and resources</h2><div className="tool-tags">{service.tools.map(item => <span key={item}>{item}</span>)}</div></div>
    </div></section>
    {service.faqs.length > 0 && <section className="section section--soft"><div className="container faq-layout"><SectionHeading label="FAQ" title={`Questions about ${service.title}`} /><FAQList questions={service.faqs} /></div></section>}
    {related.length > 0 && <section className="section"><div className="container">
      <SectionHeading title="Related services" />
      <div className="growth-grid">{related.map(item => <Link className="growth-card" key={item.slug} href={`/services/${item.slug}`}>
        <span className="service-icon"><ServiceIcon service={item} /></span><div><h3>{item.title}</h3><p>{item.short}</p></div>
      </Link>)}</div>
    </div></section>}
    <Conversion settings={settings} />
    <section className="section section--soft" id="service-inquiry"><div className="container lead-layout">
      <SectionHeading label={service.title} title="Talk through what you want to improve." intro="Share a bit about your business and the challenge you want to address." />
      <LeadForm services={services.map(({ slug, title }) => ({ slug, title }))} source={href} mode="service" initialService={slug} />
    </div></section>
  </>;
}
