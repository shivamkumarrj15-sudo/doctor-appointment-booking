export type PublicSubdomainKey = 'main' | 'contact';

export type WebsitePlanTierId = 'basic' | 'standard' | 'advanced';
export type PerformancePlanTierId = '10-day' | '20-day' | '1-month';
export type PlanTierId = WebsitePlanTierId | PerformancePlanTierId;

export type AdPlacement = 'front' | 'bottom' | 'guide';

export type AppRole = 'ADMIN' | 'SUPPORT_MANAGER' | 'SUPPORT_AGENT';

export type TicketStatus =
  | 'NEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CUSTOMER'
  | 'WAITING_FOR_INTERNAL_TEAM'
  | 'ADMIN_REVIEW_REQUIRED'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED';

export type CompletenessStatus = 'INCOMPLETE' | 'READY_FOR_REVIEW' | 'COMPLETE';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TicketChannel =
  | 'WEBSITE_EMAIL'
  | 'WEBSITE_WHATSAPP'
  | 'EMAIL'
  | 'WHATSAPP'
  | 'PHONE'
  | 'MANUAL';

export type DeliveryStatus =
  | 'RECEIVED'
  | 'QUEUED'
  | 'SENDING'
  | 'ACCEPTED'
  | 'SENT'
  | 'DELIVERED'
  | 'READ'
  | 'FAILED'
  | 'BOUNCED';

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
  syncedToSheet?: boolean;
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
  videoDurationSec: number;
  delaySeconds?: number;
  autoplay?: boolean;
  active: boolean;
  impressions: number;
  clicks: number;
  createdAt: string;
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

export interface PublicSiteTelemetry {
  totalVisitors: number;
  totalReviews: number;
}

export interface UnsyncedPublicDraft {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  channel: 'WEBSITE_EMAIL' | 'WEBSITE_WHATSAPP';
  isComplaint: boolean;
  selectedServices: string[];
  selectedPlan: string | null;
  requirements: string[];
  notes: string;
  privacyConsentAccepted: boolean;
  timeSpentOnSiteSec: number;
  error: string;
  createdAt: string;
}

// ============================================================================
// Centralized Supabase CRM Models
// ============================================================================

