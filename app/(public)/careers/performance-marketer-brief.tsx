import styles from "./job.module.css";

const capabilities = [
  {
    title: "Paid media & acquisition",
    skills: [
      "Bring at least two years of hands-on media buying and paid advertising experience. You should know Meta Ads and Google Ads well and be comfortable working in TikTok Ads.",
      "Independently plan, launch, optimize and scale campaigns for e-commerce and D2C brands, lead generation, app installs and conversions across industries and markets.",
      "Map the customer journey, segment audiences and choose acquisition strategies and attribution models that fit the funnel.",
    ],
  },
  {
    title: "Research & creative testing",
    skills: [
      "Research the market, competitors and customer behavior to understand what motivates a purchase.",
      "Turn consumer psychology into testable creative angles, hooks, messages, offers and content formats. Work with content strategists, copywriters, designers and video producers to test distinct creative concepts.",
      "Understand how Meta’s Andromeda system and creative-led approaches affect campaign planning. Use structured experiments to learn which ideas resonate with each audience.",
    ],
  },
  {
    title: "Measurement & profitable scaling",
    skills: [
      "Use ROAS, CPA, CAC and CPL to assess acquisition costs and returns. Read CTR, CPM and CVR together to locate bottlenecks and decide what to test next.",
      "Understand conversion tracking with Meta Pixel, Meta Conversions API, Google Analytics 4 (GA4) and Google Tag Manager.",
      "Allocate and pace budgets, forecast performance and decide when the economics support scaling a campaign.",
    ],
  },
];

export function PerformanceMarketerBrief() {
  return <>
    <section><h2>What we’re looking for</h2>
      <div className={styles.skillGroups}>{capabilities.map(group => <div key={group.title}>
        <h3>{group.title}</h3>
        <ul className={styles.benefits}>{group.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      </div>)}</div>
    </section>
    <section><h2>Why these skills matter</h2>
      <p>As ad platforms automate more of campaign delivery, your judgment matters most in deciding whom to reach, what to say and how to measure the result. At Outrise Digital, that starts with the client’s business. A campaign can generate more clicks while acquisition costs rise. We want you to spot that gap, investigate the cause and use what you learn to grow profitably.</p>
    </section>
    <section><h2>Who we want on our team</h2>
      <ul className={styles.benefits}>
        <li>You think like a strategist and execute like a media buyer. You can connect a budget decision to the client’s margins and growth goals.</li>
        <li>When results fall short, you investigate the audience, message, offer, tracking and funnel, then turn customer insights and performance data into a clear next step.</li>
        <li>You take ownership of business outcomes, share what experiments teach you and adapt as platforms and customer behavior change.</li>
      </ul>
    </section>
  </>;
}
