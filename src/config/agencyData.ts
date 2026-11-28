import type { TicketCategory } from '../types/agency';

export interface AgencyServiceConfig {
  id: string;
  name: string;
  category: string;
  shortDesc: string;
  deliverables: string[];
  startingPrice: number;
  timeline: string;
  recommendedFor: string;
  iconName: string;
}

export interface AgencyPackageConfig {
  id: string;
  name: string;
  tagline: string;
  priceMonthly: number;
  popular?: boolean;
  deliverables: string[];
  adBudgetNote: string;
  projectDuration: string;
  exclusions: string[];
}

export const AGENCY_SERVICES: AgencyServiceConfig[] = [
  {
    id: 'local-seo-gmb',
    name: 'Local SEO & Google Business Profile',
    category: 'Local Search',
    shortDesc: 'Dominate Google 3-Pack rankings in Sri Ganganagar and surrounding areas to get daily walk-in & phone call enquiries.',
    deliverables: [
      'Google Business Profile (GBP) complete optimization',
      'Local citation building & NAP audit (50+ portals)',
      'Local keyword geotargeting & weekly posting',
      'Customer review management strategy',
      'Monthly call & direction request analytics report'
    ],
    startingPrice: 6999,
    timeline: 'Ongoing / 30 Days Cycle',
    recommendedFor: 'Doctors, Retail Stores, Clinics, Restaurants & Local Services',
    iconName: 'MapPin'
  },
  {
    id: 'google-ads-ppc',
    name: 'Google Ads & Search Campaigns (PPC)',
    category: 'Paid Advertising',
    shortDesc: 'Capture high-intent buyers ready to purchase right now with optimized search keywords, negative lists, and low CPC.',
    deliverables: [
      'Competitor keyword bidding & negative keyword filter',
      'High-CTR responsive search copy & ad extensions',
      'Conversion tracking setup (Phone calls, WhatsApp & Form leads)',
      'Daily bid optimization & ad fraud protection',
      'Bi-weekly performance audit & ROI report'
    ],
    startingPrice: 9999,
    timeline: 'Immediate Launch (48-72h)',
    recommendedFor: 'B2B Suppliers, Real Estate, Hospitals & High-Ticket Services',
    iconName: 'Search'
  },
  {
    id: 'meta-ads-instagram',
    name: 'Meta Ads (Facebook & Instagram Lead Gen)',
    category: 'Social Paid Ads',
    shortDesc: 'Laser-targeted video & carousel ad funnels delivering warm leads directly to your WhatsApp or sales team.',
    deliverables: [
      'Audience persona targeting & Lookalike audience creation',
      '3 High-converting graphic & video ad creatives',
      'Instant Lead Form + WhatsApp direct click integration',
      'Meta Pixel, Conversions API (CAPI) & event tracking',
      'A/B testing of hooks, copy & call-to-actions'
    ],
    startingPrice: 8999,
    timeline: 'Campaign Live in 3 Days',
    recommendedFor: 'E-commerce, Education, Gyms, Fashion & D2C Brands',
    iconName: 'Target'
  },
  {
    id: 'website-development',
    name: 'High-Converting Website Development',
    category: 'Web Tech',
    shortDesc: 'Lightning-fast, mobile-first websites with built-in WhatsApp lead capture, zero bounce rate, and 95+ PageSpeed.',
    deliverables: [
      'Modern responsive design (Mobile, Tablet, Laptop, Desktop)',
      'Automated 1-tap WhatsApp lead draft generator',
      'Free SSL security, cloud hosting setup & domain assistance',
      'On-page technical SEO & schema metadata',
      'Admin dashboard for easy content edits'
    ],
    startingPrice: 12999,
    timeline: '5 - 7 Business Days',
    recommendedFor: 'Any business wanting to look professional and convert traffic',
    iconName: 'Globe'
  },
  {
    id: 'landing-page-funnel',
    name: 'Ad Landing Page & Sales Funnels',
    category: 'Conversion Rate',
    shortDesc: 'Single-page conversion engines designed with buyer psychology to double your ad ROAS and slash cost-per-lead.',
    deliverables: [
      'Direct-response copywriting tailored to your offer',
      'Sticky bottom mobile WhatsApp & phone action bar',
      'Sub-second load time guarantee (<1.2s)',
      'Frictionless lead intake form & webhook alerts',
      'Full tracking pixel integration'
    ],
    startingPrice: 5999,
    timeline: '48 Hours Delivery',
    recommendedFor: 'Special offers, webinar registrations, product launches',
    iconName: 'Zap'
  },
  {
    id: 'social-media-branding',
    name: 'Social Media Management & Branding',
    category: 'Brand Building',
    shortDesc: 'Turn your Instagram and Facebook pages into an active digital showroom that commands respect and customer trust.',
    deliverables: [
      '12 to 16 Custom branded graphic posts & reels/month',
      'Viral caption writing & localized hashtag strategy',
      'Highlights curation & profile aesthetic makeover',
      'Customer DM/comment response guidelines',
      'Monthly reach & engagement growth report'
    ],
    startingPrice: 7999,
    timeline: 'Monthly Retainer',
    recommendedFor: 'Cafes, Salons, Designers, Builders & Lifestyle Brands',
    iconName: 'Share2'
  },
  {
    id: 'ecommerce-scaling',
    name: 'E-Commerce Growth & Store Setup',
    category: 'E-Commerce',
    shortDesc: 'Full Shopify/WooCommerce store setup with online payment gateway (UPI/Cards) and WhatsApp order notification automation.',
    deliverables: [
      'Product catalog setup (up to 100 products)',
      'Razorpay/PhonePe payment gateway integration',
      'Direct "Buy via WhatsApp" quick-checkout module',
      'Abandoned cart recovery sequence setup',
      'Inventory & shipping rate rule configuration'
    ],
    startingPrice: 18999,
    timeline: '10 - 14 Days',
    recommendedFor: 'Manufacturers, Boutiques, Ethnic Wear & Packaged Goods',
    iconName: 'ShoppingBag'
  },
  {
    id: 'marketing-automation-crm',
    name: 'Marketing Automation & Zoho CRM Sync',
    category: 'Automation',
    shortDesc: 'Stop losing leads! Automated WhatsApp follow-ups, instant email confirmations, and automated CRM pipeline setup.',
    deliverables: [
      'Lead intake integration with Zoho CRM / Supabase',
      'Automated instant WhatsApp greeting & brochure delivery',
      '48-hour & 72-hour automated sales team reminders',
      'Customer support ticketing workflow',
      'Centralized team task board setup'
    ],
    startingPrice: 11999,
    timeline: '4 - 6 Days',
    recommendedFor: 'Growing companies with 2+ sales or support agents',
    iconName: 'Cpu'
  }
];

