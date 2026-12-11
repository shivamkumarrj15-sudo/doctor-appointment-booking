import type { RealtimeChannel } from '@supabase/supabase-js';
import {
  invokeAuthedEdgeFunction,
  invokePublicEdgeFunction,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';
import type {
  AppRole,
  AttachmentRecord,
  ClientReview,
  CompletenessStatus,
  CrmNotificationRecord,
  CustomerChannelRecord,
  CustomerMasterProfileData,
  CustomerRecord,
  FollowUpRecord,
  IntegrationStatusRecord,
  InternalNoteRecord,
  LegacyImportRow,
  OutboundJobRecord,
  SlaSettingsRecord,
  StaffProfile,
  TicketAssignmentRecord,
  TicketChannel,
  TicketEventRecord,
  TicketMessageRecord,
  TicketPriority,
  TicketRecord,
  TicketStatus,
  TicketWorkspaceData,
  WebsiteAd,
  WebhookEventRecord,
} from '../types/platform';

export interface StaffSessionState {
  configured: boolean;
  authenticated: boolean;
  userId?: string;
  profile: StaffProfile | null;
  error?: string;
}

export async function getStaffSessionState(): Promise<StaffSessionState> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      configured: false,
      authenticated: false,
      profile: null,
      error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
    };
  }

  const { data: sessData, error: sessErr } = await supabase.auth.getSession();
  if (sessErr) {
    return { configured: true, authenticated: false, profile: null, error: sessErr.message };
  }

  const session = sessData.session;
  if (!session?.user) {
    return { configured: true, authenticated: false, profile: null };
  }

  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();

  if (profErr) {
    return {
      configured: true,
      authenticated: true,
      userId: session.user.id,
      profile: null,
      error: profErr.message,
    };
  }

  if (!profile || !profile.active) {
    return {
      configured: true,
      authenticated: true,
      userId: session.user.id,
      profile: (profile as StaffProfile) || null,
      error: 'Your account is authenticated but has no active GrowthPulse staff profile.',
    };
  }

  return {
    configured: true,
    authenticated: true,
    userId: session.user.id,
    profile: profile as StaffProfile,
  };
}

export async function signInStaff(
  email: string,
  password: string
): Promise<{ ok: boolean; profile?: StaffProfile; error?: string }> {
  if (!supabase || !isSupabaseConfigured) {
    return { ok: false, error: 'Supabase is not configured (NOT CONNECTED).' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error || !data.user) {
    return { ok: false, error: error?.message || 'Sign-in failed.' };
  }

  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profErr || !profile || !profile.active) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: profErr?.message || 'No active staff profile found for this user.',
    };
  }

  return { ok: true, profile: profile as StaffProfile };
}

