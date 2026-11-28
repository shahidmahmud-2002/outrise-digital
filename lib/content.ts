export type FAQ = { question: string; answer: string };
export type Service = {
  slug: string;
  group: "core" | "growth";
  title: string;
  short: string;
  headline: string;
  intro: string;
  problemTitle: string;
  problem: string;
  capabilities: string[];
  workflow: { title: string; text: string }[];
  benefits: string[];
  tools: string[];
  faqs: FAQ[];
  related: string[];
};

export const services: Service[] = [
  {
    slug: "meta-ads", group: "core", title: "Meta Ads",
    short: "Turn audience attention into customer acquisition.",
    headline: "Build a repeatable way to acquire customers on Meta.",
    intro: "Run Facebook and Instagram campaigns around what a new customer is worth to your business. Align the offer, creative, targeting, and measurement so you can see which campaigns deserve more budget.",
    problemTitle: "When sales stall, the answer starts before the ad.",
    problem: "A crowded account, tired creative, and an unclear offer can all push acquisition costs up. We look at the customer journey from the first impression to checkout so you can put your budget against the right problem.",
    capabilities: ["Facebook and Instagram advertising", "Full-funnel campaign architecture and budget allocation", "Audience and customer research", "Creative concept and offer testing", "Prospecting and customer acquisition", "Retargeting by purchase intent", "Meta Pixel and Conversions API measurement", "Campaign optimization, reporting, and scaling"],
    workflow: [
      { title: "Review the account and offer", text: "We map spend, creative angles, customer segments, margins, and the route to purchase." },
      { title: "Give each campaign a job", text: "We set acquisition and retargeting roles, choose creative hypotheses, and agree on a test budget." },
      { title: "Scale what holds up", text: "We review acquisition cost, purchase quality, and creative fatigue before shifting or increasing spend." },
    ],
    benefits: ["Know which offers and creative angles earn more investment", "Make acquisition costs easier to interpret", "Build a testing rhythm you can maintain as spend grows"],
    tools: ["Meta Ads Manager", "Events Manager", "Meta Pixel", "Meta Conversions API", "GA4"],
    faqs: [
      { question: "Can you take over an existing ad account?", answer: "Yes. We review its campaign history, tracking, and account access first so the transition protects useful data and current campaigns." },
      { question: "How do you know an ad is ready to scale?", answer: "We look for repeatable acquisition at an acceptable cost, enough conversion volume, and healthy margins and fulfillment capacity." },
    ],
    related: ["creative-content", "conversion-tracking", "website-development"],
  },
  {
    slug: "google-ads", group: "core", title: "Google Ads",
    short: "Capture purchase intent and convert demand into revenue.",
    headline: "Show up when people are ready to buy.",
    intro: "Build a Google Ads program around the searches, products, and audiences that matter to your business. Give each campaign a clear role and tie spend to the actions that generate revenue.",
    problemTitle: "More searches can mean more wasted spend.",
    problem: "Broad queries, weak product feeds, and multiple campaigns chasing the same demand can make an account look busy while profitable orders stay flat. We isolate where demand is real and where budget is leaking.",
    capabilities: ["Google Search and keyword research", "Google Shopping and Merchant Center setup", "Performance Max campaign management", "YouTube advertising", "Display and remarketing", "Query reviews and negative keyword management", "Conversion value tracking", "Budget management, campaign optimization, and reporting"],
    workflow: [
      { title: "Map demand", text: "We review search terms, competition, landing pages, and product feed quality." },
      { title: "Separate intent and budget", text: "We organize brand, non-brand, and product campaigns around business priorities." },
      { title: "Improve relevance and margin", text: "We refine queries, assets, and value signals using the outcomes each campaign produces." },
    ],
    benefits: ["Reach buyers closer to purchase", "Reduce spend on irrelevant queries", "Understand which products and campaigns deserve more budget"],
    tools: ["Google Ads", "Google Merchant Center", "Keyword Planner", "GA4", "Google Tag Manager"],
    faqs: [
      { question: "Should I start with Search or Performance Max?", answer: "It depends on your catalog, measurement quality, and the kind of demand you have. Search offers direct control over intent. Performance Max can work across placements when the inputs and conversion signals are reliable." },
      { question: "Can you help with rejected products in Merchant Center?", answer: "We can review feed quality and policy diagnostics and help correct eligible product data. Google makes approval decisions." },
    ],
    related: ["conversion-tracking", "website-development", "meta-ads"],
  },
  {
    slug: "tiktok-ads", group: "core", title: "TikTok Ads",
    short: "Build demand through creative-first performance marketing.",
    headline: "Turn attention into a reason to buy.",
    intro: "Find short-form ideas that earn attention and give viewers a reason to act. Test hooks, product demonstrations, and offers together with conversion measurement so your team knows what to make next.",
    problemTitle: "A video can get views and still leave the business standing still.",
    problem: "An attention-grabbing opening helps people stop scrolling. An effective ad also needs a clear product story, proof, and a next step that feels natural for the audience.",
    capabilities: ["TikTok campaign management", "Creative-first advertising strategy", "Short-form video and hook concepts", "UGC-style creative planning", "Audience and creative testing", "Conversion optimization", "TikTok Pixel and event setup", "Performance analytics and campaign scaling"],
    workflow: [
      { title: "Study the feed and the customer", text: "We research category language, customer questions, and credible ways to demonstrate the offer." },
      { title: "Test distinct ideas", text: "We pair different hooks and creative formats with clear hypotheses and conversion events." },
      { title: "Develop the strongest angles", text: "We use performance and audience response to brief the next round of videos and decide what to scale." },
    ],
    benefits: ["Give creative production a measurable purpose", "Build demand while learning which stories resonate", "Connect short-form attention with downstream actions"],
    tools: ["TikTok Ads Manager", "TikTok Creative Center", "TikTok Pixel", "TikTok Events API"],
    faqs: [
      { question: "Do I need an established TikTok following?", answer: "An established following can help you learn what resonates. Paid campaigns can test new creative with people beyond your existing audience." },
      { question: "How much video do we need?", answer: "Start with enough distinct ideas to compare hooks and formats. The right cadence depends on spend, category, and how quickly existing creative loses effectiveness." },
    ],
    related: ["video-production", "creative-content", "conversion-tracking"],
  },
  {
    slug: "branding", group: "growth", title: "Brand Strategy",
    short: "Give buyers a clear reason to choose you.",
    headline: "Make your difference easy to recognize.",
    intro: "Define who you serve, what makes your offer worth choosing, and how that shows up in language, visual identity, and packaging.",
    problemTitle: "An unclear position makes every ad work harder.",
    problem: "When competing offers sound alike, buyers default to price. A stronger position gives creative, product pages, and packaging a clear story to tell.",
    capabilities: ["Category positioning", "Customer and competitor research", "Brand and offer messaging", "Visual identity direction", "Brand communication strategy", "Packaging direction"],
    workflow: [{ title: "Find the buying reason", text: "We identify what your best-fit buyers value and which differences matter in the category." }, { title: "Write a clear position", text: "We turn the research into a practical messaging and identity brief." }, { title: "Apply it where people decide", text: "We develop direction for ads, landing pages, and the product experience." }],
    benefits: ["Make your value easier to explain", "Create a consistent direction for ads and design", "Build a stronger reason to choose your offer"],
    tools: ["Positioning brief", "Messaging hierarchy", "Visual identity guidelines"],
    faqs: [{ question: "Can you refresh an existing brand?", answer: "Yes. We start with the assets and equity you already have and identify which elements need clearer direction." }],
    related: ["creative-content", "website-development", "meta-ads"],
  },
  {
    slug: "website-development", group: "growth", title: "Website Development",
    short: "Make the next step clear when shoppers land.",
    headline: "Build a store that earns the traffic you send it.",
    intro: "Develop a fast, mobile-first store or landing page that explains the offer, answers purchase questions, and makes checkout straightforward.",
    problemTitle: "Paid traffic exposes every obstacle in the purchase journey.",
    problem: "A slow product page or an unexpected fee at checkout can cost a sale that the ad did its job to earn. We focus on the steps that matter to shoppers.",
    capabilities: ["E-commerce website development", "Shopify and WooCommerce builds", "Custom Next.js websites", "Conversion-focused landing pages", "Mobile performance optimization", "Product page and checkout optimization"],
    workflow: [{ title: "Review buying friction", text: "We inspect acquisition pages and checkout on the devices your shoppers use." }, { title: "Build around the buying journey", text: "We prioritize product clarity, strong calls to action, and quick, readable layouts." }, { title: "Measure after release", text: "We validate key events and compare how people move from product page to purchase." }],
    benefits: ["Give paid visitors a clearer next step", "Reduce avoidable checkout friction", "Make performance and conversion measurement easier"],
    tools: ["Shopify", "WooCommerce", "Next.js", "GA4", "PageSpeed Insights"],
    faqs: [{ question: "Can you improve my current site?", answer: "Yes. We identify improvements your existing platform can support before recommending any rebuild." }],
    related: ["conversion-tracking", "google-ads", "branding"],
  },
  {
    slug: "creative-content", group: "growth", title: "Creative Content",
    short: "Turn customer insight into better ad concepts.",
    headline: "Give every ad a reason to exist.",
    intro: "Plan and design creative around the questions, motivations, and objections that shape a buying decision. Use the results to update the next brief.",
    problemTitle: "More variations of the same idea teach you very little.",
    problem: "Changing a color or headline can help a strong concept. To discover why customers buy, you need to test distinct angles and put the results in context.",
    capabilities: ["Advertising creative design", "Social media design", "Creative strategy and angle development", "Product storytelling", "Performance-focused content", "Test briefs and creative iteration"],
    workflow: [{ title: "Gather buying language", text: "We review questions, reviews where available, and sales conversations." }, { title: "Develop distinct concepts", text: "We brief the promise, proof, and format for each audience and placement." }, { title: "Review and iterate", text: "We examine response and purchase signals to decide what to retain and change." }],
    benefits: ["Connect ad design to a business question", "Develop useful variations more efficiently", "Keep media buying and creative decisions aligned"],
    tools: ["Creative brief", "Creative test matrix", "Meta Ads Manager", "TikTok Creative Center"],
    faqs: [{ question: "Can you work with our existing brand guidelines?", answer: "Yes. We use your guidelines and existing assets as production constraints while testing different customer-facing ideas." }],
    related: ["meta-ads", "video-production", "branding"],
  },
  {
    slug: "video-production", group: "growth", title: "Video Production",
    short: "Show how the product fits into real life.",
    headline: "Make the product easier to see, use, and remember.",
    intro: "Plan performance-focused videos around real customer questions, clear demonstrations, and formats that fit the channel.",
    problemTitle: "A polished video still needs to answer a buying question.",
    problem: "Viewers decide quickly whether a video is relevant. We start with the hook and what the audience needs to see before briefing the edit.",
    capabilities: ["Video advertisements and short-form videos", "Product demonstrations", "UGC-style concepts", "Founder-led video planning", "Commercial content planning", "Scripts, shot lists, and edit direction"],
    workflow: [{ title: "Define the job of the video", text: "We choose the buying question, the hook, and the proof the viewer should see." }, { title: "Plan the footage", text: "We develop a concise script and a shot list based on the production resources available." }, { title: "Create testable edits", text: "We brief short variations for placements and use the results to guide future production." }],
    benefits: ["Demonstrate the product clearly", "Create multiple valid tests from a shoot", "Give production and campaign teams a shared brief"],
    tools: ["Storyboard", "Script and shot list", "Platform placement specifications"],
    faqs: [{ question: "Can you plan videos for our team to shoot?", answer: "Yes. We can provide scripts, framing guidance, shot lists, and edit direction based on the people and locations you have available." }],
    related: ["tiktok-ads", "creative-content", "branding"],
  },
  {
    slug: "growth-advisory", group: "growth", title: "Growth Advisory",
    short: "Decide what to fix, test, and scale next.",
    headline: "Give your growth decisions a clear order.",
    intro: "Translate customer research, business economics, and current marketing performance into a roadmap your team can actually execute.",
    problemTitle: "Too many priorities can leave the biggest constraint untouched.",
    problem: "When campaigns, offers, and operations are all competing for attention, growth becomes hard to diagnose. We help establish what has the largest effect and which decisions can wait.",
    capabilities: ["Market and competitor research", "Digital marketing strategy", "Growth roadmap development", "Customer acquisition planning", "Offer and funnel audits", "Marketing automation planning", "Business growth consulting"],
    workflow: [{ title: "Find the constraint", text: "We review your business model, funnel, customer mix, and resources." }, { title: "Prioritize the roadmap", text: "We rank initiatives by expected impact, evidence, and effort." }, { title: "Create a review rhythm", text: "We agree on owners, checkpoints, and clear criteria for the next decision." }],
    benefits: ["Focus limited resources on the most important problem", "Agree on what each initiative should accomplish", "Turn one-off analysis into a repeatable review"],
    tools: ["Funnel audit", "Unit economics model", "Growth roadmap", "Looker Studio"],
    faqs: [{ question: "Is advisory available without ongoing ad management?", answer: "Yes. A standalone engagement can give your team a roadmap and a decision framework to execute internally." }],
    related: ["meta-ads", "branding", "conversion-tracking"],
  },
  {
    slug: "conversion-tracking", group: "growth", title: "Conversion Tracking",
    short: "Give marketing decisions more reliable evidence.",
    headline: "Measure the actions that matter to your business.",
    intro: "Define your conversion events, validate the data that reaches your tools, and reduce avoidable gaps before you use those numbers to allocate budget.",
    problemTitle: "A dashboard gives an answer only as reliable as its inputs.",
    problem: "Duplicated purchase events, attribution differences, or missed consent signals can lead to the wrong decision. We make the measurement logic explicit and test it against real user journeys.",
    capabilities: ["Meta Pixel and Conversions API", "Google Analytics 4 and Google Tag Manager", "TikTok Pixel and Events API", "Conversion event configuration", "Browser and server event deduplication", "Consent-aware measurement", "Performance measurement and analytics"],
    workflow: [{ title: "Write the event plan", text: "We define what to measure, where the event is triggered, and how consent is respected." }, { title: "Implement and validate", text: "We verify event payloads and browser and server matching for the journeys you care about." }, { title: "Explain the differences", text: "We document where reporting can diverge and which source answers each question." }],
    benefits: ["Make acquisition and revenue signals easier to trust", "Reduce duplicate or missing conversion events", "Set clearer expectations for reporting"],
    tools: ["GA4", "Google Tag Manager", "Meta Events Manager", "TikTok Events Manager", "Looker Studio"],
    faqs: [{ question: "Will all dashboards show the same number?", answer: "Attribution windows, consent, and platform definitions can lead to different totals. We validate each event and document which numbers are suitable for each decision." }],
    related: ["google-ads", "meta-ads", "website-development"],
  },
];

