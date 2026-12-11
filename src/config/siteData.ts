import type {
  AdminConfig,
  AutomationPricingBlock,
  ClientReview,
  DepartmentChannel,
  PublicSubdomainKey,
  ServiceItem,
  ServicePlan,
  WebsiteAd,
} from '../types/platform';

export const DIGITALPLAT_DOMAIN = {
  brandName: 'GrowthPulse',
  legalName: 'GrowthPulse Digital Systems',
  primaryDomain: 'growthpulse.qzz.io',
  registrarProvider: 'DigitalPlat FreeDomain',
  registrarUrl: 'https://dash.domain.digitalplat.org/',
  availableExtensions: ['.qzz.io', '.dpdns.org', '.us.kg', '.xx.kg', '.qd.je'],
};

const DEFAULT_WHATSAPP_ROUTING = '918005844014';

export const DEFAULT_DEPARTMENTS: Record<PublicSubdomainKey, DepartmentChannel> = {
  main: {
    subdomain: 'main',
    label: 'GrowthPulse Main',
    host: 'growthpulse.qzz.io',
    entryFile: 'index.html',
    email: 'shivamkumarrj15@gmail.com',
    whatsappNumber: DEFAULT_WHATSAPP_ROUTING,
    description: 'Primary client storefront & lead routing',
  },
  contact: {
    subdomain: 'contact',
    label: 'Contact & Support Team',
    host: 'contact.growthpulse.qzz.io',
    entryFile: 'contact.html',
    email: 'shivamkumarrj15@gmail.com',
    whatsappNumber: DEFAULT_WHATSAPP_ROUTING,
    description: 'Protected team portal for inquiries, complaints & status accountability',
  },
};

export const DEFAULT_AUTO_REPLY_BODY =
  'Thank you for reaching out to GrowthPulse Digital Systems. Our team has logged your inquiry, will verify your details, and reply within a few hours (or 1–2 business days for detailed scopes).\n\nReply directly to this email anytime to attach extra details.';

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  brandName: DIGITALPLAT_DOMAIN.brandName,
  primaryDomain: DIGITALPLAT_DOMAIN.primaryDomain,
  personalRoutingEmail: 'shivamkumarrj225@gmail.com',
  personalWhatsAppNumber: DEFAULT_WHATSAPP_ROUTING,
  contactTeamEmails: [
    'shivamkumarrj15@gmail.com',
    'shivamkumarrj225@gmail.com',
  ],
  customerSupportEmail: 'shivamkumarrj15@gmail.com',
  autoReplyFromEmail: 'shivamkumarrj15@gmail.com',
  autoResponderEnabled: true,
  autoReplySubject: 'Re: GrowthPulse — Inquiry Logged & Team Reviewing',
  autoReplyBody: DEFAULT_AUTO_REPLY_BODY,
  appsScriptWebhookUrl: '',
  googleSheetUrl: '',
  adminPasscode: '',
  departments: DEFAULT_DEPARTMENTS,
};

export const CORE_SERVICES: ServiceItem[] = [
  {
    id: 'web-dev',
    code: '01',
    title: 'Website Development',
    shortLine: 'Demo Website first · Basic (₹8,999), Standard (₹13,999) & Advanced (₹22,999).',
    tagline: 'We build your Demo Website first — clean, fast sites with Custom Domain & SEO.',
    briefExplanation:
      'Every plan starts with a live Demo Website first, plus Custom Domain setup and Simple SEO.',
    charge: 'From ₹8,999',
    iconName: 'Globe',
  },
  {
    id: 'performance-marketing',
    code: '02',
    title: 'Performance Marketing',
    shortLine: '10-Day, 20-Day & 1-Month Meta & Google Ad campaigns.',
    tagline: 'Focused acquisition sprints tracked directly from ad click to WhatsApp & Email.',
    briefExplanation:
      'Select a 10-Day Sprint, 20-Day Growth cycle, or 1-Month Scale plan — priced cleanly after goal review.',
    charge: 'Quote on Request',
    iconName: 'TrendingUp',
  },
  {
    id: 'google-map-seo',
    code: '03',
    title: 'Google Map SEO & Business Profile Management',
    shortLine: 'One-time ₹1,000 setup to rank your business ("Rank It") on Maps.',
    tagline: 'Get found by nearby customers searching on Google Maps.',
    briefExplanation:
      'Flat one-time cost of ₹1,000 for Google ranking setup ("Rank It"), profile verification tuning, categories, and map visibility signals.',
    charge: '₹1,000 One-Time',
    iconName: 'MapPin',
  },
  {
    id: 'automation',
    code: '04',
    title: 'Email & WhatsApp Automation',
    shortLine: 'Basic Email (₹2,000–3,000), WhatsApp (₹4,000–5,000), Email Routing & Custom Tools.',
    tagline: 'Instant customer responses across Gmail, WhatsApp & automated business workflows.',
    briefExplanation:
      'Tap any module below to auto-select: Basic Email Automation (₹2,000–₹3,000), WhatsApp Automation (₹4,000–₹5,000), Direct Email Routing (₹1,500–₹2,500), and Custom Tools (₹3,500–₹7,500).',
    charge: 'From ₹2,000',
    iconName: 'Workflow',
  },
];