export const AGENCY_PACKAGES: AgencyPackageConfig[] = [
  {
    id: 'starter-plan',
    name: 'Local Growth Starter',
    tagline: 'Ideal for local businesses getting started with digital marketing.',
    priceMonthly: 9999,
    deliverables: [
      'Google Business Profile (GMB) Rank Optimization',
      'Local SEO & 30+ Directory Citations',
      '8 Branded Social Media Posts / Month',
      '1-Tap WhatsApp Lead Capture Integration',
      'Bi-weekly Leads & Enquiries Report',
      'Email & WhatsApp Dedicated Support'
    ],
    adBudgetNote: 'Ad budget optional (Self-managed or + ₹3,000 service fee)',
    projectDuration: 'Monthly Retainer (Cancel Anytime)',
    exclusions: ['Custom Web Development', 'Video Shoot / Reels Editing', 'E-Commerce Setup']
  },
  {
    id: 'growth-pro-plan',
    name: 'Performance Lead Pro',
    tagline: 'Our most popular plan: Engineered to generate consistent daily client leads.',
    priceMonthly: 19999,
    popular: true,
    deliverables: [
      'Full Meta Ads (FB & Insta) OR Google Search Ads Setup',
      'High-Converting Ad Landing Page Included (Free)',
      '14 Custom Graphics & 4 Short Video/Reel Edits',
      'Local SEO + Google Maps Review Funnel',
      'WhatsApp Automation & Instant Lead Alerts',
      'Dedicated Account Manager & Weekly Strategy Calls',
      'Real-time CRM Dashboard Access'
    ],
    adBudgetNote: 'Recommended Ad Spend: ₹10,000 - ₹30,000/mo (paid directly to Meta/Google)',
    projectDuration: 'Monthly Retainer',
    exclusions: ['Full E-Commerce App Development', 'Celebrity Influencer Marketing']
  },
  {
    id: 'scale-enterprise-plan',
    name: 'Full-Stack Authority',
    tagline: 'Complete 360° marketing takeover for established brands and clinics.',
    priceMonthly: 34999,
    deliverables: [
      'Multi-Channel Paid Ads (Google Ads + Meta Ads Simultaneous)',
      'Complete Custom Modern Website Development Included',
      '20+ Creative Posts, Stories & 8 Edited Video Reels',
      'Full Zoho CRM & WhatsApp Cloud API Automation',
      'Customer Support Ticket Desk Setup',
      'Competitor Keyword Hijacking & Deep SEO',
      'Priority 24/7 WhatsApp Hotline Support'
    ],
    adBudgetNote: 'Recommended Ad Spend: ₹30,000+/mo (paid directly to Meta/Google)',
    projectDuration: 'Monthly Retainer',
    exclusions: ['External PR Television / Radio ads']
  },
  {
    id: 'custom-plan',
    name: 'Custom Tailored Retainer',
    tagline: 'Custom scope built exactly around your specific industry and goals.',
    priceMonthly: 0,
    deliverables: [
      'Pick & choose exact required deliverables',
      'Custom budget and milestone payment terms',
      'Dedicated team allocation (Developer + Ads Specialist)',
      'Full IP and source code ownership',
      'Custom SLA and contract terms'
    ],
    adBudgetNote: 'Custom ad spend allocation',
    projectDuration: 'Milestone / Quarterly Contract',
    exclusions: ['None (Fully customized)']
  }
];