export const industries = [
  "Fashion & Apparel", "Beauty & Skincare", "Food & Beverage", "Electronics & Gadgets",
  "Health & Wellness", "Home & Lifestyle", "Education & Digital Products", "D2C Brands", "E-commerce Businesses",
];

export const budgets = [
  "Not running ads yet", "Below $500", "$500–$1,000", "$1,000–$3,000", "$3,000–$5,000", "$5,000–$10,000", "Above $10,000",
] as const;

export const process = [
  { title: "Research & Diagnosis", short: "Research", text: "We review your business objectives, current campaigns, customers, and competitors to find where your marketing is getting stuck.", deliverable: "Business and marketing audit", signals: ["Business economics", "Audience & market", "Campaign review"] },
  { title: "Strategy & Planning", short: "Strategy", text: "We define the channel roles, creative angles, budgets, funnel, and events to measure, then put them into a practical order.", deliverable: "Customized marketing growth roadmap", signals: ["Channel roles", "Creative plan", "Budget & measurement"] },
  { title: "Execution & Testing", short: "Execution", text: "We set up tracking, launch structured campaigns, and test different offers and creative ideas against clear hypotheses.", deliverable: "Structured campaign and testing system", signals: ["Tracking setup", "Campaign launch", "Creative testing"] },
  { title: "Optimization", short: "Optimize", text: "We review where people drop off, which ads lose their effect, and how each campaign uses budget, then adjust accordingly.", deliverable: "Performance insights and optimization plan", signals: ["Performance review", "Creative iteration", "Budget decisions"] },
  { title: "Strategic Scaling", short: "Scale", text: "We expand campaigns that have shown repeatable demand while watching acquisition costs, margin, and the capacity to deliver.", deliverable: "Sustainable scaling strategy", signals: ["Validated campaigns", "Acquisition cost", "Profitability"] },
];

