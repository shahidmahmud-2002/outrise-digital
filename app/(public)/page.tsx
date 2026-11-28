import Link from "next/link";
import { BadgeCheck, BookOpenCheck, Box, ChartNoAxesCombined, CircuitBoard, CircleCheck, Coffee, Focus, Globe2, HeartPulse, Layers3, MapPin, ScanLine, ShoppingBag, Sparkles, Store, Target, Zap } from "lucide-react";
import { getFaqs, getPosts, getServices, getSettings, pageMeta } from "@/lib/site";
import { industries } from "@/lib/content";
import { Action, Conversion, Eyebrow, FAQList, FounderPortrait, Office, SectionHeading } from "@/components/ui";
import { CoreServices, GrowthServices } from "@/components/service-cards";
import { CustomerOrbit } from "@/components/customer-orbit";
import { Ecosystem } from "@/components/ecosystem";
import { PlatformIcon } from "@/components/platform-icons";
import { GrowthProcess, PainPoints } from "@/components/home-interactives";
import { LazyIntelligence } from "@/components/lazy-intelligence";
import { LeadForm } from "@/components/lead-form";
import { ArticleGrid } from "@/components/articles";

export const generateMetadata = () => pageMeta("/", "Outrise Digital", "");

const platformRoles: Record<string, { name: string; description: string }> = {
  "meta-ads": { name: "Meta", description: "Reach and convert customers across Facebook and Instagram." },
  "google-ads": { name: "Google", description: "Meet buyers when they are actively searching for what you sell." },
  "tiktok-ads": { name: "TikTok", description: "Create demand with short-form video that gives people a reason to act." },
};

const industryIcons = [ShoppingBag, Sparkles, Coffee, CircuitBoard, HeartPulse, Box, BookOpenCheck, Store, Globe2];
const principles = [
  ["Business-first marketing", "We begin with margins, capacity, and how customers buy."],
  ["Data-driven decision-making", "Every change has a question and a way to test it."],
  ["Creative and media alignment", "What we learn from buying media informs the next creative brief."],
  ["Transparent communication", "Know what we changed, what we learned, and what we will do next."],
  ["Research before execution", "Understand the market and the offer before committing spend."],
  ["Structured experimentation", "Test ideas in a way that helps you decide what to keep."],
  ["Profit-focused optimization", "Assess campaign decisions against their effect on the business."],
  ["Sustainable scaling", "Expand when demand, acquisition costs, and operations support it."],
];
const technologies = [
  ["Meta Ads Manager", Target], ["Google Ads", Zap], ["TikTok Ads Manager", Layers3],
  ["Google Analytics 4", ChartNoAxesCombined], ["Google Tag Manager", ScanLine],
  ["Google Merchant Center", ShoppingBag], ["Looker Studio", Focus], ["Meta Conversions API", CircuitBoard],
  ["Shopify", Store], ["WooCommerce", ShoppingBag],
] as const;