export async function signOutStaff(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function bootstrapFirstAdminAccount(input: {
  email: string;
  password: string;
  fullName: string;
  bootstrapSecret: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await invokePublicEdgeFunction<{ ok?: boolean; error?: string }>(
    'admin-operations',
    {
      action: 'bootstrap_first_admin',
      email: input.email.trim().toLowerCase(),
      password: input.password,
      fullName: input.fullName.trim(),
      bootstrapSecret: input.bootstrapSecret.trim(),
    }
  );
  return { ok: res.ok && Boolean(res.data?.ok), error: res.error || res.data?.error };
}

export async function listStaffProfiles(): Promise<StaffProfile[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('role', { ascending: true })
    .order('full_name', { ascending: true });
  if (error) throw error;
  return (data as StaffProfile[]) || [];
}

export interface TicketListFilter {
  view?: 'inbox' | 'all' | 'mine' | 'unassigned' | 'complaints' | 'incomplete' | 'overdue';
  currentUserId?: string;
  search?: string;
  status?: TicketStatus | 'ALL';
  priority?: TicketPriority | 'ALL';
  assigneeId?: string | 'ALL' | 'UNASSIGNED';
  sort?: 'newest' | 'oldest';
  limit?: number;
  offset?: number;
}

export async function listTickets(
  filters: TicketListFilter = {}
): Promise<{ tickets: TicketRecord[]; total: number }> {
  if (!supabase) return { tickets: [], total: 0 };

  let query = supabase
    .from('tickets')
    .select(
      '*, customer:customers(*), assignee:profiles!tickets_assigned_to_fkey(*)',
      { count: 'exact' }
    );

  if (filters.view === 'inbox') {
    query = query.not('status', 'in', '("RESOLVED","CLOSED")');
  } else if (filters.view === 'mine' && filters.currentUserId) {
    query = query.eq('assigned_to', filters.currentUserId);
  } else if (filters.view === 'unassigned') {
    query = query.is('assigned_to', null).not('status', 'in', '("RESOLVED","CLOSED")');
  } else if (filters.view === 'complaints') {
    query = query.eq('is_complaint', true);
  } else if (filters.view === 'incomplete') {
    query = query.eq('completeness_status', 'INCOMPLETE');
  } else if (filters.view === 'overdue') {
    query = query.eq('is_overdue', true).not('status', 'in', '("RESOLVED","CLOSED")');
  }

  if (filters.status && filters.status !== 'ALL') {
    query = query.eq('status', filters.status);
  }
  if (filters.priority && filters.priority !== 'ALL') {
    query = query.eq('priority', filters.priority);
  }
  if (filters.assigneeId === 'UNASSIGNED') {
    query = query.is('assigned_to', null);
  } else if (filters.assigneeId && filters.assigneeId !== 'ALL') {
    query = query.eq('assigned_to', filters.assigneeId);
  }

  const asc = filters.sort === 'oldest';
  query = query.order('last_activity_at', { ascending: asc });

  const limit = filters.limit ?? 50;
  const offset = filters.offset ?? 0;
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  if (error) throw error;

  let rows = (data as TicketRecord[]) || [];
  const q = (filters.search || '').trim().toLowerCase();
  if (q) {
    rows = rows.filter((t) => {
      const hay = [
        t.ticket_number,
        t.subject,
        t.description,
        t.customer?.full_name || '',
        t.customer?.email || '',
        t.customer?.phone || '',
        t.customer_requirement,
        t.action_taken,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return { tickets: rows, total: q ? rows.length : count ?? rows.length };
}

export async function getTicketWorkspace(ticketId: string): Promise<TicketWorkspaceData> {
  if (!supabase) throw new Error('Supabase not configured');

  const [ticketRes, msgRes, noteRes, assignRes, eventRes, fuRes, attRes] = await Promise.all([
    supabase
      .from('tickets')
      .select('*, customer:customers(*), assignee:profiles!tickets_assigned_to_fkey(*)')
      .eq('id', ticketId)
      .single(),
    supabase
      .from('ticket_messages')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true }),
    supabase
      .from('internal_notes')
      .select('*, author:profiles(*)')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false }),
    supabase
      .from('ticket_assignments')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('assigned_at', { ascending: false }),
    supabase
      .from('ticket_events')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false }),
    supabase
      .from('follow_ups')
      .select('*, assignee:profiles!follow_ups_assigned_to_fkey(*)')
      .eq('ticket_id', ticketId)
      .order('scheduled_at', { ascending: true }),
    supabase
      .from('attachments')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false }),
  ]);

  if (ticketRes.error || !ticketRes.data) {
    throw new Error(ticketRes.error?.message || 'Failed loading ticket.');
  }

  return {
    ticket: ticketRes.data as TicketRecord,
    messages: (msgRes.data as TicketMessageRecord[]) || [],
    notes: (noteRes.data as InternalNoteRecord[]) || [],
    assignments: (assignRes.data as TicketAssignmentRecord[]) || [],
    events: (eventRes.data as TicketEventRecord[]) || [],
    followUps: (fuRes.data as FollowUpRecord[]) || [],
    attachments: (attRes.data as AttachmentRecord[]) || [],
  };
}

export interface AccountabilityUpdateInput {
  customer_requirement: string;
  what_customer_asked: string;
  action_taken: string;
  actual_response_provided: string;
  response_channel: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: string;
  customer_outcome: string;
  next_action: string;
  customer_feedback?: string;
  quotation_shared?: string;
  pending_reason?: string;
  pending_with_whom?: string;
  next_follow_up_at?: string | null;
  pending_responsible_user_id?: string | null;
  not_interested_reason?: string;
  resolution_summary?: string;
  completeness_status?: CompletenessStatus;
  last_updated_by: string;
}