export const faqs: FAQ[] = [
  { question: "What does Outrise Digital do?", answer: "We help businesses acquire customers through paid advertising and improve the offer, creative, website, and tracking that shape those results." },
  { question: "What advertising platforms do you manage?", answer: "We manage Meta Ads across Facebook and Instagram, Google Ads across search and other placements, and TikTok Ads." },
  { question: "Who should work with Outrise Digital?", answer: "We work with business owners, D2C brands, and e-commerce teams that want a clearer approach to acquiring customers, from first structured campaigns to scaling existing programs." },
  { question: "How much advertising budget do I need?", answer: "A useful starting budget depends on your goals, margins, sales cycle, and the amount of evidence needed for a test. We discuss those inputs during the audit." },
  { question: "How do you measure campaign performance?", answer: "We agree on business outcomes and use relevant measures such as acquisition cost, conversion rate, and contribution margin alongside platform reporting." },
  { question: "Do you provide advertising creatives?", answer: "Yes. We can develop ad concepts, design assets, and plan videos based on the offer and the campaign's learning goals." },
  { question: "Can you help with conversion tracking?", answer: "Yes. We can plan and validate events in Meta, Google, and TikTok tools, including consent-aware browser and server measurement where applicable." },
  { question: "Do you guarantee advertising results?", answer: "Results vary with business conditions, product demand, offer quality, budget, creative effectiveness, and other factors. We agree on what to test, how to measure it, and which decisions the evidence will support." },
  { question: "How does the free growth audit work?", answer: "Share your business goals and current challenges. We review the information before meeting to discuss where growth is getting stuck and what to investigate first." },
  { question: "How can I get started?", answer: "Request a growth audit or use the contact form. Tell us what you sell, where you advertise, and the decision you need to make next." },
];

