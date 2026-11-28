import { createContext, useContext, useState, useEffect } from 'react';
import type { FC, ReactNode } from 'react';
import type {
  Lead,
  LeadStatus,
  Client,
  TeamMember,
  SupportTicket,
  PaymentRecord,
  FeedbackReview,
  FeedbackReminderTask,
  CommercialQuotation,
  ZohoIntegrationConfig,
  TicketStatus,
  TicketCategory,
  Appointment,
} from '../types/agency';
import { SUPPORT_CATEGORIES } from '../config/agencyData';

interface AgencyContextType {
  leads: Lead[];
  clients: Client[];
  team: TeamMember[];
  tickets: SupportTicket[];
  appointments: Appointment[];
  payments: PaymentRecord[];
  reviews: FeedbackReview[];
  feedbackTasks: FeedbackReminderTask[];
  zohoConfig: ZohoIntegrationConfig;
  
  // Public Funnel Actions
  createWhatsAppLead: (name: string, service?: string, pkg?: string) => { enquiryId: string; whatsappUrl: string };
  createEmailLead: (data: { name?: string; email: string; phone: string; service: string; pkg?: string; message?: string }) => { enquiryId: string };
  createAppointment: (data: {
    clientName: string;
    phone: string;
    email?: string;
    service: string;
    date: string;
    timeSlot: string;
    consultMode: 'whatsapp_call' | 'google_meet' | 'office_visit';
    discussionNotes?: string;
  }) => { appointmentId: string; whatsappUrl: string };
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  submitSupportTicket: (data: {
    customerName?: string;
    contactMethod: 'whatsapp' | 'email';
    contactValue: string;
    customerType: 'active_client' | 'prospect' | 'past_client';
    issueCategory: TicketCategory;
    description: string;
  }) => { ticketId: string };
  submitPublicReview: (data: { name?: string; service?: string; rating: number; comment: string; isPublicConsent: boolean }) => void;
  
  // Admin Commercial & CRM Actions
  approveCommercialDeal: (quotation: CommercialQuotation, accountManagerName?: string) => void;
  rejectLead: (leadId: string, reason: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus, notes?: string) => void;
  updateLeadDetails: (leadId: string, updates: Partial<Lead>) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus, resolutionNotes?: string) => void;
  recordPayment: (clientId: string, amount: number, method: 'upi_qr' | 'bank_neft' | 'razorpay' | 'cash', transactionRef: string) => void;
  moderateReview: (reviewId: string, action: 'approve' | 'reject') => void;
  resolveFeedbackTask: (taskId: string, notes: string) => void;
  updateZohoSettings: (newConfig: Partial<ZohoIntegrationConfig>) => void;
  triggerZohoSync: () => void;
  resetToDemoData: () => void;
}

const AgencyDataContext = createContext<AgencyContextType | undefined>(undefined);

const STORAGE_KEYS = {
  LEADS: 'agency_crm_leads_v2',
  CLIENTS: 'agency_crm_clients_v2',
  TEAM: 'agency_crm_team_v2',
  TICKETS: 'agency_crm_tickets_v2',
  APPOINTMENTS: 'agency_crm_appointments_v2',
  PAYMENTS: 'agency_crm_payments_v2',
  REVIEWS: 'agency_crm_reviews_v2',
  TASKS: 'agency_crm_tasks_v2',
  ZOHO: 'agency_crm_zoho_v2',
};

const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'APPT-RAJESH-28NOV-51',
    clientName: 'Rajesh Singhal',
    phone: '9828011223',
    email: 'rajesh@singhaledu.com',
    service: 'Meta Ads (Facebook & Instagram Lead Gen)',
    date: '2026-11-29',
    timeSlot: '11:00 AM - 01:00 PM (Morning)',
    consultMode: 'google_meet',
    status: 'Scheduled',
    discussionNotes: 'NEET Coaching institute in Sri Ganganagar. Target: 100+ new student admissions.',
    dealOutcome: 'Pending Discussion',
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'APPT-DR-PAREEK-27NOV-34',
    clientName: 'Dr. Meenakshi Pareek',
    phone: '9414055512',
    email: 'dr.meenakshi@pareekclinic.com',
    service: 'Local SEO & Google Business Profile',
    date: '2026-11-27',
    timeSlot: '03:00 PM - 05:00 PM (Afternoon)',
    consultMode: 'whatsapp_call',
    status: 'Completed',
    discussionNotes: 'Agreed on ₹9,999/mo Local Growth plan. Shared onboarding invoice for IVF clinic.',
    dealOutcome: 'Converted to Client',
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
  },
  {
    id: 'APPT-ANIL-26NOV-22',
    clientName: 'Anil Godara',
    phone: '9782044882',
    service: 'High-Converting Next/React Website',
    date: '2026-11-26',
    timeSlot: '05:00 PM - 07:00 PM (Evening)',
    consultMode: 'office_visit',
    status: 'Follow-up Needed',
    discussionNotes: 'Client visited office. Discussed seeds e-commerce portal with Razorpay payment gateway.',
    dealOutcome: 'Follow-up Scheduled',
    createdAt: new Date(Date.now() - 60 * 3600000).toISOString(),
  },
];

