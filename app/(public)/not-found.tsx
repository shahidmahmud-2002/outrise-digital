import { Action, Eyebrow } from "@/components/ui";

export default function NotFound() {
  return <section className="section confirmation-section"><div className="container"><div className="message-card">
    <Eyebrow>404</Eyebrow><h1>We couldn’t find that page.</h1><p>Find your way back home or explore our services.</p>
    <div className="actions"><Action href="/">Back to Home</Action><Action href="/services" variant="outline">View Services</Action></div>
  </div></div></section>;
}
