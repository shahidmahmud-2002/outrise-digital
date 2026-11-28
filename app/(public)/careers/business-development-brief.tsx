import styles from "./job.module.css";

const tasks = [
  "Answer Messenger and WhatsApp enquiries within 1–2 minutes. Close Micro SME accounts with ad budgets under $300/month toward a monthly revenue target of BDT 200,000.",
  "Understand each prospect’s business model, sales bottlenecks and growth goals. Recommend a marketing plan that addresses those needs.",
  "Qualify D2C, e-commerce and enterprise leads spending $300/month or more and hand promising opportunities to senior business development and marketing colleagues.",
  "Verify advance payments through bKash, Nagad or the bank. Secure Facebook Page and Business Manager permissions within 15 minutes of confirmation.",
  "Record client objectives, campaign briefs and onboarding details in the CRM so the delivery team can start within 30 minutes.",
  "Respond to existing clients within 20–40 minutes and coordinate with marketing, creative and funnel teams to resolve issues.",
  "Keep lead stages, payment confirmations and follow-up schedules accurate and current in the CRM.",
  "Report daily activity, sales, revenue, onboarding and pipeline progress before the end of each working day.",
];
const benefits = [
  "BDT 15,000–18,000 fixed monthly pay, based on experience and skills, plus incentives for sales conversions and client retention.",
  "Uncapped 5% commission on verified monthly revenue above BDT 200,000. At BDT 500,000 in revenue, commission is BDT 15,000, bringing earnings to BDT 33,000 at the top base salary.",
  "Annual performance review after 12 consecutive months, with eligibility for a 5%–25% salary increase.",
  "Paid annual, casual and sick leave, plus government holidays, after employment confirmation.",
  "Hands-on training in performance marketing, sales and CRM, with exposure to Meta, Google and TikTok campaigns for D2C and e-commerce clients.",
  "Progression to Senior Business Development or Team Lead based on results and capability.",
];
export function BusinessDevelopmentBrief() {
  return <>
    <section><h2>Major tasks</h2><ol className={styles.tasks}>{tasks.map(task => <li key={task}>{task}</li>)}</ol></section>
    <section><h2>What you will get</h2><ul className={styles.benefits}>{benefits.map(item => <li key={item}>{item}</li>)}</ul></section>
    <details className={styles.qualifications}><summary>Qualifications and skills</summary>
      <ul className={styles.benefits}>
        <li>Practical experience in business development, customer service, e-commerce, relationship management or phone sales.</li>
        <li>Confidence using Meta Business Suite, Facebook Page permissions, messaging CTAs, WhatsApp Business and CRM tools.</li>
        <li>Strong spoken Bengali, professional written English and the ability to type efficiently while managing multiple conversations.</li>
        <li>Skill in identifying business needs, pitching solutions, negotiating, handling objections and closing sales.</li>
        <li>Accurate records, disciplined follow-up and the ability to follow SOPs, spot problems and take ownership with minimal supervision.</li>
      </ul>
    </details>
  </>;
}