export async function updateTicketAccountability(
  ticketId: string,
  input: AccountabilityUpdateInput
): Promise<TicketRecord> {
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('tickets')
    .update({
      customer_requirement: input.customer_requirement,
      what_customer_asked: input.what_customer_asked,
      action_taken: input.action_taken,
      actual_response_provided: input.actual_response_provided,
      response_channel: input.response_channel,
      status: input.status,
      priority: input.priority,
      ...(input.category ? { category: input.category } : {}),
      customer_outcome: input.customer_outcome,
      next_action: input.next_action,
      customer_feedback: input.customer_feedback || '',
      quotation_shared: input.quotation_shared || '',
      pending_reason: input.pending_reason || '',
      pending_with_whom: input.pending_with_whom || '',
      next_follow_up_at: input.next_follow_up_at || null,
      pending_responsible_user_id: input.pending_responsible_user_id || null,
      not_interested_reason: input.not_interested_reason || '',
      resolution_summary: input.resolution_summary || '',
      completeness_status: input.completeness_status || 'INCOMPLETE',
      admin_review_requested: false,
      last_activity_at: new Date().toISOString(),
      last_updated_by: input.last_updated_by,
    })
    .eq('id', ticketId)
    .select('*, customer:customers(*), assignee:profiles!tickets_assigned_to_fkey(*)')
    .single();

  if (error) throw new Error(error.message);
  return data as TicketRecord;
}

export async function assignTicket(
  ticketId: string,
  assigneeId: string | null,
  assignedById: string
): Promise<TicketRecord> {
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('tickets')
    .update({
      assigned_to: assigneeId,
      assigned_by: assignedById,
      status: assigneeId ? 'ASSIGNED' : 'NEW',
      last_activity_at: new Date().toISOString(),
    })
    .eq('id', ticketId)
    .select('*, customer:customers(*), assignee:profiles!tickets_assigned_to_fkey(*)')
    .single();

  if (error) throw new Error(error.message);

  if (assigneeId && data) {
    await supabase.from('notifications').insert({
      recipient_user_id: assigneeId,
      ticket_id: ticketId,
      notification_type: 'TICKET_ASSIGNED',
      title: `Assigned: ${(data as TicketRecord).ticket_number}`,
      message: `${(data as TicketRecord).subject}`,
    });
  }

  return data as TicketRecord;
}

export async function createManualTicket(input: {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
  channel: TicketChannel;
  subject: string;
  description: string;
  category: string;
  priority: TicketPriority;
  isComplaint: boolean;
  assignedToId: string | null;
  createdByUserId: string;
}): Promise<TicketRecord> {
  if (!supabase) throw new Error('Supabase not configured');

  const normEmail = input.customerEmail?.trim().toLowerCase() || '';
  const normPhone = (input.customerPhone || '').replace(/\D/g, '');
  let customerId: string | null = null;

  if (normEmail) {
    const { data: existingEmail } = await supabase
      .from('customers')
      .select('id')
      .eq('normalized_email', normEmail)
      .maybeSingle();
    if (existingEmail) customerId = String(existingEmail.id);
  }
  if (!customerId && normPhone.length >= 7) {
    const { data: existingPhone } = await supabase
      .from('customers')
      .select('id')
      .eq('normalized_phone', normPhone)
      .maybeSingle();
    if (existingPhone) customerId = String(existingPhone.id);
  }

  if (!customerId) {
    const { data: createdCust, error: custErr } = await supabase
      .from('customers')
      .insert({
        full_name: input.customerName.trim() || 'Unknown Visitor',
        email: input.customerEmail?.trim() || null,
        phone: input.customerPhone?.trim() || null,
        company_name: input.companyName?.trim() || '',
        lead_source: 'manual_support_entry',
      })
      .select('id')
      .single();
    if (custErr) throw new Error(custErr.message);
    customerId = String(createdCust.id);
  }

  const { data: createdTicket, error: ticketErr } = await supabase
    .from('tickets')
    .insert({
      customer_id: customerId,
      subject: input.subject.trim(),
      description: input.description.trim(),
      channel: input.channel,
      category: input.category,
      inquiry_type: input.isComplaint ? 'Complaint' : 'Manual Inquiry',
      is_complaint: input.isComplaint,
      priority: input.priority,
      status: input.assignedToId ? 'ASSIGNED' : 'NEW',
      assigned_to: input.assignedToId,
      assigned_by: input.createdByUserId,
      customer_requirement: input.description.trim(),
      what_customer_asked: input.description.trim(),
    })
    .select('*, customer:customers(*), assignee:profiles!tickets_assigned_to_fkey(*)')
    .single();

  if (ticketErr) throw new Error(ticketErr.message);

  await supabase.from('ticket_messages').insert({
    ticket_id: createdTicket.id,
    sender_type: 'CUSTOMER',
    sender_identity: input.customerEmail?.trim() || input.customerPhone?.trim() || input.customerName.trim() || 'Manual Caller',
    direction: 'INBOUND',
    channel: input.channel,
    subject: input.subject.trim(),
    message_body: input.description.trim(),
    delivery_status: 'RECEIVED',
  });

  return createdTicket as TicketRecord;
}

