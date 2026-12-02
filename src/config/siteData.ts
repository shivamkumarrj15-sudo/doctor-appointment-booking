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
  brandName: 'Predator',
  legalName: 'Predator Digital Systems',
  primaryDomain: 'predator.qzz.io',
  registrarProvider: 'DigitalPlat FreeDomain',
  registrarUrl: 'https://dash.domain.digitalplat.org/',
  availableExtensions: ['.qzz.io', '.dpdns.org', '.us.kg', '.xx.kg', '.qd.je'],
};

const DEFAULT_WHATSAPP_ROUTING = '918005844014';

export const DEFAULT_DEPARTMENTS: Record<PublicSubdomainKey, DepartmentChannel> = {
  main: {
    subdomain: 'main',
    label: 'Predator Main',
    host: 'predator.qzz.io',
    entryFile: 'index.html',
    email: 'hello@predator.qzz.io',
    whatsappNumber: DEFAULT_WHATSAPP_ROUTING,
    description: 'Primary client storefront & lead routing',
  },
  contact: {
    subdomain: 'contact',
    label: 'Contact & Support Team',
    host: 'contact.predator.qzz.io',
    entryFile: 'contact.html',
    email: 'contact@predator.qzz.io',
    whatsappNumber: DEFAULT_WHATSAPP_ROUTING,
    description: 'Internal owner desk for inquiries, complaints & status accountability',
  },
};

export const DEFAULT_AUTO_REPLY_BODY =
  'Thank you for reaching out to Predator. Our team has logged your inquiry, reviewed your project scope, and will reply shortly with your roadmap and exact quote.\n\nReply directly to this email anytime to attach extra details.';

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  brandName: DIGITALPLAT_DOMAIN.brandName,
  primaryDomain: DIGITALPLAT_DOMAIN.primaryDomain,
  personalRoutingEmail: 'routing@predator.qzz.io',
  personalWhatsAppNumber: DEFAULT_WHATSAPP_ROUTING,
  contactTeamEmails: [
    'owner1@predator.qzz.io',
    'owner2@predator.qzz.io',
    'owner3@predator.qzz.io',
  ],
  customerSupportEmail: 'support@predator.qzz.io',
  autoReplyFromEmail: 'noreply-desk@predator.qzz.io',
  autoResponderEnabled: true,
  autoReplySubject: 'Re: Predator — Inquiry Logged & Team Reviewing',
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
    shortLine: 'Basic, Standard & Advanced plans with Custom Domain + Simple SEO.',
    tagline: 'Clean, fast websites built to match your business stage and capture qualified leads.',
    briefExplanation:
      'Every plan includes Simple SEO and Custom Domain configuration. Pricing shared on inquiry.',
    charge: 'Quote on Request',
    iconName: 'Globe',
  },
  {
    id: 'performance-marketing',
    code: '02',
    title: 'Performance Marketing',
    shortLine: '10-Day, 20-Day & 1-Month Meta & Google Ad campaigns.',
    tagline: 'Focused acquisition sprints tracked directly from ad click to closed inquiry.',
    briefExplanation:
      'Select a 10-Day Sprint, 20-Day Growth cycle, or 1-Month Scale plan — priced cleanly after goal review.',
    charge: 'Quote on Request',
    iconName: 'TrendingUp',
  },
  {
    id: 'google-map-seo',
    code: '03',
    title: 'Google Map SEO & Business Profile Management',
    shortLine: 'One-time 1,000 setup to rank your business ("Rank It") on Maps.',
    tagline: 'One-Time Cost: 1,000 — full "Rank It" Google Maps optimization.',
    briefExplanation:
      'Flat one-time cost of 1,000 for Google ranking setup ("Rank It"), profile verification tuning, categories, and map visibility signals.',
    charge: '1,000 One-Time',
    iconName: 'MapPin',
  },
  {
    id: 'automation',
    code: '04',
    title: 'Email & WhatsApp Automation',
    shortLine: 'Basic Email (2,000–3,000), WhatsApp (4,000–5,000), Direct Email & Custom Tools.',
    tagline: 'Instant customer responses across Gmail, WhatsApp, CRM & custom workflows.',
    briefExplanation:
      'Modular pricing: Basic Email Automation (2,000–3,000), WhatsApp Automation (4,000–5,000), Direct Email Routing (1,500–2,500), and Custom Tools (3,500–7,500).',
    charge: 'From 2,000',
    iconName: 'Workflow',
  },
];

export const SERVICE_PLANS: ServicePlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    tag: 'Single WhatsApp Integration',
    charge: 'Pricing on Request',
    summary:
      'Clean single-site presence with direct WhatsApp lead capture, Simple SEO, and Custom Domain setup.',
    deliverables: [
      'Direct WhatsApp integration (opens chat immediately)',
      'Simple SEO structure & fast mobile layout',
      'Custom Domain DNS configuration included',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    tag: 'Integrated Automation',
    charge: 'Pricing on Request',
    summary:
      'Multi-section website with connected workflow automation, separate WhatsApp + Email flows, Simple SEO, and Custom Domain.',
    deliverables: [
      'Automated lead capture & instant confirmation',
      'Separate WhatsApp & Email routing channels',
      'Simple SEO & Custom Domain included',
    ],
  },
  {
    id: 'advanced',
    name: 'Advanced',
    tag: 'CRM · Automation · AI SEO',
    charge: 'Pricing on Request',
    summary:
      'Complete business engine with WhatsApp, Email, CRM accountability tracking, A–Z Domain control, Simple SEO, and AI SEO.',
    deliverables: [
      'WhatsApp + Email + Team Accountability CRM',
      'Full Automation & A–Z Custom Domain Control',
      'Simple SEO + AI Search Readiness (AI SEO)',
    ],
  },
];