// Initial realistic demo seed data with smart Name-based usernames
const SEED_LEADS: Lead[] = [
  {
    id: 'lead-1',
    enquiryId: 'VIKRAM-28NOV-101',
    name: 'Vikram Shekhawat',
    phone: '9829012345',
    whatsapp: '9829012345',
    service: 'Google Ads & Search Campaigns (PPC)',
    package: 'Performance Lead Pro (₹19,999/mo)',
    statedBudget: '₹20,000 - ₹30,000/mo',
    source: 'whatsapp',
    status: 'negotiation',
    notes: 'Requires Google Ads for Kota stone exports. Negotiating on monthly management fee.',
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
    assignedTo: 'Amit Kumar (Sales)',
  },
  {
    id: 'lead-2',
    enquiryId: 'MEENAKSHI-28NOV-102',
    name: 'Dr. Meenakshi Pareek',
    email: 'dr.meenakshi@pareekclinic.com',
    phone: '9414055512',
    whatsapp: '9414055512',
    service: 'Local SEO & Google Business Profile',
    package: 'Local Growth Starter (₹9,999/mo)',
    statedBudget: '₹10,000/mo',
    source: 'email_form',
    status: 'proposal_sent',
    notes: 'Wants to rank for IVF Clinic & Gynaecologist in Sri Ganganagar. Proposal sent yesterday.',
    createdAt: new Date(Date.now() - 52 * 3600000).toISOString(), // >48h ago
    isStale48h: true,
    assignedTo: 'Neha Sharma (Account Lead)',
  },
  {
    id: 'lead-3',
    enquiryId: 'GUEST-28NOV-103',
    name: 'Unknown',
    source: 'whatsapp',
    service: 'Website Development',
    status: 'contact_intent',
    notes: 'Clicked WhatsApp button from website hero; skipped name input. Ingested as GUEST-28NOV-103.',
    createdAt: new Date(Date.now() - 76 * 3600000).toISOString(), // >72h ago
    isEscalated72h: true,
  },
  {
    id: 'lead-4',
    enquiryId: 'HARPREET-28NOV-104',
    name: 'Harpreet Singh Sandhu',
    email: 'harpreet@sandhufurniture.in',
    phone: '9878099881',
    whatsapp: '9878099881',
    service: 'Meta Ads (Facebook & Instagram Lead Gen)',
    package: 'Performance Lead Pro (₹19,999/mo)',
    source: 'email_form',
    status: 'new',
    notes: 'Needs interior furniture catalogue ads across Rajasthan & Punjab.',
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
];

const SEED_CLIENTS: Client[] = [
  {
    id: 'client-1',
    clientCode: 'CLI-2026-001',
    leadId: 'lead-prior-1',
    name: 'Sunil Agarwal',
    businessName: 'Marwar Agro Food Industries',
    email: 'sunil@marwaragro.com',
    phone: '9414077889',
    whatsapp: '9414077889',
    service: 'Full-Stack Authority',
    package: 'Full-Stack Authority (₹34,999/mo)',
    agreedAmount: 32000,
    paidAmount: 20000,
    balanceAmount: 12000,
    status: 'active',
    startDate: '2026-09-15',
    accountManager: 'Neha Sharma',
    filesCount: 14,
    notes: 'Contract renewed for Q4. Monthly SEO & Meta Ads delivering ~65 wholesale inquiries.',
    feedbackDueAt: new Date(Date.now() - 5 * 86400000).toISOString(), // Feedback Due now!
  },
  {
    id: 'client-2',
    clientCode: 'CLI-2026-002',
    leadId: 'lead-prior-2',
    name: 'Dr. Rajiv Sethi',
    businessName: 'Sethi Multispeciality Dental',
    email: 'contact@sethidental.in',
    phone: '9828011223',
    whatsapp: '9828011223',
    service: 'Local SEO & Google Business Profile',
    package: 'Local Growth Starter (₹9,999/mo)',
    agreedAmount: 9999,
    paidAmount: 9999,
    balanceAmount: 0,
    status: 'active',
    startDate: '2026-10-01',
    accountManager: 'Amit Kumar',
    filesCount: 8,
    notes: 'Ranks #1 for "Best Dentist Sri Ganganagar". Zero outstanding balance.',
    feedbackDueAt: new Date(Date.now() + 25 * 86400000).toISOString(),
  },
  {
    id: 'client-3',
    clientCode: 'CLI-2026-003',
    leadId: 'lead-prior-3',
    name: 'Pooja Chhabra',
    businessName: 'Ananya Boutique & Fashion',
    email: 'pooja@ananyaboutique.com',
    phone: '9783044556',
    whatsapp: '9783044556',
    service: 'E-Commerce Growth & Store Setup',
    package: 'Custom Store + Meta Ads',
    agreedAmount: 25000,
    paidAmount: 15000,
    balanceAmount: 10000,
    status: 'in_progress',
    startDate: '2026-11-05',
    accountManager: 'Priyanka Verma',
    filesCount: 22,
    notes: 'Shopify catalog uploaded. Testing Razorpay checkout and Meta Catalog ads.',
    feedbackDueAt: new Date(Date.now() + 45 * 86400000).toISOString(),
  },
];

const SEED_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Shivam S. (Agency Director)',
    email: 'director@apexgrowthagency.com',
    role: 'super_admin',
    department: 'Executive',
    activeTasks: 4,
    activeClients: 12,
    avatarColor: 'bg-blue-600',
    status: 'active',
  },
  {
    id: 'team-2',
    name: 'Neha Sharma',
    email: 'neha@apexgrowthagency.com',
    role: 'account_manager',
    department: 'Client Success',
    activeTasks: 7,
    activeClients: 6,
    avatarColor: 'bg-emerald-600',
    status: 'active',
  },
  {
    id: 'team-3',
    name: 'Amit Kumar',
    email: 'amit@apexgrowthagency.com',
    role: 'sales_manager',
    department: 'Sales & Growth',
    activeTasks: 5,
    activeClients: 4,
    avatarColor: 'bg-indigo-600',
    status: 'busy',
  },
  {
    id: 'team-4',
    name: 'Priyanka Verma',
    email: 'priyanka@apexgrowthagency.com',
    role: 'ads_specialist',
    department: 'Performance Marketing',
    activeTasks: 8,
    activeClients: 5,
    avatarColor: 'bg-purple-600',
    status: 'active',
  },
  {
    id: 'team-5',
    name: 'Karan Joshi',
    email: 'karan@apexgrowthagency.com',
    role: 'support_agent',
    department: 'Customer Care & Ticketing',
    activeTasks: 3,
    activeClients: 0,
    avatarColor: 'bg-amber-600',
    status: 'active',
  },
];