export async function sendReplyViaEdge(input: {
  ticketId: string;
  channel: 'EMAIL' | 'WHATSAPP' | 'PHONE' | 'MANUAL';
  recipient: string;
  subject?: string;
  bodyText: string;
  threadId?: string | null;
  templateName?: string;
}) {
  return invokeAuthedEdgeFunction<{
    ok: boolean;
    configured: boolean;
    deliveryStatus: string;
    messageId?: string;
    jobId?: string;
    error?: string;
  }>('send-ticket-reply', input);
}

export async function addInternalNote(
  ticketId: string,
  authorId: string,
  body: string
): Promise<InternalNoteRecord> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('internal_notes')
    .insert({ ticket_id: ticketId, author_id: authorId, body: body.trim() })
    .select('*, author:profiles(*)')
    .single();
  if (error) throw new Error(error.message);
  return data as InternalNoteRecord;
}

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

export async function uploadTicketAttachment(
  ticketId: string,
  userId: string,
  file: File,
  isInternal: boolean
): Promise<AttachmentRecord> {
  if (!supabase) throw new Error('Supabase not configured');
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Attachment exceeds 10 MB maximum size limit.');
  }
  if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
    throw new Error(`Unsupported file type: ${file.type || 'unknown'}. Allowed: PNG, JPG, WebP, PDF, TXT, CSV, DOCX, XLSX.`);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${ticketId}/${Date.now()}_${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from('ticket-attachments')
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadErr) throw new Error(uploadErr.message);

  const { data, error: metaErr } = await supabase
    .from('attachments')
    .insert({
      ticket_id: ticketId,
      uploaded_by: userId,
      file_name: file.name,
      mime_type: file.type,
      file_size_bytes: file.size,
      storage_bucket: 'ticket-attachments',
      storage_path: storagePath,
      is_internal: isInternal,
    })
    .select('*')
    .single();

  if (metaErr) throw new Error(metaErr.message);
  return data as AttachmentRecord;
}

export async function getAttachmentSignedUrl(storagePath: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.storage
    .from('ticket-attachments')
    .createSignedUrl(storagePath, 300);
  return data?.signedUrl || null;
}

export async function listCustomers(search = ''): Promise<CustomerRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('last_contact_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  const rows = (data as CustomerRecord[]) || [];
  const q = search.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((c) =>
    `${c.customer_reference} ${c.full_name} ${c.email || ''} ${c.phone || ''} ${c.company_name}`
      .toLowerCase()
      .includes(q)
  );
}

export async function updateCustomerRecord(
  customerId: string,
  patch: Partial<Pick<CustomerRecord, 'full_name' | 'email' | 'phone' | 'company_name' | 'customer_status' | 'notes'>>
): Promise<CustomerRecord> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('customers')
    .update(patch)
    .eq('id', customerId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as CustomerRecord;
}