export const SERVICE_PLANS: ServicePlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    tag: 'Demo First · WhatsApp & Email Ready',
    charge: '₹8,999 One-Time',
    bestFor: 'Local businesses & solo founders launching fast with a live Demo first',
    deliveryDays: '4–6 Business Days',
    revisions: '2 Design & Copy Revisions',
    hostingDomain: 'Custom Domain DNS + SSL included (Single clean website · No Subdomains)',
    billingType: '₹8,999 one-time build (Compare ₹12,000) · Zero forced monthly fee',
    summary:
      'We create a live Demo Website for you first. Simple, clean starter website with Custom Domain DNS, Simple SEO, plus direct WhatsApp and Email integration.',
    deliverables: [
      'Free Live Demo Website provided first before launch',
      'Direct WhatsApp chat & Email contact integration included',
      'Simple SEO structure & fast mobile-first design',
      'Custom Domain setup included (No extra subdomains)',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    tag: 'Most Popular · WhatsApp Auto + AI SEO',
    charge: '₹13,999 One-Time',
    bestFor: 'Growing brands automating WhatsApp leads & ranking on Google + AI Search',
    deliveryDays: '7–10 Business Days',
    revisions: '4 Structured Revisions',
    hostingDomain: 'Custom Domain + SSL included (Focused site without Admin/Support subdomains)',
    billingType: '₹13,999 one-time build (Compare ₹18,000) · High-ROI growth package',
    summary:
      'Preview your live Demo Website first. Built for growth with automated WhatsApp workflow, Email integration, Simple SEO + AI SEO, and Custom Domain — zero portal complexity.',
    deliverables: [
      'Free Live Demo Website built for preview first',
      'WhatsApp Automation + Direct Email lead integration',
      'Simple SEO + AI Search Optimization (AI SEO) included',
      'Custom Domain setup included (No Admin/Support subdomains)',
    ],
  },
  {
    id: 'advanced',
    name: 'Advanced',
    tag: 'Full Enterprise System · Subdomains, CRM & Ads',
    charge: '₹22,999 One-Time',
    bestFor: 'Full-scale teams wanting Admin Panel, Support Portal, CRM, Supabase Security & Ads',
    deliveryDays: '12–16 Business Days',
    revisions: 'Unlimited Revisions During Build',
    hostingDomain: 'Custom Domain + Isolated Admin & Contact Subdomains + Supabase PostgreSQL Security',
    billingType: '₹22,999 complete suite (Market Value ₹35,000+) · Full ownership',
    summary:
      'Everything built into this platform: Demo Website first, dedicated Admin & Customer Support subdomains, full PostgreSQL CRM + Supabase Auth security, Dual Email & WhatsApp Automation, AI SEO, and Built-In Video & Photo Ads Studio.',
    deliverables: [
      'Free Live Demo Website first + Custom Domain & Dedicated Subdomains (Admin + Contact Support)',
      'PostgreSQL CRM Dashboard + Role Security + SLA Tracking powered by Supabase',
      'Dual Automation: Automated Gmail/SMTP Auto-Replies + WhatsApp Automation',
      'Built-In Website Ads Studio (Photo, AI Visuals, Unlimited Video Ads, Timers & Guide Video)',
      'Simple SEO + AI SEO + Client Review Verification included',
    ],
  },
];