export interface StaffProfile {
  id: string;
  full_name: string;
  email: string;
  role: AppRole;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerRecord {
  id: string;
  customer_reference: string;
  full_name: string;
  email: string | null;
  normalized_email: string | null;
  phone: string | null;
  normalized_phone: string | null;
  company_name: string;
  first_contact_at: string;
  last_contact_at: string;
  lead_source: string;
  customer_status: 'ACTIVE' | 'VIP' | 'INACTIVE' | 'BLOCKED';
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerChannelRecord {
  id: string;
  customer_id: string;
  channel_type: 'EMAIL' | 'WHATSAPP_PHONE' | 'WHATSAPP_BSUID' | 'PHONE' | 'OTHER';
  external_identity: string;
  normalized_identity: string;
  display_label: string;
  verified: boolean;
  created_at: string;
}

export interface TicketRecord {
  id: string;
  ticket_number: string;
  customer_id: string;
  subject: string;
  description: string;
  channel: TicketChannel;
  category: string;
  inquiry_type: string;
  selected_services: string[];
  selected_plan: string | null;
  requirements: string[];
  is_complaint: boolean;
  priority: TicketPriority;
  status: TicketStatus;
  completeness_status: CompletenessStatus;
  assigned_to: string | null;
  assigned_by: string | null;
  created_at: string;
  updated_at: string;
  last_activity_at: string;
  response_due_at: string | null;
  first_human_response_at: string | null;
  reminder_3h_sent_at: string | null;
  escalated_4h_at: string | null;
  is_overdue: boolean;
  resolution_at: string | null;
  closed_at: string | null;
  next_follow_up_at: string | null;
  unread_customer_reply: boolean;
  time_spent_on_site_sec: number;
  email_thread_id: string | null;
  whatsapp_conversation_id: string | null;
  customer_requirement: string;
  what_customer_asked: string;
  action_taken: string;
  actual_response_provided: string;
  response_channel: string;
  customer_outcome: string;
  next_action: string;
  customer_feedback: string;
  quotation_shared: string;
  pending_reason: string;
  pending_with_whom: string;
  pending_responsible_user_id: string | null;
  not_interested_reason: string;
  resolution_summary: string;
  admin_review_requested: boolean;
  admin_review_note: string;
  missing_fields: string[];
  last_updated_by: string | null;
  customer?: CustomerRecord | null;
  assignee?: StaffProfile | null;
}

export interface TicketMessageRecord {
  id: string;
  ticket_id: string;
  sender_type: 'CUSTOMER' | 'AGENT' | 'SYSTEM' | 'AUTOMATION';
  sender_user_id: string | null;
  sender_identity: string;
  direction: 'INBOUND' | 'OUTBOUND' | 'INTERNAL';
  channel: string;
  subject: string | null;
  message_body: string;
  provider: string | null;
  provider_message_id: string | null;
  provider_thread_id: string | null;
  delivery_status: DeliveryStatus;
  delivery_error: string | null;
  is_automated: boolean;
  created_at: string;
  sent_at: string | null;
  delivered_at: string | null;
}

export interface InternalNoteRecord {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author?: StaffProfile | null;
}

export interface TicketAssignmentRecord {
  id: string;
  ticket_id: string;
  assigned_to: string | null;
  assigned_by: string | null;
  previous_assignee: string | null;
  reason: string;
  assigned_at: string;
}

export interface TicketEventRecord {
  id: string;
  ticket_id: string;
  customer_id: string | null;
  actor_user_id: string | null;
  actor_label: string;
  event_type: string;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  description: string;
  created_at: string;
}

export interface FollowUpRecord {
  id: string;
  customer_id: string;
  ticket_id: string;
  assigned_to: string | null;
  created_by: string | null;
  reason: string;
  channel: string;
  previous_interaction: string;
  next_action: string;
  scheduled_at: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';
  completed_at: string | null;
  notes: string;
  created_at: string;
  customer?: CustomerRecord | null;
  ticket?: Pick<TicketRecord, 'id' | 'ticket_number' | 'subject' | 'status'> | null;
  assignee?: StaffProfile | null;
}

export interface CrmNotificationRecord {
  id: string;
  recipient_user_id: string;
  ticket_id: string | null;
  follow_up_id: string | null;
  notification_type: string;
  title: string;
  message: string;
  read_status: boolean;
  read_at: string | null;
  created_at: string;
}

export interface OutboundJobRecord {
  id: string;
  job_type: string;
  channel: string;
  ticket_id: string | null;
  message_id: string | null;
  recipient: string;
  payload: Record<string, unknown>;
  payload_reference: string;
  status: 'QUEUED' | 'SENDING' | 'ACCEPTED' | 'SENT' | 'DELIVERED' | 'FAILED' | 'BOUNCED' | 'DEAD_LETTER';
  attempt_count: number;
  max_attempts: number;
  next_attempt_at: string;
  last_error: string | null;
  provider_message_id: string | null;
  idempotency_key: string;
  created_at: string;
  updated_at: string;
}

export interface WebhookEventRecord {
  id: string;
  provider: string;
  external_event_id: string;
  event_type: string;
  signature_verified: boolean;
  processing_status: 'RECEIVED' | 'PROCESSED' | 'DUPLICATE' | 'FAILED';
  error_message: string | null;
  processed_at: string | null;
  created_at: string;
}

export interface AttachmentRecord {
  id: string;
  ticket_id: string;
  message_id: string | null;
  uploaded_by: string | null;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  storage_bucket: string;
  storage_path: string;
  is_internal: boolean;
  created_at: string;
}

export interface IntegrationStatusRecord {
  integration_key: string;
  display_name: string;
  connected: boolean;
  provider_name: string;
  config_completeness: number;
  last_event_at: string | null;
  last_sync_at: string | null;
  last_error: string | null;
  details: Record<string, unknown>;
  updated_at: string;
}

export interface SlaSettingsRecord {
  id: number;
  first_reminder_minutes: number;
  escalation_minutes: number;
  support_email: string;
  admin_notification_email: string;
  escalation_recipients: string[];
  timezone: string;
  use_business_hours: boolean;
  business_days: number[];
  business_start_hour: number;
  business_end_hour: number;
  holidays: string[];
  crm_base_url: string;
  updated_at: string;
}

export interface CustomerMasterProfileData {
  customer: CustomerRecord;
  channels: CustomerChannelRecord[];
  tickets: TicketRecord[];
  messages: TicketMessageRecord[];
  notes: InternalNoteRecord[];
  followUps: FollowUpRecord[];
  events: TicketEventRecord[];
}

export interface TicketWorkspaceData {
  ticket: TicketRecord;
  messages: TicketMessageRecord[];
  notes: InternalNoteRecord[];
  assignments: TicketAssignmentRecord[];
  events: TicketEventRecord[];
  followUps: FollowUpRecord[];
  attachments: AttachmentRecord[];
}

export interface LegacyImportRow {
  legacyId: string;
  name: string;
  email?: string;
  phone?: string;
  channel?: string;
  isComplaint?: boolean;
  requirement?: string;
  solution?: string;
  status?: string;
  createdAt?: string;
}

export interface AdminConfig {
  brandName: string;
  primaryDomain: string;
  personalRoutingEmail: string;
  personalWhatsAppNumber: string;
  contactTeamEmails: string[];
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
  uniqueSessions?: number;
  totalFeedbacks: number;
  totalLeads: number;
  autoRepliesSent: number;
  totalTimeSpentSec: number;
  avgTimeSpentSec: number;
  lastVisitorAt: string;
}

export interface SeoKeywordCounts {
  simpleSeo: Record<string, number>;
  aiSeo: Record<string, number>;
}