export async function getCustomerMasterProfile(
  customerId: string
): Promise<CustomerMasterProfileData> {
  if (!supabase) throw new Error('Supabase not configured');

  const [custRes, chanRes, tickRes, fuRes] = await Promise.all([
    supabase.from('customers').select('*').eq('id', customerId).single(),
    supabase
      .from('customer_channels')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: true }),
    supabase
      .from('tickets')
      .select('*, assignee:profiles!tickets_assigned_to_fkey(*)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('follow_ups')
      .select('*, assignee:profiles!follow_ups_assigned_to_fkey(*), ticket:tickets(id,ticket_number,subject,status)')
      .eq('customer_id', customerId)
      .order('scheduled_at', { ascending: false }),
  ]);

  if (custRes.error || !custRes.data) {
    throw new Error(custRes.error?.message || 'Customer not found.');
  }

  const tickets = (tickRes.data as TicketRecord[]) || [];
  const ticketIds = tickets.map((t) => t.id);

  let messages: TicketMessageRecord[] = [];
  let notes: InternalNoteRecord[] = [];
  let events: TicketEventRecord[] = [];

  if (ticketIds.length > 0) {
    const [mRes, nRes, eRes] = await Promise.all([
      supabase
        .from('ticket_messages')
        .select('*')
        .in('ticket_id', ticketIds)
        .order('created_at', { ascending: true }),
      supabase
        .from('internal_notes')
        .select('*, author:profiles(*)')
        .in('ticket_id', ticketIds)
        .order('created_at', { ascending: false }),
      supabase
        .from('ticket_events')
        .select('*')
        .in('ticket_id', ticketIds)
        .order('created_at', { ascending: false }),
    ]);
    messages = (mRes.data as TicketMessageRecord[]) || [];
    notes = (nRes.data as InternalNoteRecord[]) || [];
    events = (eRes.data as TicketEventRecord[]) || [];
  }

  return {
    customer: custRes.data as CustomerRecord,
    channels: (chanRes.data as CustomerChannelRecord[]) || [],
    tickets,
    messages,
    notes,
    followUps: (fuRes.data as FollowUpRecord[]) || [],
    events,
  };
}

export async function listFollowUps(
  view: 'all' | 'due_today' | 'upcoming' | 'overdue' | 'completed' | 'mine',
  currentUserId?: string
): Promise<FollowUpRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('follow_ups')
    .select(
      '*, customer:customers(*), ticket:tickets(id,ticket_number,subject,status), assignee:profiles!follow_ups_assigned_to_fkey(*)'
    )
    .order('scheduled_at', { ascending: true });
  if (error) throw error;

  const rows = (data as FollowUpRecord[]) || [];
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfDay = startOfDay + 24 * 60 * 60 * 1000;

  return rows.filter((f) => {
    const schedMs = new Date(f.scheduled_at).getTime();
    if (view === 'mine') return f.assigned_to === currentUserId;
    if (view === 'completed') return f.status === 'COMPLETED';
    if (view === 'overdue') return f.status === 'PENDING' && schedMs < now.getTime();
    if (view === 'due_today') {
      return f.status === 'PENDING' && schedMs >= startOfDay && schedMs < endOfDay;
    }
    if (view === 'upcoming') {
      return f.status === 'PENDING' && schedMs >= endOfDay;
    }
    return true;
  });
}

export async function createFollowUp(input: {
  customer_id: string;
  ticket_id: string;
  assigned_to: string | null;
  created_by: string;
  reason: string;
  channel: string;
  previous_interaction?: string;
  next_action: string;
  scheduled_at: string;
  notes?: string;
}): Promise<FollowUpRecord> {
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('follow_ups')
    .insert({
      customer_id: input.customer_id,
      ticket_id: input.ticket_id,
      assigned_to: input.assigned_to,
      created_by: input.created_by,
      reason: input.reason.trim(),
      channel: input.channel,
      previous_interaction: input.previous_interaction || '',
      next_action: input.next_action.trim(),
      scheduled_at: input.scheduled_at,
      notes: input.notes?.trim() || '',
    })
    .select(
      '*, customer:customers(*), ticket:tickets(id,ticket_number,subject,status), assignee:profiles!follow_ups_assigned_to_fkey(*)'
    )
    .single();
  if (error) throw new Error(error.message);

  await supabase
    .from('tickets')
    .update({ next_follow_up_at: input.scheduled_at })
    .eq('id', input.ticket_id);

  return data as FollowUpRecord;
}

