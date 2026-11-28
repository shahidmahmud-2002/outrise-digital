import Link from "next/link";
import { Breadcrumbs } from "@/components/ui";
import { getSettings, pageMeta } from "@/lib/site";

export const generateMetadata = () => pageMeta("/terms", "Terms & Conditions", "Terms for using the Outrise Digital website and submitting marketing or consultation requests.");

export default async function Terms() {
  const settings = await getSettings();
  return <div className="container legal-page">
    <Breadcrumbs items={[{ name: "Terms & Conditions", href: "/terms" }]} />
    <h1>Terms & Conditions</h1>
    <p>These terms apply to your use of the {settings.business_name} website and its inquiry and consultation forms.</p>
    <h2>Website information</h2><p>The site describes possible services and provides general educational information. The scope, pricing, access requirements, and timing of any paid engagement are agreed separately.</p>
    <h2>Audit and consultation requests</h2><p>Submitting the form gives us permission to contact you about your request. A consultation is scheduled when the time is agreed with you. Provide accurate details and share only information you are authorized to submit.</p>
    <h2>Marketing outcomes</h2><p>Results depend on your market, offer, business conditions, budget, creative, and other factors. Educational examples are labeled as illustrative. The site makes no guarantee of performance.</p>
    <h2>Intellectual property and use</h2><p>Third-party platform marks identify advertising channels and tools. Use the website lawfully and respect the rights of other people and organizations.</p>
    <h2>Questions</h2><p>Use the <Link href="/contact">contact page</Link> for questions. The <Link href="/privacy-policy">Privacy Policy</Link> describes how we handle submitted information.</p>
  </div>;
}