export const defaultSettings = {
  business_name: "Outrise Digital",
  logo: "/images/brand/outrise-wordmark.png",
  favicon: "/icons/outrise-mark.png",
  office_address: "Mirpur-11, Avenue-5, Main Road, Dhaka, Bangladesh",
  contact_email: "", phone: "", whatsapp: "", facebook: "", linkedin: "", instagram: "", youtube: "",
  founder_name: "Shahid Mahmud",
  founder_role: "Founder & CEO",
  founder_portrait: "/images/founder/shahid-mahmud.webp",
  founder_bio: "Shahid Mahmud is a digital marketer focused on performance marketing, business strategy, customer acquisition, and data-driven growth.",
  founder_message: "Outrise Digital is built around the belief that effective marketing starts with understanding the business, the customer, and the economics behind every campaign.",
  mission: "To help businesses make smarter marketing decisions and build sustainable growth through research, strategy, creative thinking, and performance marketing.",
  vision: "To become a trusted growth partner for ambitious businesses in Bangladesh and beyond.",
  hero_eyebrow: "Performance Marketing & Growth Agency",
  hero_first_line: "More Than Ads.",
  hero_second_line: "We Build",
  hero_highlight: "Growth.",
  hero_intro: "We help ambitious businesses acquire more customers, improve advertising efficiency, and scale with data-driven Meta, Google, and TikTok advertising strategies.",
  platform_heading: "Growth Across the Platforms That Matter.",
  pain_heading: "Spending More on Ads Shouldn't Be Your Only Growth Strategy.",
  pain_intro: "The same symptom can come from different parts of the business. Start by finding what is holding you back.",
  core_heading: "Three Platforms. One Growth Strategy.",
  core_intro: "Give each channel a clear role in how you acquire customers and use your budget.",
  growth_heading: "Everything Behind Better Marketing Performance.",
  growth_intro: "Strengthen the offer, creative, website, and measurement that your campaigns depend on.",
  process_heading: "Growth Isn't Guesswork. It's a Process.",
  process_intro: "Five steps that make it clear what we are doing, why it matters, and what you get.",
  intelligence_heading: "Every Decision Should Have a Reason.",
  intelligence_intro: "Explore the metrics we use to understand customer acquisition, and what each one can tell you about the business.",
  industries_heading: "Different Businesses. Different Growth Challenges.",
  industries_intro: "We work with businesses selling physical products, services, and digital products in Bangladesh and internationally.",
  reasons_heading: "A Growth Partner, Not Just an Ads Manager.",
  reasons_intro: "Your marketing decisions should make sense alongside pricing, fulfillment, and the experience you want customers to have.",
  founder_heading: "Growth Begins With Understanding the Business.",
  tools_heading: "Powered by Data. Guided by Strategy.",
  insights_heading: "Understand Marketing. Make Better Decisions.",
  faq_heading: "Questions about working with us.",
  conversion_heading: "Ready to Build Your Next Stage of Growth?",
  conversion_intro: "Let's understand your business, identify your marketing challenges, and explore the right growth opportunities.",
  contact_heading: "Tell us where growth is getting stuck.",
  contact_intro: "Share what you sell, where you advertise, and what you want to improve. We’ll use that context to start the conversation.",
  audit_label: "Get Free Growth Audit",
  explore_label: "Explore Our Services",
  strategy_label: "Book a Free Strategy Call",
  contact_label: "Contact Us",
  tagline: "Beyond Ads. Built for Growth.",
  seo_title: "Outrise Digital | Performance Marketing & Growth Agency",
  seo_description: "Outrise Digital helps businesses acquire more customers and improve advertising efficiency with Meta, Google, and TikTok Ads.",
  social_image: "",
  gtm_id: "", ga4_id: "", meta_pixel_id: "", google_ads_id: "", google_ads_label: "", tiktok_pixel_id: "",
};

export type SiteSettings = { [K in keyof typeof defaultSettings]: string };
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Our Process", href: "/#process" },
  { label: "Insights", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export const statuses = ["New", "Contacted", "Qualified", "Consultation Scheduled", "Proposal Sent", "Converted", "Closed"] as const;
export const bookingStatuses = ["Requested", "Approved", "Rescheduled", "Completed", "Cancelled"] as const;
export const businessTimeZone = "Asia/Dhaka";
