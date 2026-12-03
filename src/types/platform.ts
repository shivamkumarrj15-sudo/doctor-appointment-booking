export type PublicSubdomainKey = 'main' | 'contact';

export type WebsitePlanTierId = 'basic' | 'standard' | 'advanced';
export type PerformancePlanTierId = '10-day' | '20-day' | '1-month';
export type PlanTierId = WebsitePlanTierId | PerformancePlanTierId;

export type AdPlacement = 'front' | 'bottom';

export interface DepartmentChannel {
  subdomain: PublicSubdomainKey;
  label: string;
  host: string;
  entryFile: string;
  email: string;
  whatsappNumber: string;
  description: string;
}

export interface ServiceItem {
  id: 'web-dev' | 'performance-marketing' | 'google-map-seo' | 'automation';
  code: string;
  title: string;
  shortLine: string;
  tagline: string;
  briefExplanation: string;
  charge: string;
  iconName: 'Globe' | 'Workflow' | 'TrendingUp' | 'MapPin';
}

export interface ServicePlan {
  id: PlanTierId;
  name: string;
  tag: string;
  charge: string;
  bestFor: string;
  deliveryDays: string;
  revisions: string;
  hostingDomain: string;
  billingType: string;
  summary: string;
  deliverables: string[];
}

export interface AutomationPricingBlock {
  id: string;
  title: string;
  priceRange: string;
  badge: string;
  summary: string;
  features: string[];
}

export interface ClientReview {
  id: string;
  name: string;
  role: string;
  rating: number;
  recommend: boolean;
  serviceTag: string;
  message: string;
  timeSpentOnSiteSec?: number;
  autoRewardPercent: 2;
  rewardStatus: 'Auto-Credited 2%';
  verified: boolean;
  syncedToSheet: boolean;
  createdAt: string;
}

export interface CrmLead {
  id: string;
  name: string;
  email?: string;
  channel: 'Website Email' | 'WhatsApp' | 'Prior Email Discussion' | 'Support Complaint';
  isComplaint?: boolean;
  selectedServices: string[];
  selectedPlan?: string;
  requirements?: string[];
  notes: string;
  timeSpentOnSiteSec: number;
  simpleSeoKeywords: string[];
  aiSeoKeywords: string[];
  teamNotified: boolean;
  assignedHandlerEmail?: string;
  clientRequirement?: string;
  solutionProvided?: string;
  feedbackGiven?: string;
  isPartial: boolean;
  missingFields: string[];
  adminRequestedFollowUp?: boolean;
  contactTeamReplyNote?: string;
  status: 'New' | 'Auto-Replied' | 'Partial Info' | 'Team Checking' | 'Resolved';
  autoReplySent: boolean;
  syncedToSheet: boolean;
  createdAt: string;
}

export interface TeamNotificationItem {
  id: string;
  leadId: string;
  userName: string;
  userEmail?: string;
  channel: 'Website Email' | 'WhatsApp' | 'Prior Email Discussion' | 'Support Complaint';
  isComplaint?: boolean;
  timeSpentOnSiteSec: number;
  summary: string;
  simpleSeoKeywords: string[];
  aiSeoKeywords: string[];
  assignedHandlerEmail?: string;
  clientRequirement?: string;
  solutionProvided?: string;
  feedbackGiven?: string;
  isPartial: boolean;
  missingFields: string[];
  adminRequestedFollowUp?: boolean;
  status: 'Pending Team Action' | 'Partial Info' | 'Reported to Admin' | 'Resolved';
  teamNote?: string;
  createdAt: string;
}

export interface EmailAutomationLog {
  id: string;
  direction: 'Auto-Reply' | 'Team Notification' | 'Inbound Reply' | 'Feedback Record';
  recipientEmail: string;
  subject: string;
  status: 'Delivered via Webhook' | 'Queued (Local Store)';
  createdAt: string;
}

export interface WebsiteAd {
  id: string;
  adType: 'photo' | 'video';
  placement: AdPlacement;
  showOneMinutePopup: boolean;
  adTopic?: string;
  businessDetails?: string;
  generatedByAi?: boolean;
  headlineText: string;
  overlayText: string;
  ctaLabel?: string;
  targetUrl: string;
  imageDataUrl?: string;
  videoUrl?: string;
  videoDurationSec: number; // 5 to 10 seconds
  active: boolean;
  impressions: number;
  clicks: number;
  createdAt: string;
}

export interface SeoKeywordCounts {
  simpleSeo: Record<string, number>;
  aiSeo: Record<string, number>;
}

export interface DomainDnsRecord {
  id: string;
  subdomain: string;
  type: 'A' | 'CNAME' | 'MX' | 'TXT' | 'NS';
  host: string;
  target: string;
  sslStatus: 'TLS 1.3 Active' | 'Pending';
  purpose: string;
}

export interface AdminConfig {
  brandName: string;
  primaryDomain: string;
  personalRoutingEmail: string;
  personalWhatsAppNumber: string;
  contactTeamEmails: [string, string, string];
  customerSupportEmail: string;
  autoReplyFromEmail: string;
  autoResponderEnabled: boolean;
  autoReplySubject: string;
  autoReplyBody: string;
  appsScriptWebhookUrl: string;
  googleSheetUrl: string;
  adminPasscode: string;
  departments: Record<PublicSubdomainKey, DepartmentChannel>;
}

export interface CrmTelemetry {
  totalVisitors: number;
  uniqueSessions: number;
  totalFeedbacks: number;
  totalLeads: number;
  autoRepliesSent: number;
  totalTimeSpentSec: number;
  avgTimeSpentSec: number;
  lastVisitorAt: string;
}

export interface ManagementActivityLog {
  id: string;
  desk: 'Contact & Support Team' | 'Management Team' | 'Automation';
  actor: string;
  action: string;
  targetId?: string;
  createdAt: string;
}