export async function completeFollowUp(
  followUpId: string,
  completedByUserId: string,
  ticketId: string,
  completionNotes: string
): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const nowIso = new Date().toISOString();

  const { error } = await supabase
    .from('follow_ups')
    .update({
      status: 'COMPLETED',
      completed_at: nowIso,
      completed_by: completedByUserId,
      notes: completionNotes,
      updated_at: nowIso,
    })
    .eq('id', followUpId);
  if (error) throw new Error(error.message);

  await supabase.from('ticket_messages').insert({
    ticket_id: ticketId,
    sender_type: 'AGENT',
    sender_user_id: completedByUserId,
    sender_identity: 'Follow-Up Completed',
    direction: 'OUTBOUND',
    channel: 'MANUAL',
    message_body: `Follow-up completed: ${completionNotes || 'Marked completed by support team.'}`,
    delivery_status: 'SENT',
    sent_at: nowIso,
  });
}

export async function listNotifications(userId: string): Promise<CrmNotificationRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false })
    .limit(60);
  if (error) throw error;
  return (data as CrmNotificationRecord[]) || [];
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('notifications')
    .update({ read_status: true, read_at: new Date().toISOString() })
    .eq('id', id);
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('notifications')
    .update({ read_status: true, read_at: new Date().toISOString() })
    .eq('recipient_user_id', userId)
    .eq('read_status', false);
}

export async function adminRequestTicketUpdate(ticketId: string, note: string) {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase.rpc('admin_request_ticket_update', {
    p_ticket_id: ticketId,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function getSlaSettings(): Promise<SlaSettingsRecord | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('sla_settings').select('*').eq('id', 1).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SlaSettingsRecord) || null;
}

export async function saveSlaSettings(patch: Partial<SlaSettingsRecord>): Promise<SlaSettingsRecord> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('sla_settings')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as SlaSettingsRecord;
}

export async function listIntegrations(): Promise<IntegrationStatusRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('integration_status')
    .select('*')
    .order('integration_key');
  if (error) throw new Error(error.message);
  return (data as IntegrationStatusRecord[]) || [];
}

export async function syncIntegrationsFromServer() {
  return invokeAuthedEdgeFunction<{ ok: boolean; integrations: IntegrationStatusRecord[] }>(
    'admin-operations',
    { action: 'sync_integration_health' }
  );
}

export async function testEmailIntegration(recipient: string) {
  return invokeAuthedEdgeFunction<{
    ok: boolean;
    configured: boolean;
    provider: string;
    error?: string;
  }>('admin-operations', { action: 'test_email_connection', recipient });
}

export async function listOutboundJobs(): Promise<OutboundJobRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('outbound_jobs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data as OutboundJobRecord[]) || [];
}

export async function retryOutboundJob(jobId: string) {
  return invokeAuthedEdgeFunction<{ ok: boolean; job?: OutboundJobRecord; error?: string }>(
    'admin-operations',
    { action: 'retry_outbound_job', jobId }
  );
}

export async function deleteOutboundJobAdmin(jobId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('outbound_jobs').delete().eq('id', jobId);
  if (error) throw new Error(error.message);
}

export async function listWebhookEvents(): Promise<WebhookEventRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('webhook_events')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(80);
  if (error) throw new Error(error.message);
  return (data as WebhookEventRecord[]) || [];
}

export async function triggerSlaCheckNow(nowIso?: string) {
  return invokeAuthedEdgeFunction<{ ok: boolean; sla?: Record<string, unknown>; jobsProcessed?: number }>(
    'sla-cron-worker',
    nowIso ? { nowIso } : {}
  );
}

export async function inviteStaffMember(input: {
  email: string;
  fullName: string;
  role: AppRole;
  password?: string;
}) {
  return invokeAuthedEdgeFunction<{ ok: boolean; userId?: string; error?: string }>(
    'admin-operations',
    { action: 'invite_staff', ...input }
  );
}

export async function updateStaffMemberRoleOrActive(
  userId: string,
  patch: { role?: AppRole; active?: boolean }
): Promise<StaffProfile> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as StaffProfile;
}

export async function generateAiAdVisual(input: {
  topic: string;
  businessDetails: string;
  adGoal: string;
}) {
  return invokeAuthedEdgeFunction<{ ok: boolean; imageDataUrl?: string; error?: string }>(
    'admin-operations',
    { action: 'generate_ad_visual', ...input }
  );
}