export const SUPPORT_CATEGORIES: { id: TicketCategory; label: string; department: string }[] = [
  { id: 'google_ads_issue', label: 'Google Ads: Ad Disapproved or Zero Impressions', department: 'PPC Ads' },
  { id: 'meta_ads_issue', label: 'Meta Ads: Ad Account Restricted / Under Review', department: 'Social Ads' },
  { id: 'budget_billing_issue', label: 'Advertising Budget / Billing Mismatch', department: 'Finance' },
  { id: 'seo_ranking_drop', label: 'SEO: Keyword Ranking or Traffic Drop Alert', department: 'SEO Team' },
  { id: 'google_business_profile', label: 'Google Business Profile (GMB) Verification / Suspension', department: 'Local SEO' },
  { id: 'social_media_content', label: 'Social Media: Post Revision / Urgent Correction', department: 'Content' },
  { id: 'website_down', label: 'Website Down / 404 Error / Not Loading', department: 'Web Tech' },
  { id: 'website_speed_hosting', label: 'Website Loading Slow / Hosting Storage Full', department: 'Web Tech' },
  { id: 'domain_ssl_problem', label: 'Domain Expiry or SSL Not Secure Warning', department: 'DevOps' },
  { id: 'crm_integration_issue', label: 'CRM: Leads Not Syncing to Zoho CRM', department: 'Automation' },
  { id: 'whatsapp_automation_issue', label: 'WhatsApp: Automated Lead Drafts Failing', department: 'Automation' },
  { id: 'email_automation_issue', label: 'Email: Confirmation or Invoices Not Reaching Inbox', department: 'Automation' },
  { id: 'lead_tracking_issue', label: 'Lead Quality / Irrelevant Enquiries Reporting', department: 'Strategy' },
  { id: 'project_delivery_delay', label: 'Deliverable Timeline / Deadline Delay Alert', department: 'Operations' },
  { id: 'incorrect_deliverable', label: 'Incorrect Deliverable / Needs Revision', department: 'QA Team' },
  { id: 'communication_problem', label: 'Sales/Account Manager Response Delay', department: 'Management' },
  { id: 'account_access_issue', label: 'Credentials / Access Permission Required', department: 'Admin' },
  { id: 'additional_service_request', label: 'Want to Upgrade Plan or Add More Services', department: 'Sales' },
  { id: 'refund_cancellation', label: 'Service Cancellation or Refund Dispute', department: 'Finance' },
  { id: 'other_custom', label: 'Other Custom Issue / General Grievance', department: 'Support Desk' }
];

export const AGENCY_CONFIG = {
  name: 'Apex Growth Marketing Agency',
  legalName: 'Apex Growth Digital Private Limited',
  tagline: 'High-Impact Digital Marketing & Automated Lead Acquisition',
  address: 'Kedar Chowk, Purani Abadi, Sri Ganganagar, Rajasthan 335001',
  
  // 1. Order & Sales Contacts (Top 2 Options)
  phone: '8005844014',
  phoneFormatted: '+91 80058 44014',
  whatsappIntl: '918005844014',
  salesEmail: 'shivamkumarrj15@gmail.com',

  // 2. Customer Support Desk Contacts (Bottom 2 Options)
  supportPhone: '9414055014',
  supportPhoneFormatted: '+91 94140 55014',
  supportWhatsappIntl: '919414055014',
  supportEmail: 'shivamkumarrj15@gmail.com',

  workingHours: 'Mon - Sat: 9:30 AM - 8:00 PM (IST)',
  supportHours: '24/7 Client Emergency Care & Ticket Monitoring',
  stats: {
    clientsServed: '180+',
    totalLeadsDelivered: '24,000+',
    averageRoas: '4.2x',
    clientRetentionRate: '92%'
  }
};
