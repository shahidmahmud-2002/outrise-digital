import Link from "next/link";
import { GrowthChart } from "@/components/ecosystem";
import { ServiceIcon } from "@/components/ui";
import type { Service } from "@/lib/content";

export function CoreServices({ services }: { services: Service[] }) {
  return <div className="core-grid">
    {services.map((service, index) => <article className={`core-card core-card--${service.slug}`} key={service.slug}>
      <div className="core-card-head"><span className="service-icon"><ServiceIcon service={service} /></span><span className="core-index">0{index + 1}</span></div>
      <div className="core-art"><GrowthChart theme={service.slug === "google-ads" ? "blue" : service.slug === "tiktok-ads" ? "ink" : "red"} /></div>
      <h3>{service.title}</h3><p>{service.short}</p>
      <ul>{service.capabilities.slice(0, 3).map(item => <li key={item}>{item}</li>)}</ul>
      <Link className="text-link" href={`/services/${service.slug}`}>Learn More About {service.title}</Link>
    </article>)}
  </div>;
}

export function GrowthServices({ services }: { services: Service[] }) {
  return <div className="growth-grid">
    {services.map(service => <Link className="growth-card" key={service.slug} href={`/services/${service.slug}`}>
      <span className="service-icon"><ServiceIcon service={service} /></span><div><h3>{service.title}</h3><p>{service.short}</p></div>
    </Link>)}
  </div>;
}