const SEED_TICKETS: SupportTicket[] = [
  {
    id: 'tick-1',
    ticketId: 'SUP-2026-000101',
    customerName: 'Pooja Chhabra',
    contactMethod: 'whatsapp',
    contactValue: '9783044556',
    customerType: 'active_client',
    clientId: 'client-3',
    issueCategory: 'meta_ads_issue',
    categoryLabel: 'Meta Ads: Ad Account Restricted / Under Review',
    description: 'Received a notification on Instagram Ad account: "Identity verification required". Ads currently paused.',
    priority: 'urgent',
    status: 'in_progress',
    assignedAgent: 'Karan Joshi (Support Desk)',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'tick-2',
    ticketId: 'SUP-2026-000102',
    customerName: 'Sunil Agarwal',
    contactMethod: 'email',
    contactValue: 'sunil@marwaragro.com',
    customerType: 'active_client',
    clientId: 'client-1',
    issueCategory: 'seo_ranking_drop',
    categoryLabel: 'SEO: Keyword Ranking or Traffic Drop Alert',
    description: 'Weekly rank tracker dropped 2 positions for "Mustard Oil Manufacturer". Please audit Google core update.',
    priority: 'medium',
    status: 'assigned',
    assignedAgent: 'Neha Sharma',
    createdAt: new Date(Date.now() - 20 * 3600000).toISOString(),
  },
  {
    id: 'tick-3',
    ticketId: 'SUP-2026-000103',
    customerName: 'Manish Verma (Prospect)',
    contactMethod: 'whatsapp',
    contactValue: '9414088990',
    customerType: 'prospect',
    issueCategory: 'additional_service_request',
    categoryLabel: 'Want to Upgrade Plan or Add More Services',
    description: 'Need quotation for adding Google Local 3-Pack SEO to our existing dental website.',
    priority: 'low',
    status: 'resolved',
    assignedAgent: 'Amit Kumar',
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    resolutionNotes: 'Connected on WhatsApp call. Shared Local SEO package brochure (₹9,999/mo). Scheduled onboarding for next Monday.',
  },
];

