export type LeadSource = 'whatsapp' | 'email_form' | 'website_direct' | 'phone_call' | 'referral';

export type LeadStatus =
  | 'new'
  | 'contact_intent'
  | 'message_received'
  | 'contacted'
  | 'interested'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'converted'
  | 'rejected'
  | 'no_response';

export interface Lead {
  id: string;
  enquiryId: string; // e.g. ENQ-2026-000001
  name: string; // Can be "Unknown" if skipped
  email?: string;
  phone?: string;
  whatsapp?: string;
  service: string;
  package?: string;
  statedBudget?: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  createdAt: string;
  lastFollowUpAt?: string;
  isStale48h?: boolean;
  isEscalated72h?: boolean;
  assignedTo?: string;
}

export type ClientStatus =
  | 'onboarding'
  | 'active'
  | 'in_progress'
  | 'waiting_for_client'
  | 'under_review'
  | 'completed'
  | 'on_hold'
  | 'cancelled';

export interface Client {
  id: string;
  clientCode: string; // e.g. CLI-2026-001
  leadId?: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  whatsapp: string;
  service: string;
  package: string;
  agreedAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: ClientStatus;
  startDate: string;
  accountManager: string;
  filesCount: number;
  notes?: string;
  feedbackDueAt: string; // 60 days from activation
}

export type TeamRole =
  | 'super_admin'
  | 'sales_manager'
  | 'account_manager'
  | 'project_manager'
  | 'support_agent'
  | 'seo_specialist'
  | 'ads_specialist';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  department: string;
  activeTasks: number;
  activeClients: number;
  avatarColor: string;
  status: 'active' | 'away' | 'busy';
}

export type TicketCategory =
  | 'google_ads_issue'
  | 'meta_ads_issue'
  | 'budget_billing_issue'
  | 'seo_ranking_drop'
  | 'google_business_profile'
  | 'social_media_content'
  | 'website_down'
  | 'website_speed_hosting'
  | 'domain_ssl_problem'
  | 'crm_integration_issue'
  | 'whatsapp_automation_issue'
  | 'email_automation_issue'
  | 'lead_tracking_issue'
  | 'project_delivery_delay'
  | 'incorrect_deliverable'
  | 'communication_problem'
  | 'account_access_issue'
  | 'additional_service_request'
  | 'refund_cancellation'
  | 'other_custom';

export type TicketStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'waiting_for_customer'
  | 'resolved'
  | 'closed'
  | 'reopened';

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface SupportTicket {
  id: string;
  ticketId: string; // e.g. SUP-2026-000001
  customerName: string;
  contactMethod: 'whatsapp' | 'email';
  contactValue: string;
  customerType: 'active_client' | 'prospect' | 'past_client';
  clientId?: string;
  issueCategory: TicketCategory;
  categoryLabel: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedAgent?: string;
  createdAt: string;
  resolvedAt?: string;
  resolutionNotes?: string;
}

export interface PaymentRecord {
  id: string;
  clientId: string;
  clientName: string;
  invoiceNumber: string;
  dealName: string;
  agreedAmount: number;
  amountPaid: number;
  paymentMethod: 'upi_qr' | 'bank_neft' | 'razorpay' | 'cash';
  transactionRef: string;
  date: string;
  status: 'verified' | 'pending_verification';
  receiptUrl?: string;
}

export interface FeedbackReview {
  id: string;
  name: string; // or "Anonymous"
  service: string;
  rating: number; // 1-5
  comment: string;
  isPublicConsent: boolean;
  status: 'pending_review' | 'approved' | 'rejected';
  createdAt: string;
}

export interface FeedbackReminderTask {
  id: string;
  clientId: string;
  clientName: string;
  service: string;
  phoneOrWhatsApp: string;
  accountManager: string;
  activatedOn: string;
  dueDate: string;
  status: 'due' | 'contacted' | 'resolved';
  notes?: string;
}

export interface CommercialQuotation {
  leadId: string;
  service: string;
  package: string;
  publishedPrice: number;
  clientStatedBudget?: string;
  quotedAmount: number;
  negotiatedAmount: number;
  billingFrequency: 'one_time' | 'monthly' | 'milestone';
  additionalScope: string;
  decision: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
}

export interface ZohoIntegrationConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  region: 'in' | 'com' | 'eu';
  status: 'demo_mode' | 'connected' | 'auth_required' | 'sync_error';
  lastSyncedAt?: string;
  totalSyncedLeads: number;
}

export interface Appointment {
  id: string; // e.g. APPT-RAHUL-28NOV-42
  clientName: string;
  phone: string;
  email?: string;
  service: string;
  date: string;
  timeSlot: string;
  consultMode: 'whatsapp_call' | 'google_meet' | 'office_visit';
  status: 'Scheduled' | 'Completed' | 'Follow-up Needed' | 'Cancelled';
  discussionNotes?: string;
  dealOutcome?: 'Converted to Client' | 'Lost' | 'Follow-up Scheduled' | 'Pending Discussion';
  createdAt: string;
}
