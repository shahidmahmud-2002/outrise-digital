import { CircleCheck } from "lucide-react";
import { Action, Breadcrumbs, Conversion, Eyebrow, FounderPortrait, SectionHeading } from "@/components/ui";
import { GrowthProcess } from "@/components/home-interactives";
import { getSettings, pageMeta } from "@/lib/site";

const values = [
  ["Clarity", "Make the business goal, measurement, and next decision easy to understand."],
  ["Accountability", "Take responsibility for the work and explain the choices behind it."],
  ["Research", "Understand the customer, offer, and market before proposing a campaign."],
  ["Continuous learning", "Use results to improve the next question, test, and creative brief."],
  ["Transparency", "Share the evidence, limits, and reasoning behind material changes."],
  ["Strategic execution", "Give every channel and task a specific role in the growth plan."],
];

export const generateMetadata = () => pageMeta("/about", "About", "Meet Shahid Mahmud and learn how Outrise Digital approaches performance marketing and growth strategy in Dhaka, Bangladesh.");

export default async function About() {
  const settings = await getSettings();
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "About", href: "/about" }]} />
      <Eyebrow>About {settings.business_name}</Eyebrow><h1>{settings.tagline}</h1>
      <p>{settings.business_name} is a performance marketing and growth agency based in Dhaka. We work with founders and businesses in Bangladesh and abroad to understand what drives customer acquisition and make better decisions about where to invest.</p>
      <div className="actions"><Action href="/book-consultation">{settings.strategy_label}</Action></div>
    </div></section>
    <section className="section founder-section"><div className="container founder-layout">
      <FounderPortrait settings={settings} />
      <div><SectionHeading label="Meet the founder" title={settings.founder_heading} /><p>{settings.founder_bio}</p><p>{settings.founder_message}</p>
        <p className="founder-signoff">{settings.founder_name}</p>
      </div>
    </div></section>
    <section className="section section--soft"><div className="container detail-split">
      <SectionHeading label="Our mission" title="Help businesses make better marketing decisions." intro={settings.mission} />
      <SectionHeading label="Our vision" title="Grow alongside ambitious businesses." intro={settings.vision} />
    </div></section>
    <section className="section"><div className="container">
      <SectionHeading label="Core values" title="How we approach the work." />
      <div className="method-grid values-grid">{values.map(([title, text]) => <article key={title}><CircleCheck size={21} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>
    <section className="section section--soft"><div className="container">
      <SectionHeading label="Our methodology" title={settings.process_heading} /><GrowthProcess />
    </div></section>
    <Conversion settings={settings} />
  </>;
}