const SEED_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    clientId: 'client-1',
    clientName: 'Marwar Agro Food Industries',
    invoiceNumber: 'INV-2026-089',
    dealName: 'Q4 Full-Stack Marketing Retainer',
    agreedAmount: 32000,
    amountPaid: 20000,
    paymentMethod: 'bank_neft',
    transactionRef: 'NEFT-SBIN261109884',
    date: '2026-11-10',
    status: 'verified',
  },
  {
    id: 'pay-2',
    clientId: 'client-2',
    clientName: 'Sethi Multispeciality Dental',
    invoiceNumber: 'INV-2026-092',
    dealName: 'Local SEO 30-Day Retainer',
    agreedAmount: 9999,
    amountPaid: 9999,
    paymentMethod: 'upi_qr',
    transactionRef: 'UPI-RAZORPAY-409822',
    date: '2026-11-01',
    status: 'verified',
  },
  {
    id: 'pay-3',
    clientId: 'client-3',
    clientName: 'Ananya Boutique & Fashion',
    invoiceNumber: 'INV-2026-095',
    dealName: 'Shopify Store + Meta Ads Setup',
    agreedAmount: 25000,
    amountPaid: 15000,
    paymentMethod: 'upi_qr',
    transactionRef: 'UPI-PHONEPE-990182',
    date: '2026-11-05',
    status: 'verified',
  },
];

const SEED_REVIEWS: FeedbackReview[] = [
  {
    id: 'rev-1',
    name: 'Sunil Agarwal (Marwar Agro)',
    service: 'Full-Stack Authority & Meta Ads',
    rating: 5,
    comment: 'The team in Sri Ganganagar transformed our traditional grain & oil trade into a digital powerhouse. We get genuine dealer inquiries from Punjab and Haryana every single week.',
    isPublicConsent: true,
    status: 'approved',
    createdAt: '2026-10-20',
  },
  {
    id: 'rev-2',
    name: 'Dr. Rajiv Sethi',
    service: 'Local SEO & Google Business Profile',
    rating: 5,
    comment: 'Within 45 days, our clinic started appearing in top 3 on Google Maps. The WhatsApp booking button on the website makes it effortless for patients to take appointments.',
    isPublicConsent: true,
    status: 'approved',
    createdAt: '2026-11-02',
  },
  {
    id: 'rev-3',
    name: 'Harish Bishnoi',
    service: 'Ad Landing Page & Meta Ads',
    rating: 5,
    comment: 'Best ROI we have experienced with any marketing agency in Rajasthan. Transparent pricing, no false promises, and rapid execution.',
    isPublicConsent: true,
    status: 'approved',
    createdAt: '2026-11-14',
  },
  {
    id: 'rev-4',
    name: 'Anonymous Client',
    service: 'Website Development',
    rating: 4,
    comment: 'Website speed and mobile look is top notch. Minor delay of 1 day in final handover, but support team resolved everything quickly.',
    isPublicConsent: true,
    status: 'pending_review',
    createdAt: '2026-11-25',
  },
];

