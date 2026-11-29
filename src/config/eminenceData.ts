export interface EminenceService {
  id: string;
  title: string;
  shortTag: string;
  description: string;
  highlights: string[];
  icon: 'Handshake' | 'Image' | 'Film' | 'Sparkles';
}

export interface EminenceScope {
  id: string;
  name: string;
  badge: string;
  priceTag: string;
  description: string;
  deliverables: string[];
  popular?: boolean;
}

export interface EminenceEmailAddress {
  id: 'contact' | 'support' | 'complaints' | 'ghazi' | 'totem';
  email: string;
  role: string;
  description: string;
}

export interface EminenceProblemOption {
  id: string;
  label: string;
  targetEmail: 'contact' | 'support' | 'complaints' | 'ghazi' | 'totem';
  defaultSubjectPrefix: string;
}

export interface ClientFeedback {
  id: string;
  name: string;
  brandOrRole: string;
  rating: number; // 1 to 5
  recommend: boolean;
  serviceTag: string;
  message: string;
  createdAt: string;
  isNew?: boolean;
}

export const EMINENCE_BRAND = {
  name: 'Eminence',
  tagline: 'House of New Generation of Influence',
  aboutParagraph:
    'Welcome to Eminence. Operating at the forefront of digital production, our agency is dedicated to one uncompromising mission: House of New Generation of Influence. We architect bespoke digital solutions for high-tier creators, brands, and modern media ventures, transforming concepts into commanding creative authority.',
  stats: [
    { value: '80+', label: 'Creators & Media Ventures Scaled' },
    { value: '1M+', label: 'Monthly Organic & Brand Impressions' },
  ],
};

export const EMINENCE_EMAILS: EminenceEmailAddress[] = [
  {
    id: 'contact',
    email: 'contact@eminence.com',
    role: 'General & New Projects',
    description: 'Sponsorship inquiries, creative retainers & brand partnerships',
  },
  {
    id: 'support',
    email: 'support@eminence.com',
    role: 'Client Support Desk',
    description: 'Ongoing production help, revisions & technical support',
  },
  {
    id: 'complaints',
    email: 'complaints@eminence.com',
    role: 'Escalations & Complaints',
    description: 'Urgent quality grievances & executive resolution',
  },
  {
    id: 'ghazi',
    email: 'ghazi@eminence.com',
    role: 'Ghazi — Leadership',
    description: 'Direct executive desk for high-tier partnerships',
  },
  {
    id: 'totem',
    email: 'totem@eminence.com',
    role: 'Totem — Operations',
    description: 'Direct creative operations & production oversight',
  },
];

export const EMINENCE_SERVICES: EminenceService[] = [
  {
    id: 'sponsorships',
    title: 'Sponsorships',
    shortTag: 'Commercial Matchmaking',
    description:
      'Strategic commercial matchmaking, high-impact brand integrations, and creator-brand partnership management.',
    highlights: [
      'High-ticket sponsor acquisition & rate negotiation',
      'Seamless native ad-read scripting & integration',
      'End-to-end brand relationship & deliverable tracking',
    ],
    icon: 'Handshake',
  },
  {
    id: 'thumbnail-design',
    title: 'Thumbnail Design',
    shortTag: 'CTR Visual Packaging',
    description:
      'Conversion-engineered visual packaging crafted to maximize retention and click-through performance across platforms.',
    highlights: [
      'Data-backed A/B visual concepts & curiosity hooks',
      '3D composition, color grading & facial expression polish',
      'Rapid turnaround tuned to algorithm trends',
    ],
    icon: 'Image',
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    shortTag: 'Retention Post-Production',
    description:
      'Premium post-production, retention-driven visual pacing, sound design, and broadcast-ready narrative structure.',
    highlights: [
      'High-retention kinetic pacing & custom motion graphics',
      'Cinema-grade sound design, SFX & audio mastering',
      'Long-form YouTube documentaries & viral short-form cuts',
    ],
    icon: 'Film',
  },
  {
    id: 'digital-content',
    title: 'Digital Content & Creative Services',
    shortTag: 'Creative Authority',
    description:
      'Bespoke visual direction, custom asset production, and creative workflow optimization.',
    highlights: [
      'Complete channel identity & brand guidelines',
      'Custom overlays, motion packages & launch kits',
      'Scalable creator workflow & production systems',
    ],
    icon: 'Sparkles',
  },
];

