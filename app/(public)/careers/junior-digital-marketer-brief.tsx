import styles from "./job.module.css";

export function JuniorDigitalMarketerBrief() {
  return <>
    <section><h2>What you’ll do</h2>
      <ol className={styles.tasks}>
        <li>Help senior marketers plan, build and launch campaigns across Meta, Google and TikTok. Choose objectives for sales, lead generation, engagement or traffic.</li>
        <li>Check spend, budget pacing and campaign results each day. Flag changes, investigate the cause and work with a senior marketer on the next adjustment.</li>
        <li>Research industries, competitors, audiences and buying behavior. Use what you find to suggest hooks, offers, messages and ad formats worth testing.</li>
        <li>Work with content strategists, copywriters, designers and video producers to build creative variations. Help run structured tests and record which ads perform best.</li>
        <li>Keep campaign records in Google Sheets or Excel. Prepare daily and weekly reports that explain what changed, what you learned and what the team should investigate.</li>
      </ol>
    </section>
    <section><h2>What you’ll bring</h2>
      <div className={styles.skillGroups}>
        <div><h3>Paid advertising fundamentals</h3>
          <p>You understand the basics of Meta Ads, Google Ads, marketing funnels and customer acquisition. You know your way around Meta Ads Manager, Meta Business Suite and Business Manager. Familiarity with TikTok Ads is a plus.</p>
        </div>
        <div><h3>Creative and customer research</h3>
          <p>You can compare competitor ads, identify a customer’s pain point and explain how a different angle, hook or format could speak to that audience.</p>
        </div>
        <div><h3>Campaign measurement</h3>
          <p>You can use Sheets and Excel to report on ROAS, CPA, CPL, CTR, CPC, CPM and conversion rate. Basic knowledge of Meta Pixel, Conversions API and conversion tracking is a plus.</p>
        </div>
      </div>
    </section>
    <section><h2>What matters most to us</h2>
      <p>Bring curiosity, clear communication and the discipline to follow through. When one ad outperforms another, we want you to ask what influenced the customer, check the data and suggest a test. Stay curious about platform changes, marketing trends and new tools, and share what you learn with the team.</p>
    </section>
    <section><h2>What you’ll learn</h2>
      <ul className={styles.benefits}>
        <li>Plan paid campaigns on Meta, Google and TikTok using market research, competitor analysis and consumer psychology.</li>
        <li>Build a content strategy, develop distinct creative concepts and design experiments that show which ideas work.</li>
        <li>Diagnose campaigns using performance reports, conversion tracking and attribution. Learn how to adjust budgets, optimize delivery and scale profitable e-commerce and D2C campaigns.</li>
      </ul>
    </section>
    <section><h2>What we offer</h2>
      <p>Work on real client campaigns across industries and business models, with guidance from experienced marketers and a creative team you can learn alongside. As your skills develop, you’ll have opportunities to take on more advanced performance marketing work and progress based on your results and professional development.</p>
    </section>
  </>;
}