export async function listAllReviewsAdmin(): Promise<ClientReview[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('client_reviews')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as Array<Record<string, unknown>>) || []).map((r) => ({
    id: String(r.id),
    name: String(r.name),
    role: String(r.role),
    rating: Number(r.rating),
    recommend: Boolean(r.recommend),
    serviceTag: String(r.service_tag),
    message: String(r.message),
    timeSpentOnSiteSec: Number(r.time_spent_on_site_sec || 0),
    autoRewardPercent: 2,
    rewardStatus: 'Auto-Credited 2%',
    verified: Boolean(r.verified),
    createdAt: String(r.created_at),
  }));
}

export async function toggleReviewVerifiedAdmin(id: string, verified: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('client_reviews').update({ verified }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function listAdsAdmin(): Promise<WebsiteAd[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('website_ads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as Array<Record<string, unknown>>) || []).map((a) => ({
    id: String(a.id),
    adType: (a.ad_type === 'video' ? 'video' : 'photo') as 'photo' | 'video',
    placement: (a.placement === 'bottom' || a.placement === 'guide' ? a.placement : 'front') as
      | 'front'
      | 'bottom'
      | 'guide',
    showOneMinutePopup: Boolean(a.show_one_minute_popup),
    adTopic: a.ad_topic ? String(a.ad_topic) : undefined,
    businessDetails: a.business_details ? String(a.business_details) : undefined,
    generatedByAi: Boolean(a.generated_by_ai),
    headlineText: String(a.headline_text),
    overlayText: String(a.overlay_text),
    ctaLabel: a.cta_label ? String(a.cta_label) : undefined,
    targetUrl: String(a.target_url || '#services'),
    imageDataUrl: a.image_data_url ? String(a.image_data_url) : undefined,
    videoUrl: a.video_url ? String(a.video_url) : undefined,
    videoDurationSec: Number(a.video_duration_sec ?? 0),
    delaySeconds: Number(a.delay_seconds ?? 0),
    autoplay: a.autoplay === undefined ? true : Boolean(a.autoplay),
    active: Boolean(a.active),
    impressions: Number(a.impressions || 0),
    clicks: Number(a.clicks || 0),
    createdAt: String(a.created_at),
  }));
}

