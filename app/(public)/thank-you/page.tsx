import { CircleCheck } from "lucide-react";
import { Action } from "@/components/ui";
import { pageMeta } from "@/lib/site";

type Props = { searchParams: Promise<{ type?: string | string[] }> };
export const generateMetadata = () => pageMeta("/thank-you", "Thank You", "Your request has been received.", true);

export default async function ThankYou({ searchParams }: Props) {
  const { type } = await searchParams;
  const consultation = type === "consultation";
  return <section className="section confirmation-section"><div className="container"><div className="message-card">
    <CircleCheck size={44} aria-hidden="true" /><h1>{consultation ? "Strategy call request received." : "Thank you for reaching out."}</h1>
    <p>{consultation ? "We’ll review your details and get in touch to agree on an appointment time." : "We’ll review your business details and follow up using the contact information you shared."}</p>
    <div className="actions"><Action href="/">Back to Home</Action><Action href="/services" variant="outline">View Services</Action></div>
  </div></div></section>;
}