export const PERFORMANCE_PLANS: ServicePlan[] = [
  {
    id: '10-day',
    name: '10-Day Sprint',
    tag: 'Rapid Launch & Validation',
    charge: 'Pricing on Request',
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
    charge: 'Pricing on Request',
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
    charge: 'Pricing on Request',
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
    priceRange: '2,000 – 3,000',
    badge: 'Minimum Charge',
    summary:
      'Instant Gmail and SMTP auto-responder workflows that acknowledge clients, organize keywords, and notify your team.',
    features: [
      'Automated Gmail / SMTP instant confirmation reply',
      'Automatic topic & SEO keyword classification',
      'Live logging to Admin CRM & Google Sheets',
    ],
  },
  {
    id: 'whatsapp-service',
    title: 'WhatsApp Automation Service',
    priceRange: '4,000 – 5,000',
    badge: 'Dedicated Service',
    summary:
      'Pure WhatsApp integration sending inquiries straight to your desktop/mobile WhatsApp app while saving client records automatically.',
    features: [
      'One-tap WhatsApp Desktop & Mobile routing',
      'Automatic pre-filled service & requirement context',
      'Instant CRM save + team alert without asking for email',
    ],
  },
  {
    id: 'direct-email',
    title: 'Direct Email Routing',
    priceRange: '1,500 – 2,500',
    badge: 'Starter Range',
    summary:
      'Custom @yourdomain routing via Cloudflare / MX records so business emails arrive straight into your personal Gmail or team inboxes with zero paid workspace seats.',
    features: [
      'Professional aliases (hello@, contact@, support@)',
      'Auto-forwarding to 3 owner emails + 1 support inbox',
      'SPF & DKIM authentication for inbox deliverability',
    ],
  },
  {
    id: 'custom-automation-tool',
    title: 'Custom Tool Automation',
    priceRange: '3,500 – 7,500',
    badge: 'Starter Range',
    summary:
      'End-to-end connectors integrating Google Sheets, Excel exports, webhooks, CRM desks, and internal company tools.',
    features: [
      'Tool-agnostic trigger -> filter -> action pipelines',
      'Missing-update & team accountability safeguards',
      'Custom workflows built around your SOPs',
    ],
  },
];

export const REQUIREMENT_CHIPS = [
  'New Website',
  'Meta Ads / Performance',
  'Google Map (1,000)',
  'Gmail Auto-Reply',
  'WhatsApp Automation',
  'Direct Email Routing',
  'Custom Tool Workflow',
  'AI + Simple SEO',
];

export const AUTOMATION_ARCHITECTURE_PILLARS = [
  {
    id: 'any-tool',
    label: '01 · Multi-Tool Automation',
    title: 'Connect Gmail, WhatsApp, Sheets & Internal Tools Into One Reliable Flow',
    summary:
      'Eliminate manual copy-paste between email inboxes, WhatsApp chats, and spreadsheets with automated webhooks that capture and route every inquiry instantly.',
    steps: [
      'Trigger: Visitor submits an email form, clicks Direct WhatsApp, or writes directly to your inbox.',
      'Organize: Extracts intent keywords (SEO, Maps, Pricing, Support) and records visitor engagement cleanly.',
      'Dispatch: Sends instant email/WhatsApp confirmation, saves CRM records, and alerts your team automatically.',
    ],
  },
  {
    id: 'beyond-crm',
    label: '02 · Accountability Tracking',
    title: 'See Who Handled Each Client & Catch Unanswered Inquiries Early',
    summary:
      'Track every visitor arrival, requirement, owner email response, and resolved status in one clear ledger so no inquiry or complaint goes unnoticed.',
    steps: [
      'Owner Assignment: Connects every lead to one of your 3 Contact Team addresses or 1 Customer Support email.',
      'Completeness Guard: Prevents incomplete handoffs — missing requirements or solutions flag immediately for follow-up.',
      'Verified Resolution: Records client feedback, issue resolution, and automatic loyalty credits side by side.',
    ],
  },
  {
    id: 'ai-internal',
    label: '03 · AI Assistant & Clean Separation',
    title: 'AI Search Discovery & Separate Internal Operations Software',
    summary:
      'Public storefronts stay fast and client-ready while internal team portals, AI creative tools, and CRM telemetry operate cleanly behind separate endpoints.',
    steps: [
      'Separated Portals: Client-facing pages stay uncluttered while team and operator consoles stay independent and private.',
      'AI & Google Search Ready: Structured Schema.org markup helps both traditional search engines and AI assistants surface your services.',
      'Key Safety: AI API keys and SMTP credentials stay server-side inside private backend environment variables.',
    ],
  },
];

export const SEED_REVIEWS: ClientReview[] = [
  {
    id: 'REV-101',
    name: 'Rohan Malhotra',
    role: 'Ecommerce Founder',
    rating: 5,
    recommend: true,
    serviceTag: 'Website Development',
    message:
      'Our new storefront displays all plans clearly on page one, and WhatsApp inquiries come straight to my desktop with complete requirements already filled in.',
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
    role: 'Clinic Director',
    rating: 5,
    recommend: true,
    serviceTag: 'Email & WhatsApp Automation',
    message:
      'Gmail auto-replies go out automatically within seconds and every client inquiry is logged cleanly in our sheet and dashboard without manual data entry.',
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
      'The 1,000 Rank It Google Maps setup paired with our 20-day Meta ad campaign drove steady local phone and WhatsApp inquiries from week one.',
    timeSpentOnSiteSec: 138,
    autoRewardPercent: 2,
    rewardStatus: 'Auto-Credited 2%',
    verified: true,
    syncedToSheet: true,
    createdAt: '2026-11-28T09:10:00.000Z',
  },
];

export const SEED_ADS: WebsiteAd[] = [];
