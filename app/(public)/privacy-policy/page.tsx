import Link from "next/link";
import { Breadcrumbs } from "@/components/ui";
import { getSettings, pageMeta } from "@/lib/site";

export const generateMetadata = () => pageMeta("/privacy-policy", "Privacy Policy", "How Outrise Digital collects and uses information when you use this website or submit a request.");

export default async function PrivacyPolicy() {
  const settings = await getSettings();
  return <div className="container legal-page">
    <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy-policy" }]} />
    <h1>Privacy Policy</h1>
    <p>{settings.business_name} operates this website. This policy explains how we handle information when you browse or contact us.</p>
    <h2>Information you share</h2><p>We collect the contact and business details you enter in a lead or consultation form. These can include your name, email, phone number, business name, website links, interests, budget, challenges, and preferred consultation time.</p>
    <h2>How we use it</h2><p>We use your submission to respond, assess whether our services fit your needs, and arrange a consultation if requested. Authorized staff can access submissions. We use a hosting provider, Supabase for data storage and authentication, and Resend for email delivery when configured.</p>
    <h2>Job applications</h2><p>When you apply, we store your name, email, chosen role, uploaded CV and any phone number, portfolio link, experience, salary expectation, notice period, referral source or introduction you provide. The hiring team uses this information to review your application and contact you about the role.</p>
    <h2>Cookies and measurement</h2><p>Essential storage supports security and your privacy preferences. When configured, optional analytics and advertising tools can measure visits and successful submissions if you consent. You can change your choices using the footer. Campaign measurement events omit your submitted contact details.</p>
    <h2>Retention and your choices</h2><p>We retain inquiry records while needed to follow up, manage the business relationship, or meet applicable obligations. You can ask about access, correction, or deletion using the <Link href="/contact">contact page</Link>.</p>
    <h2>Contact</h2><p>{settings.office_address}. {settings.contact_email ? <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a> : <Link href="/contact">Contact us</Link>} with questions about this policy.</p>
  </div>;
}