export default async function Home() {
  const [settings, services, questions, posts] = await Promise.all([getSettings(), getServices(), getFaqs(), getPosts()]);
  const core = services.filter(service => service.group === "core");
  const growth = services.filter(service => service.group === "growth");
  const platforms = core.filter(service => platformRoles[service.slug]);

  return <>
    <section className="hero">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <Eyebrow>{settings.hero_eyebrow}</Eyebrow>
          <h1>{settings.hero_first_line}<br />{settings.hero_second_line} <em>{settings.hero_highlight}</em></h1>
          <p>{settings.hero_intro}</p>
          <div className="actions hero-actions"><Action href="/#growth-audit">{settings.audit_label}</Action><Action variant="outline" href="/services">{settings.explore_label}</Action></div>
          <div className="hero-audience"><span><BadgeCheck size={17} aria-hidden="true" />Built for D2C & e-commerce</span><span><MapPin size={16} aria-hidden="true" />Based in Dhaka</span></div>
        </div>
        {platforms.length > 0 && <div className="hero-visual"><Ecosystem published={platforms.map(service => service.slug)} /></div>}
      </div>
    </section>

    {platforms.length > 0 && <section className="section platform-section">
      <div className="container">
        <SectionHeading label="Paid media platforms" title={settings.platform_heading} center />
        <div className="platform-grid">
          {platforms.map(service => <Link className="platform-card" href={`/services/${service.slug}`} key={service.slug}>
            <span className={`platform-badge platform-badge--${service.slug}`}><PlatformIcon slug={service.slug} size={28} /></span>
            <div><h3>{platformRoles[service.slug].name}</h3><p>{platformRoles[service.slug].description}</p></div>

          </Link>)}
        </div>
      </div>
    </section>}

    <section className="section section--soft"><div className="container">
      <SectionHeading label="Growth challenges" title={settings.pain_heading} intro={settings.pain_intro} />
      <PainPoints />
    </div></section>

    {core.length > 0 && <section className="section" id="performance-marketing"><div className="container">
      <SectionHeading label="Performance marketing" title={settings.core_heading} intro={settings.core_intro} />
      <CoreServices services={core} />
      {platforms.length > 0 && <CustomerOrbit platforms={platforms.map(({ slug, title }) => ({ slug, title }))} />}
    </div></section>}

    {growth.length > 0 && <section className="section section--soft"><div className="container">
      <SectionHeading label="Growth solutions" title={settings.growth_heading} intro={settings.growth_intro} />
      <GrowthServices services={growth} />
    </div></section>}

    <section className="section process-section" id="process"><div className="container">
      <SectionHeading label="Our process" title={settings.process_heading} intro={settings.process_intro} />
      <GrowthProcess />
    </div></section>

    <section className="section section--soft"><div className="container intelligence-layout">
      <SectionHeading label="Marketing intelligence" title={settings.intelligence_heading} intro={settings.intelligence_intro} />
      <LazyIntelligence />
    </div></section>

    <section className="section"><div className="container">
      <SectionHeading label="Who we serve" title={settings.industries_heading} intro={settings.industries_intro} />
      <div className="industry-grid">{industries.map((industry, index) => {
        const Icon = industryIcons[index];
        return <div key={industry}><Icon size={22} aria-hidden="true" /><span>{industry}</span></div>;
      })}</div>
    </div></section>

    <section className="section why-section"><div className="container why-layout">
      <SectionHeading label="Why Outrise Digital" title={settings.reasons_heading} intro={settings.reasons_intro} />
      <div className="principles">{principles.map(([title, description]) => <div key={title}><CircleCheck size={19} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></div>)}</div>
    </div></section>

    <section className="section founder-section"><div className="container founder-layout">
      <FounderPortrait settings={settings} />
      <div>
        <SectionHeading label="Meet the founder" title={settings.founder_heading} />
        <p>{settings.founder_bio}</p><p>{settings.founder_message}</p>
        <p className="founder-signoff">{settings.founder_name}</p>
        <Action href="/about" variant="outline">Learn More About Outrise</Action>
      </div>
    </div></section>

    <section className="section section--soft"><div className="container">
      <SectionHeading label="Tools & technologies" title={settings.tools_heading} />
      <div className="tech-grid">{technologies.map(([name, Icon]) => <div key={name}><Icon size={21} aria-hidden="true" /><span>{name}</span></div>)}</div>
    </div></section>

    {posts.length > 0 && <section className="section"><div className="container">
      <SectionHeading label="Insights" title={settings.insights_heading} />
      <ArticleGrid posts={posts.slice(0, 3)} /><div className="section-action"><Action href="/blog" variant="outline">Explore Insights</Action></div>
    </div></section>}

    {questions.length > 0 && <section className="section faq-section"><div className="container faq-layout">
      <SectionHeading label="Frequently asked questions" title={settings.faq_heading} />
      <FAQList questions={questions} />
    </div></section>}

    <Conversion settings={settings} />

    <section className="section section--soft" id="growth-audit"><div className="container lead-layout">
      <div><SectionHeading label="Free growth audit" title={settings.contact_heading} intro={settings.contact_intro} /><Office settings={settings} /></div>
      <LeadForm services={services.map(({ slug, title }) => ({ slug, title }))} source="/" mode="audit" />
    </div></section>
  </>;
}