export const PERFORMANCE_PLANS: ServicePlan[] = [
  {
    id: '10-day',
    name: '10-Day Sprint',
    tag: 'Rapid Launch & Validation',
    charge: 'Quote on Request',
    bestFor: 'Testing ad creatives & validating offer demand fast',
    deliveryDays: '10-Day Active Campaign',
    revisions: '2 Creative & Copy Refresh Cycles',
    hostingDomain: 'Landing section & conversion pixel verification included',
    billingType: 'One-time 10-day management sprint (Ad budget separate)',
    summary:
      'Quick launch package to deploy creatives, wire Meta Pixel tracking, and test audience demand in 10 days.',
    deliverables: [
      'Pixel & Conversion API verification',
      'Initial ad creative & headline testing batch',
      '10-day cost-per-lead audit summary',
    ],
  },
  {
    id: '20-day',
    name: '20-Day Growth',
    tag: 'Retargeting & Optimization',
    charge: 'Quote on Request',
    bestFor: 'Businesses scaling consistent daily WhatsApp/Email leads',
    deliveryDays: '20-Day Active Campaign',
    revisions: 'Weekly Creative & Audience Adjustments',
    hostingDomain: 'Retargeting funnel alignment on your domain included',
    billingType: 'Fixed 20-day sprint fee (No long contract)',
    summary:
      'Mid-cycle performance campaign pairing cold reach with warm retargeting and landing page refinement.',
    deliverables: [
      'Cold + Warm retargeting funnel structure',
      'Audience split-testing & bid calibration',
      '20-day WhatsApp & Email lead attribution',
    ],
  },
  {
    id: '1-month',
    name: '1-Month Scale',
    tag: 'Full-Funnel Demand Engine',
    charge: 'Quote on Request',
    bestFor: 'Established companies compounding Ads + SEO growth',
    deliveryDays: '30-Day Managed Cycle',
    revisions: 'Continuous Weekly Creative & Landing Tuning',
    hostingDomain: 'Full conversion tracking & multi-channel domain attribution',
    billingType: '30-day cycle · Renew anytime without lock-in',
    summary:
      'Dedicated 30-day growth management uniting Meta Ads, Google Search optimization, Simple SEO, and AI SEO.',
    deliverables: [
      'Full 30-day multi-campaign management',
      'Weekly ROI, CTR & lead quality tuning',
      'Simple SEO + AI SEO search alignment',
    ],
  },
];

export const AUTOMATION_PRICING_BLOCKS: AutomationPricingBlock[] = [
  {
    id: 'basic-email-auto',
    title: 'Basic Email Automation',
    priceRange: '₹2,000 – ₹3,000',
    badge: 'Minimum Charge · 2–4 Days',
    summary:
      'Instant Gmail and SMTP auto-responder workflows that acknowledge clients, organize keywords, and alert your team automatically. One-time setup.',
    features: [
      'Automated Gmail / SMTP instant confirmation reply',
      'Automatic topic & SEO keyword classification',
      'Live logging to your inbox & spreadsheet tracker',
    ],
  },
  {
    id: 'whatsapp-service',
    title: 'WhatsApp Automation Service',
    priceRange: '₹4,000 – ₹5,000',
    badge: 'Dedicated Service · 3–5 Days',
    summary:
      'Pure WhatsApp integration sending inquiries straight to your desktop/mobile WhatsApp app while saving client details automatically. One-time build.',
    features: [
      'One-tap WhatsApp Desktop & Mobile routing',
      'Automatic pre-filled service & requirement context',
      'Instant team notification without asking visitor for email',
    ],
  },
  {
    id: 'direct-email',
    title: 'Direct Email Routing',
    priceRange: '₹1,500 – ₹2,500',
    badge: 'Starter Range · 1–2 Days',
    summary:
      'Custom @yourdomain routing via Cloudflare / MX records so business emails arrive straight into your personal Gmail or team inboxes with zero paid workspace seats.',
    features: [
      'Professional aliases (hello@, contact@, support@)',
      'Auto-forwarding to owner emails & support inbox',
      'SPF & DKIM authentication for inbox deliverability',
    ],
  },
  {
    id: 'custom-automation-tool',
    title: 'Custom Tool Automation',
    priceRange: '₹3,500 – ₹7,500',
    badge: 'Starter Range · 5–10 Days',
    summary:
      'End-to-end connectors integrating Google Sheets, Excel exports, webhooks, databases, and internal company tools tailored to your workflow.',
    features: [
      'Tool-agnostic trigger -> filter -> action pipelines',
      'Missing-update & team accountability safeguards',
      'Custom workflows built around your business SOPs',
    ],
  },
];