export async function uploadMarketingMediaAdmin(
  file: File,
  folder: 'videos' | 'images' = 'videos'
): Promise<string> {
  if (!supabase) throw new Error('Supabase not configured');
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${Date.now()}-${cleanName}`;

  const { error: uploadErr } = await supabase.storage
    .from('marketing-media')
    .upload(storagePath, file, {
      contentType: file.type || (folder === 'videos' ? 'video/mp4' : 'image/png'),
      upsert: false,
    });
  if (uploadErr) {
    throw new Error(uploadErr.message);
  }

  const { data } = supabase.storage.from('marketing-media').getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    throw new Error('Could not obtain public URL for uploaded media.');
  }
  return data.publicUrl;
}

export async function createAdAdmin(
  ad: Omit<WebsiteAd, 'id' | 'impressions' | 'clicks' | 'createdAt'>,
  createdBy: string
): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('website_ads').insert({
    id: `AD-${crypto.randomUUID().slice(0, 8)}`,
    ad_type: ad.adType,
    placement: ad.placement,
    show_one_minute_popup: ad.showOneMinutePopup,
    ad_topic: ad.adTopic || null,
    business_details: ad.businessDetails || null,
    generated_by_ai: Boolean(ad.generatedByAi),
    headline_text: ad.headlineText,
    overlay_text: ad.overlayText,
    cta_label: ad.ctaLabel || 'Claim Limited Access →',
    target_url: ad.targetUrl,
    image_data_url: ad.imageDataUrl || null,
    video_url: ad.videoUrl || null,
    video_duration_sec: Math.max(0, Math.round(Number(ad.videoDurationSec ?? 0))),
    delay_seconds: Math.max(0, Math.round(Number(ad.delaySeconds ?? 0))),
    autoplay: ad.autoplay !== false,
    active: ad.active,
    created_by: createdBy,
  });
  if (error) throw new Error(error.message);
}

export async function toggleAdAdmin(id: string, active: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('website_ads').update({ active }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteAdAdmin(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('website_ads').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchSiteAnalyticsSummary(): Promise<{ visits: number; avgDwellSec: number }> {
  if (!supabase) return { visits: 0, avgDwellSec: 0 };
  const { data } = await supabase
    .from('site_analytics_events')
    .select('event_type, dwell_sec')
    .order('created_at', { ascending: false })
    .limit(1000);

  const rows = (data as Array<{ event_type: string; dwell_sec: number }>) || [];
  const visits = rows.filter((r) => r.event_type === 'VISIT').length;
  const dwells = rows.filter((r) => r.dwell_sec > 0).map((r) => r.dwell_sec);
  const avgDwellSec = dwells.length
    ? Math.round(dwells.reduce((a, b) => a + b, 0) / dwells.length)
    : 0;
  return { visits, avgDwellSec };
}

export async function previewLegacyImportRows(rawRows: LegacyImportRow[]): Promise<{
  total: number;
  readyCount: number;
  duplicateCount: number;
  invalidCount: number;
  items: Array<{ row: LegacyImportRow; status: 'READY' | 'DUPLICATE' | 'INVALID'; reason?: string }>;
}> {
  if (!supabase) throw new Error('Supabase not configured');

  const { data: existingTickets } = await supabase
    .from('tickets')
    .select('source_legacy_id')
    .not('source_legacy_id', 'is', null);

  const existingLegacySet = new Set(
    ((existingTickets as Array<{ source_legacy_id: string }>) || []).map((t) => t.source_legacy_id)
  );

  const items: Array<{ row: LegacyImportRow; status: 'READY' | 'DUPLICATE' | 'INVALID'; reason?: string }> = [];
  for (const row of rawRows) {
    if (!row.legacyId?.trim() || (!row.name?.trim() && !row.email?.trim() && !row.phone?.trim())) {
      items.push({ row, status: 'INVALID', reason: 'Missing legacyId or contact identifier' });
    } else if (existingLegacySet.has(row.legacyId.trim())) {
      items.push({ row, status: 'DUPLICATE', reason: 'Already imported (matching source_legacy_id)' });
    } else {
      items.push({ row, status: 'READY' });
    }
  }

  return {
    total: rawRows.length,
    readyCount: items.filter((i) => i.status === 'READY').length,
    duplicateCount: items.filter((i) => i.status === 'DUPLICATE').length,
    invalidCount: items.filter((i) => i.status === 'INVALID').length,
    items,
  };
}

export async function executeLegacyImportRows(rows: LegacyImportRow[]): Promise<{
  imported: number;
  duplicates: number;
  failed: Array<{ legacyId: string; error: string }>;
}> {
  if (!supabase) throw new Error('Supabase not configured');
  let imported = 0;
  let duplicates = 0;
  const failed: Array<{ legacyId: string; error: string }> = [];

  for (const r of rows) {
    const { data, error } = await supabase.rpc('import_legacy_crm_record', {
      p_legacy_id: r.legacyId,
      p_name: r.name || 'Unknown Legacy Contact',
      p_email: r.email || '',
      p_phone: r.phone || '',
      p_channel: r.channel || 'Website Email',
      p_is_complaint: Boolean(r.isComplaint),
      p_requirement: r.requirement || '',
      p_solution: r.solution || '',
      p_status: r.status || 'New',
      p_created_at: r.createdAt || new Date().toISOString(),
    });

    if (error) {
      failed.push({ legacyId: r.legacyId, error: error.message });
    } else if ((data as { status?: string })?.status === 'duplicate') {
      duplicates += 1;
    } else {
      imported += 1;
    }
  }

  return { imported, duplicates, failed };
}

export function subscribeToCrmRealtime(onChange: () => void): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`growthpulse-crm-live-${crypto.randomUUID().slice(0, 8)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'ticket_messages' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'internal_notes' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'follow_ups' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'outbound_jobs' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'integration_status' }, onChange)
    .subscribe();

  const onVisible = () => {
    if (document.visibilityState === 'visible') onChange();
  };
  document.addEventListener('visibilitychange', onVisible);

  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    void supabase?.removeChannel(channel);
  };
}