export const EMINENCE_SCOPES: EminenceScope[] = [
  {
    id: 'creative-sprint',
    name: 'Creator Packaging Sprint',
    badge: 'Starter Scope',
    priceTag: 'Project Based / Custom',
    description:
      'Ideal for creators seeking immediate CTR uplift through high-converting thumbnails and retention editing.',
    deliverables: [
      'Custom Thumbnail Packaging (A/B Variants)',
      'Retention-Focused Video Post-Production',
      'Sound Design & Visual Pacing Polish',
      'Dedicated Support via support@eminence.com',
    ],
  },
  {
    id: 'growth-engine',
    name: 'Full Production & Sponsorships',
    badge: 'Most Requested',
    priceTag: 'Monthly Retainer',
    popular: true,
    description:
      'Complete growth architecture combining sponsorship matchmaking, thumbnails, editing, and creative direction.',
    deliverables: [
      'Active Sponsorship Outreach & Brand Deal Management',
      'Full Video Editing + Conversion Thumbnail Suite',
      'Bespoke Digital Assets & Creative Workflow',
      'Priority Executive Access (Totem & Ghazi)',
    ],
  },
  {
    id: 'brand-venture',
    name: 'Brand & Media Venture Partner',
    badge: 'Enterprise / Custom',
    priceTag: 'Custom Quote',
    description:
      'Tailored commercial integrations and full-scale digital production for modern brands and flagship creators.',
    deliverables: [
      'Multi-Creator Campaign Strategy & Execution',
      'Custom Creative Direction & Launch Assets',
      'Dedicated Production Pod & Priority SLA',
      'Direct Leadership Alignment',
    ],
  },
];

export const EMINENCE_PROBLEM_OPTIONS: EminenceProblemOption[] = [
  {
    id: 'general-info',
    label: 'General Information / Service Overview Only',
    targetEmail: 'contact',
    defaultSubjectPrefix: '[Eminence Info Request]',
  },
  {
    id: 'new-project',
    label: 'New Project / Retainer Quote Inquiry',
    targetEmail: 'contact',
    defaultSubjectPrefix: '[Eminence New Project]',
  },
  {
    id: 'sponsorship-deal',
    label: 'Sponsorship & Brand Partnership Proposal',
    targetEmail: 'contact',
    defaultSubjectPrefix: '[Eminence Sponsorships]',
  },
  {
    id: 'thumbnail-ctr',
    label: 'Thumbnail Design / CTR Optimization Issue',
    targetEmail: 'support',
    defaultSubjectPrefix: '[Eminence Support — Thumbnails]',
  },
  {
    id: 'video-revision',
    label: 'Video Editing / Post-Production Revision',
    targetEmail: 'support',
    defaultSubjectPrefix: '[Eminence Support — Editing]',
  },
  {
    id: 'workflow-asset',
    label: 'Digital Content / Asset Delivery Issue',
    targetEmail: 'support',
    defaultSubjectPrefix: '[Eminence Support — Assets]',
  },
  {
    id: 'turnaround-delay',
    label: 'Turnaround Delay / Communication Problem',
    targetEmail: 'complaints',
    defaultSubjectPrefix: '[Eminence Escalation]',
  },
  {
    id: 'formal-complaint',
    label: 'Formal Complaint / Quality Grievance',
    targetEmail: 'complaints',
    defaultSubjectPrefix: '[Eminence Formal Complaint]',
  },
  {
    id: 'executive-direct',
    label: 'Speak Directly with Leadership (Ghazi / Totem)',
    targetEmail: 'totem',
    defaultSubjectPrefix: '[Eminence Executive Desk]',
  },
];