export const REQUIREMENT_CHIPS = [
  'New Website (Demo First)',
  'Meta Ads / Performance',
  'Google Map (₹1,000)',
  'Gmail Auto-Reply',
  'WhatsApp Automation',
  'Direct Email Routing',
  'Custom Tool Workflow',
  'AI + Simple SEO',
];

export const DELIVERY_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Demo Website Preview & Scope',
    detail:
      'We clarify your goals first and prepare a live Demo Website preview so you see the quality before final launch.',
  },
  {
    step: '02',
    title: 'Architecture & Copy Draft',
    detail:
      'Structuring clear offers, mobile-first layout, Simple SEO + AI Search schema, and conversion paths matched to your buyers.',
  },
  {
    step: '03',
    title: 'Development & Automation',
    detail:
      'Connecting clean code with WhatsApp routing, Gmail auto-replies, Google Sheets sync, and automated team alerts.',
  },
  {
    step: '04',
    title: 'QA Verification & Handover',
    detail:
      'Cross-device testing, custom domain DNS & SSL launch, full code/domain ownership transfer, and dedicated post-launch support.',
  },
];

export const SAMPLE_CASE_STUDIES = [
  {
    tag: 'Healthcare & Local Search',
    clientType: 'Multi-Specialty Dental & Health Practice',
    challenge: 'Slow brochure website with manual WhatsApp replies causing missed evening appointment inquiries.',
    solutionDelivered:
      'Deployed Standard Website + ₹1,000 Rank It Google Business Profile setup + instant pre-filled WhatsApp routing to reception.',
    outcome: 'Visitors book directly into WhatsApp with selected treatment tags, cutting manual back-and-forth.',
  },
  {
    tag: 'Retail & Ecommerce Ops',
    clientType: 'Direct-to-Consumer Product Storefront',
    challenge: 'Customer pricing questions sat unread in shared email for 12+ hours with no response tracking.',
    solutionDelivered:
      'Built Custom Domain email routing + Gmail instant auto-responder + daily Excel & Google Sheets inquiry tracker.',
    outcome: '100% of email leads receive an instant verification reply while owners review status in one place.',
  },
  {
    tag: 'B2B Service & Lead Generation',
    clientType: 'Regional Consulting & Logistics Agency',
    challenge: 'Paid Meta ads generated clicks without clear plan comparisons or attribution back to sales handlers.',
    solutionDelivered:
      'Implemented transparent tier layout, 20-Day retargeting sprint tracking, and isolated Team Support Portal attribution.',
    outcome: 'Clear visibility into client requirement, responsible handler, and verified resolution rate.',
  },
];

export const AUTOMATION_ARCHITECTURE_PILLARS = [
  {
    id: 'any-tool',
    label: '01 · Multi-Tool Automation',
    title: 'Connect Gmail, WhatsApp, Sheets & Business Tools Into One Reliable Flow',
    summary:
      'Eliminate manual copy-paste between email inboxes, WhatsApp chats, and spreadsheets with automated workflows that capture and route every inquiry instantly.',
    steps: [
      'Trigger: Visitor sends an email, taps Direct WhatsApp, or picks any service option.',
      'Organize: Extracts intent keywords (SEO, Maps, Pricing, Support) automatically.',
      'Dispatch: Sends instant email/WhatsApp confirmation and alerts your team automatically.',
    ],
  },
  {
    id: 'beyond-crm',
    label: '02 · Accountability Tracking',
    title: 'See Who Handled Each Client & Catch Unanswered Inquiries Early',
    summary:
      'Track every visitor inquiry, requirement, owner email response, and resolved status in one clear dashboard so no inquiry or complaint goes unnoticed.',
    steps: [
      'Owner Assignment: Connects every inquiry straight to your Support Team & Admin Dashboard.',
      'Completeness Guard: Prevents incomplete handoffs — missing solutions flag automatically.',
      'Verified Resolution: Records client feedback, issue resolution, and loyalty credits cleanly.',
    ],
  },
  {
    id: 'ai-internal',
    label: '03 · AI Search & Protected Team Consoles',
    title: 'AI Search Discovery & Separate Internal Operations Software',
    summary:
      'Public websites stay clean, fast, and visitor-friendly while internal team consoles, AI ad visuals, and database storage stay strictly protected.',
    steps: [
      'Role-Gated Portals: Public visitors get zero clutter while Admin & Support teams log in separately.',
      'AI & Google Search Ready: Structured Schema.org markup helps search engines and AI surface your services.',
      'Key Safety: AI API keys and email credentials stay strictly encrypted on server infrastructure.',
    ],
  },
];

