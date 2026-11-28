import { CircleCheck, CalendarClock } from "lucide-react";
import { Breadcrumbs, Eyebrow, SectionHeading } from "@/components/ui";
import { LeadForm } from "@/components/lead-form";
import { getServices, pageMeta } from "@/lib/site";

export const generateMetadata = () => pageMeta("/book-consultation", "Free Strategy Call", "Request a free strategy call with Outrise Digital to discuss your business, customer acquisition, and marketing priorities.");

export default async function BookConsultation() {
  const services = await getServices();
  return <>
    <section className="inner-hero"><div className="container">
      <Breadcrumbs items={[{ name: "Free Strategy Call", href: "/book-consultation" }]} />
      <Eyebrow>Free strategy call</Eyebrow><h1>Find the next decision that can move your business forward.</h1>
      <p>Tell us about your goals, share a time that works for you, and we’ll be in touch to arrange the call.</p>
    </div></section>
    <section className="section section--soft"><div className="container lead-layout">
      <div><SectionHeading title="What we’ll discuss" />
        <ul className="check-list">{["Where the business stands and what you want to change", "The main obstacles to acquiring more customers", "Which questions, channels, or tests make sense to explore first", "Whether Outrise Digital is a good fit for the work"].map(item => <li key={item}><CircleCheck size={19} aria-hidden="true" />{item}</li>)}</ul>
        <div className="appointment-note"><CalendarClock size={21} aria-hidden="true" /><p>Choose a preferred time in Bangladesh Standard Time. Your appointment is confirmed when we agree on the time with you.</p></div>
      </div>
      <LeadForm services={services.map(({ slug, title }) => ({ slug, title }))} source="/book-consultation" mode="consultation" />
    </div></section>
  </>;
}