export const SEED_FEEDBACKS: ClientFeedback[] = [
  {
    id: 'FB-EM-101',
    name: 'Aarav Mehta',
    brandOrRole: 'Gaming & Tech Creator (420K Subs)',
    rating: 5,
    recommend: true,
    serviceTag: 'Thumbnail Design & Video Editing',
    message:
      'Our average CTR jumped from 4.8% to 9.3% within three uploads. The pacing and bespoke visual packaging look straight out of a flagship studio.',
    createdAt: '2026-11-24T10:30:00.000Z',
  },
  {
    id: 'FB-EM-102',
    name: 'Zayd Qureshi',
    brandOrRole: 'Founder, Velox Hardware',
    rating: 5,
    recommend: true,
    serviceTag: 'Sponsorships',
    message:
      'Eminence handled every brand integration across six creators seamlessly. Clear rate negotiation, zero communication lag, and strong ROI.',
    createdAt: '2026-11-25T14:15:00.000Z',
  },
  {
    id: 'FB-EM-103',
    name: 'Karanveer Gill',
    brandOrRole: 'Documentary YouTuber',
    rating: 5,
    recommend: true,
    serviceTag: 'Video Editing',
    message:
      'Their sound design and retention hooks kept 64% average view duration on a 28-minute documentary. Best post-production team we have worked with.',
    createdAt: '2026-11-26T18:40:00.000Z',
  },
  {
    id: 'FB-EM-104',
    name: 'Rhea Kapoor',
    brandOrRole: 'Head of Partnerships, NovaStream',
    rating: 5,
    recommend: true,
    serviceTag: 'Digital Content & Creative Services',
    message:
      'From custom motion kits to creator launch assets, Totem and Ghazi delivered commanding creative authority ahead of schedule.',
    createdAt: '2026-11-27T09:20:00.000Z',
  },
  {
    id: 'FB-EM-105',
    name: 'Kabir Sharma',
    brandOrRole: 'Finance & Commentary Channel',
    rating: 5,
    recommend: true,
    serviceTag: 'Full Production & Sponsorships',
    message:
      'Switched to Eminence for complete management—two brand deals closed in month one and consistent 5/5 creative execution.',
    createdAt: '2026-11-28T16:05:00.000Z',
  },
];

export const TRUSTED_BRANDS = [
  'NOVASTREAM',
  'APEX CREATORS',
  'VELOX HARDWARE',
  'KINETIC LABS',
  'LUMINA MEDIA',
  'VANGUARD STUDIOS',
  'ORBITAL DIGITAL',
  'HYPERION NETWORK',
];

export const EMINENCE_FAQS = [
  {
    q: 'How does Eminence handle sponsorship matchmaking?',
    a: 'We manage the entire sponsorship pipeline — from vetting high-fit brands and negotiating commercial rates to scripting seamless creator integrations and handling post-campaign reporting.',
  },
  {
    q: 'How quickly do you deliver Thumbnails and Video Edits?',
    a: 'Thumbnails are typically delivered within 24–48 hours with A/B concept options. Full retention-engineered video edits are scheduled around your upload calendar with rapid revision cycles.',
  },
  {
    q: 'What if I am not sure which exact package or service I need yet?',
    a: 'No problem at all. Simply enter your name and email in our "Let\'s Talk!" section without selecting any service, and click Send via Gmail. Our system automatically marks it as an Information Request so our team can guide you.',
  },
  {
    q: 'How do I reach Customer Support or file a Complaint?',
    a: 'We have dedicated support channels at support@eminence.com and complaints@eminence.com, plus an instant 1-click Support Portal where you just pick your issue category and click Send via Gmail.',
  },
  {
    q: 'Can brands partner with Eminence for multi-creator campaigns?',
    a: 'Yes. Modern brands and media ventures work with us to architect end-to-end creator campaigns, bespoke creative assets, and high-converting digital production.',
  },
];