export const CLIENT_FAQS = [
  {
    q: 'Do I get to see a Demo Website before paying everything?',
    a: 'Yes! Across all three plans (Basic ₹8,999, Standard ₹13,999, and Advanced ₹22,999), we provide a working Demo Website preview first so you are 100% confident before final launch.',
  },
  {
    q: 'How do Basic, Standard, and Advanced plans differ?',
    a: 'Basic (₹8,999) gives a clean starter website with WhatsApp & Email integration, Simple SEO & Custom Domain. Standard (₹13,999) adds WhatsApp Automation & AI SEO without complex subdomains. Advanced (₹22,999) includes everything: dedicated Admin & Support Subdomains, Supabase Database Security, CRM Dashboard, Dual Email & WhatsApp Automation, AI SEO, and Built-In Video/Photo Ads Studio.',
  },
  {
    q: 'Are there recurring monthly charges after launch?',
    a: 'Websites, Google Map SEO (₹1,000 one-time), and Automation builds are one-time project fees with zero mandatory monthly lock-in. Optional ongoing maintenance or ad sprints are quoted separately only if you request them.',
  },
  {
    q: 'Does your 1–2% feedback loyalty offer require a 5-star rating?',
    a: 'No. We value honest, genuine feedback — constructive or positive. Any verified 2–3 line review submitted with your real name receives the 1–2% loyalty credit regardless of rating.',
  },
  {
    q: 'How does Customer Support work once my site is live?',
    a: 'All inquiries and complaints sent via Email or WhatsApp route straight to our team support desk with instant confirmation and verified human follow-up.',
  },
];

export const SEED_REVIEWS: ClientReview[] = [
  {
    id: 'REV-101',
    name: 'Rohan Malhotra',
    role: 'Retail Founder',
    rating: 5,
    recommend: true,
    serviceTag: 'Website Development',
    message:
      'Seeing the live Demo Website first made deciding easy, and WhatsApp inquiries now route straight to our desktop with full project context.',
    timeSpentOnSiteSec: 112,
    autoRewardPercent: 2,
    rewardStatus: 'Auto-Credited 2%',
    verified: true,
    syncedToSheet: true,
    createdAt: '2026-11-20T10:15:00.000Z',
  },
  {
    id: 'REV-102',
    name: 'Ananya Deshmukh',
    role: 'Healthcare Director',
    rating: 5,
    recommend: true,
    serviceTag: 'Email & WhatsApp Automation',
    message:
      'Direct Email Routing and Gmail auto-replies respond within seconds, and every lead logs automatically to our dashboard and spreadsheet without copy-paste.',
    timeSpentOnSiteSec: 94,
    autoRewardPercent: 2,
    rewardStatus: 'Auto-Credited 2%',
    verified: true,
    syncedToSheet: true,
    createdAt: '2026-11-24T14:20:00.000Z',
  },
  {
    id: 'REV-103',
    name: 'Vikramjit Singh',
    role: 'Managing Partner',
    rating: 5,
    recommend: true,
    serviceTag: 'Google Map SEO & Business Profile Management',
    message:
      'The ₹1,000 Rank It Google Maps setup paired with our 20-day Meta ad campaign drove consistent local inquiries with clear team follow-up tracking.',
    timeSpentOnSiteSec: 138,
    autoRewardPercent: 2,
    rewardStatus: 'Auto-Credited 2%',
    verified: true,
    syncedToSheet: true,
    createdAt: '2026-11-28T09:10:00.000Z',
  },
];

export const SEED_ADS: WebsiteAd[] = [];