const SEED_FEEDBACK_TASKS: FeedbackReminderTask[] = [
  {
    id: 'fb-task-1',
    clientId: 'client-1',
    clientName: 'Sunil Agarwal (Marwar Agro)',
    service: 'Full-Stack Authority',
    phoneOrWhatsApp: '9414077889',
    accountManager: 'Neha Sharma',
    activatedOn: '2026-09-15',
    dueDate: '2026-11-15',
    status: 'due',
    notes: '60 days completed since service onboarding. Customer Care must call to check satisfaction & collect fresh review.',
  },
];

const INITIAL_ZOHO: ZohoIntegrationConfig = {
  clientId: '',
  clientSecret: '',
  refreshToken: '',
  region: 'in',
  status: 'demo_mode',
  lastSyncedAt: new Date().toISOString(),
  totalSyncedLeads: 24,
};

export const AgencyDataProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LEADS);
    return saved ? JSON.parse(saved) : SEED_LEADS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return saved ? JSON.parse(saved) : SEED_CLIENTS;
  });

  const [team, setTeam] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TEAM);
    return saved ? JSON.parse(saved) : SEED_TEAM;
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TICKETS);
    return saved ? JSON.parse(saved) : SEED_TICKETS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    return saved ? JSON.parse(saved) : SEED_APPOINTMENTS;
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    return saved ? JSON.parse(saved) : SEED_PAYMENTS;
  });

  const [reviews, setReviews] = useState<FeedbackReview[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return saved ? JSON.parse(saved) : SEED_REVIEWS;
  });

  const [feedbackTasks, setFeedbackTasks] = useState<FeedbackReminderTask[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : SEED_FEEDBACK_TASKS;
  });

  const [zohoConfig, setZohoConfig] = useState<ZohoIntegrationConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ZOHO);
    return saved ? JSON.parse(saved) : INITIAL_ZOHO;
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(feedbackTasks));
  }, [feedbackTasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ZOHO, JSON.stringify(zohoConfig));
  }, [zohoConfig]);

  // Helper to sync to Google Sheets webhook if configured
  const syncToGoogleSheets = (type: 'lead' | 'ticket', data: Record<string, unknown>) => {
    try {
      const webhookUrl = localStorage.getItem('agency_google_sheets_webhook');
      if (webhookUrl && webhookUrl.startsWith('http')) {
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, timestamp: new Date().toISOString(), ...data }),
          mode: 'no-cors',
        }).catch((err) => console.log('Sheet sync silent background error:', err));
      }
    } catch {
      // Ignore background fetch errors
    }
  };

  // Smart Name-Based Username/Enquiry ID Generator
  const generateSmartNameId = (name: string): { smartId: string; cleanName: string } => {
    const clean = name.trim();
    const isUnknown = !clean || clean.toLowerCase() === 'unknown' || clean.toLowerCase() === 'anonymous' || clean.toLowerCase() === 'guest';
    
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = monthNames[now.getMonth()];
    const randomSuffix = Math.floor(10 + Math.random() * 90);

    let prefix = 'GUEST';
    if (!isUnknown) {
      const firstWord = clean.split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      if (firstWord.length >= 2) {
        prefix = firstWord;
      }
    }

    const smartId = `${prefix}-${day}${month}-${randomSuffix}`;
    return { smartId, cleanName: isUnknown ? 'Unknown' : clean };
  };

  // 1. Create WhatsApp Lead with Smart Name-based Reference & Auto-Date
  const createWhatsAppLead = (name: string, service?: string, pkg?: string) => {
    const { smartId, cleanName } = generateSmartNameId(name);
    const nowIso = new Date().toISOString();
    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      enquiryId: smartId,
      name: cleanName,
      service: service || 'General Marketing Strategy & Growth',
      package: pkg || 'Custom Scope',
      source: 'whatsapp',
      status: 'contact_intent',
      createdAt: nowIso,
      notes: `Lead initiated on WhatsApp by ${cleanName} on ${nowFormatted}. Code: ${smartId}`,
    };

    setLeads((prev) => [newLead, ...prev]);
    syncToGoogleSheets('lead', { ...newLead });

    // Build Auto-Generated WhatsApp Consultation Message (100% Clean English)
    let msg = `Hello Apex Growth Digital Team,\n\n`;
    msg += `I would like to consult regarding digital marketing services for my business:\n\n`;
    msg += `👤 Client Name: ${cleanName}\n`;
    msg += `🆔 Reference Code: ${smartId}\n`;
    msg += `📅 Timestamp: ${nowFormatted}\n`;
    if (service) msg += `🎯 Service: ${service}\n`;
    if (pkg) msg += `📦 Selected Plan: ${pkg}\n`;
    msg += `\nPlease connect me with a senior strategist to discuss deliverables and next steps.`;

    const encoded = encodeURIComponent(msg);
    const whatsappUrl = `https://wa.me/918005844014?text=${encoded}`;

    return { enquiryId: smartId, whatsappUrl };
  };

  // 2. Create Email Lead with Smart Name-based Reference & Auto-Date
  const createEmailLead = (data: {
    name?: string;
    email: string;
    phone: string;
    service: string;
    pkg?: string;
    message?: string;
  }) => {
    const { smartId, cleanName } = generateSmartNameId(data.name || 'Unknown');
    const nowIso = new Date().toISOString();
    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      enquiryId: smartId,
      name: cleanName,
      email: data.email.trim(),
      phone: data.phone.trim(),
      whatsapp: data.phone.trim(),
      service: data.service,
      package: data.pkg,
      source: 'email_form',
      status: 'new',
      notes: data.message?.trim() || `Submitted proposal form on ${nowFormatted}.`,
      createdAt: nowIso,
    };

    setLeads((prev) => [newLead, ...prev]);
    syncToGoogleSheets('lead', { ...newLead });
    return { enquiryId: smartId };
  };

  // 2B. Book 1-on-1 Consultation Appointment
  const createAppointment = (data: {
    clientName: string;
    phone: string;
    email?: string;
    service: string;
    date: string;
    timeSlot: string;
    consultMode: 'whatsapp_call' | 'google_meet' | 'office_visit';
    discussionNotes?: string;
  }) => {
    const { smartId, cleanName } = generateSmartNameId(data.clientName);
    const appointmentId = `APPT-${smartId}`;
    const nowIso = new Date().toISOString();

    const newAppointment: Appointment = {
      id: appointmentId,
      clientName: cleanName,
      phone: data.phone.trim(),
      email: data.email?.trim(),
      service: data.service,
      date: data.date,
      timeSlot: data.timeSlot,
      consultMode: data.consultMode,
      status: 'Scheduled',
      discussionNotes: data.discussionNotes || 'Strategy consultation appointment booked.',
      dealOutcome: 'Pending Discussion',
      createdAt: nowIso,
    };

    setAppointments((prev) => [newAppointment, ...prev]);

    // Also auto-add to Leads CRM so sales pipeline is in sync!
    const leadRecord: Lead = {
      id: `lead-appt-${Date.now()}`,
      enquiryId: smartId,
      name: cleanName,
      phone: data.phone.trim(),
      email: data.email?.trim(),
      service: data.service,
      package: `Strategy Call: ${data.date} (${data.timeSlot})`,
      source: 'website_direct',
      status: 'contact_intent',
      notes: `Booked 1-on-1 strategy call for ${data.date} at ${data.timeSlot} via ${data.consultMode}. Notes: ${data.discussionNotes || 'None'}`,
      createdAt: nowIso,
    };
    setLeads((prev) => [leadRecord, ...prev]);

    const modeLabel =
      data.consultMode === 'whatsapp_call'
        ? 'WhatsApp Call'
        : data.consultMode === 'google_meet'
        ? 'Google Meet Video'
        : 'In-Person Office Visit';
    const text = `Hello Apex Growth Digital Team,\n\nI would like to confirm my 1-on-1 Consultation Booking:\n\n🆔 Booking ID: ${appointmentId}\n👤 Name: ${cleanName}\n📱 Phone: ${data.phone}\n🎯 Service: ${data.service}\n📅 Date: ${data.date}\n⏰ Time Slot: ${data.timeSlot}\n💼 Mode: ${modeLabel}\n\nPlease confirm our meeting schedule.`;
    const whatsappUrl = `https://wa.me/918005844014?text=${encodeURIComponent(text)}`;

    syncToGoogleSheets('lead', { ...newAppointment, type: 'appointment' });

    return { appointmentId, whatsappUrl };
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  // 3. Submit Customer Support Ticket
  const submitSupportTicket = (data: {
    customerName?: string;
    contactMethod: 'whatsapp' | 'email';
    contactValue: string;
    customerType: 'active_client' | 'prospect' | 'past_client';
    issueCategory: TicketCategory;
    description: string;
  }) => {
    const count = tickets.length + 101;
    const ticketId = `SUP-2026-${String(count).padStart(6, '0')}`;
    const catObj = SUPPORT_CATEGORIES.find((c) => c.id === data.issueCategory);

    const newTicket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      ticketId,
      customerName: data.customerName?.trim() || 'Valued Client',
      contactMethod: data.contactMethod,
      contactValue: data.contactValue.trim(),
      customerType: data.customerType,
      issueCategory: data.issueCategory,
      categoryLabel: catObj ? catObj.label : 'General Issue',
      description: data.description.trim(),
      priority: data.issueCategory === 'website_down' || data.issueCategory === 'meta_ads_issue' ? 'urgent' : 'medium',
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    setTickets((prev) => [newTicket, ...prev]);
    syncToGoogleSheets('ticket', { ...newTicket });
    return { ticketId };
  };

  // 4. Submit Public Review
  const submitPublicReview = (data: {
    name?: string;
    service?: string;
    rating: number;
    comment: string;
    isPublicConsent: boolean;
  }) => {
    const newReview: FeedbackReview = {
      id: `rev-${Date.now()}`,
      name: data.name?.trim() ? data.name.trim() : 'Verified Client',
      service: data.service || 'Digital Marketing',
      rating: data.rating,
      comment: data.comment.trim(),
      isPublicConsent: data.isPublicConsent,
      status: 'pending_review', // Admin must approve before showing
      createdAt: new Date().toISOString().split('T')[0],
    };

    setReviews((prev) => [newReview, ...prev]);
  };

  // 5. Admin Approves Commercial Deal (Converts Lead -> Active Client)
  const approveCommercialDeal = (
    quotation: CommercialQuotation,
    accountManagerName: string = 'Neha Sharma'
  ) => {
    const lead = leads.find((l) => l.id === quotation.leadId);
    if (!lead) return;

    // Update Lead status
    setLeads((prev) =>
      prev.map((l) =>
        l.id === quotation.leadId
          ? {
              ...l,
              status: 'converted',
              notes: `${l.notes || ''} | Commercials Approved by Admin: ₹${quotation.negotiatedAmount}. Converted to Active Client.`,
            }
          : l
      )
    );

    // Create Active Client
    const clientCount = clients.length + 1;
    const clientCode = `CLI-2026-${String(clientCount).padStart(3, '0')}`;
    const sixtyDaysLater = new Date(Date.now() + 60 * 86400000).toISOString();

    const newClient: Client = {
      id: `client-${Date.now()}`,
      clientCode,
      leadId: lead.id,
      name: lead.name,
      businessName: lead.name !== 'Unknown' ? `${lead.name} Business` : 'New Client Firm',
      email: lead.email || 'pending_email@client.com',
      phone: lead.phone || lead.whatsapp || '8005844014',
      whatsapp: lead.whatsapp || lead.phone || '8005844014',
      service: quotation.service,
      package: quotation.package,
      agreedAmount: quotation.negotiatedAmount,
      paidAmount: 0,
      balanceAmount: quotation.negotiatedAmount,
      status: 'onboarding',
      startDate: new Date().toISOString().split('T')[0],
      accountManager: accountManagerName,
      filesCount: 1,
      feedbackDueAt: sixtyDaysLater,
      notes: quotation.additionalScope || 'Service agreement initiated.',
    };

    setClients((prev) => [newClient, ...prev]);

    // Create 60-day feedback reminder task
    const newTask: FeedbackReminderTask = {
      id: `fb-task-${Date.now()}`,
      clientId: newClient.id,
      clientName: newClient.name,
      service: newClient.service,
      phoneOrWhatsApp: newClient.whatsapp,
      accountManager: accountManagerName,
      activatedOn: newClient.startDate,
      dueDate: sixtyDaysLater.split('T')[0],
      status: 'due',
      notes: 'Initial 60-day client satisfaction feedback cycle.',
    };

    setFeedbackTasks((prev) => [newTask, ...prev]);
  };

  // 6. Admin Rejects Lead
  const rejectLead = (leadId: string, reason: string) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status: 'rejected',
              notes: `${l.notes || ''} | Rejection Reason: ${reason}`,
            }
          : l
      )
    );
  };

  // 7. Update Lead Status
  const updateLeadStatus = (leadId: string, status: LeadStatus, notes?: string) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status,
              notes: notes ? `${l.notes || ''} | ${notes}` : l.notes,
              lastFollowUpAt: new Date().toISOString(),
              isStale48h: false,
              isEscalated72h: false,
            }
          : l
      )
    );
  };

  // 7b. Update Lead Details (Name, Phone, Notes)
  const updateLeadDetails = (leadId: string, updates: Partial<Lead>) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, ...updates } : l))
    );
  };

  // 8. Update Ticket Status
  const updateTicketStatus = (
    ticketId: string,
    status: TicketStatus,
    resolutionNotes?: string
  ) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              resolutionNotes: resolutionNotes || t.resolutionNotes,
              resolvedAt: status === 'resolved' ? new Date().toISOString() : t.resolvedAt,
            }
          : t
      )
    );
  };

  // 9. Record Client Payment
  const recordPayment = (
    clientId: string,
    amount: number,
    method: 'upi_qr' | 'bank_neft' | 'razorpay' | 'cash',
    transactionRef: string
  ) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      clientId: client.id,
      clientName: client.businessName || client.name,
      invoiceNumber: `INV-2026-${String(payments.length + 101).padStart(3, '0')}`,
      dealName: `${client.service} Retainer Payment`,
      agreedAmount: client.agreedAmount,
      amountPaid: amount,
      paymentMethod: method,
      transactionRef: transactionRef || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'verified',
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Update Client balance
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === clientId) {
          const newPaid = c.paidAmount + amount;
          const newBalance = Math.max(0, c.agreedAmount - newPaid);
          return {
            ...c,
            paidAmount: newPaid,
            balanceAmount: newBalance,
            status: newBalance === 0 ? 'active' : c.status,
          };
        }
        return c;
      })
    );
  };

  // 10. Moderate Public Reviews
  const moderateReview = (reviewId: string, action: 'approve' | 'reject') => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r
      )
    );
  };

  // 11. Resolve Feedback Task
  const resolveFeedbackTask = (taskId: string, notes: string) => {
    setFeedbackTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'resolved',
              notes: `${t.notes || ''} | Resolution: ${notes}`,
            }
          : t
      )
    );
  };

  // 12. Zoho Settings & Trigger Sync
  const updateZohoSettings = (newConfig: Partial<ZohoIntegrationConfig>) => {
    setZohoConfig((prev) => ({ ...prev, ...newConfig }));
  };

  const triggerZohoSync = () => {
    setZohoConfig((prev) => ({
      ...prev,
      lastSyncedAt: new Date().toISOString(),
      totalSyncedLeads: prev.totalSyncedLeads + leads.filter((l) => l.source === 'email_form').length,
    }));
  };

  const resetToDemoData = () => {
    setLeads(SEED_LEADS);
    setClients(SEED_CLIENTS);
    setTeam(SEED_TEAM);
    setTickets(SEED_TICKETS);
    setAppointments(SEED_APPOINTMENTS);
    setPayments(SEED_PAYMENTS);
    setReviews(SEED_REVIEWS);
    setFeedbackTasks(SEED_FEEDBACK_TASKS);
    setZohoConfig(INITIAL_ZOHO);
  };

  return (
    <AgencyDataContext.Provider
      value={{
        leads,
        clients,
        team,
        tickets,
        appointments,
        payments,
        reviews,
        feedbackTasks,
        zohoConfig,
        createWhatsAppLead,
        createEmailLead,
        createAppointment,
        updateAppointment,
        submitSupportTicket,
        submitPublicReview,
        approveCommercialDeal,
        rejectLead,
        updateLeadStatus,
        updateLeadDetails,
        updateTicketStatus,
        recordPayment,
        moderateReview,
        resolveFeedbackTask,
        updateZohoSettings,
        triggerZohoSync,
        resetToDemoData,
      }}
    >
      {children}
    </AgencyDataContext.Provider>
  );
};

export const useAgencyData = () => {
  const context = useContext(AgencyDataContext);
  if (!context) {
    throw new Error('useAgencyData must be used within an AgencyDataProvider');
  }
  return context;
};
