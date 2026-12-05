import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MessageCircle,
  Paperclip,
  Phone,
  Send,
  ShieldAlert,
  User,
} from 'lucide-react';
import {
  addInternalNote,
  adminRequestTicketUpdate,
  assignTicket,
  createFollowUp,
  getAttachmentSignedUrl,
  getTicketWorkspace,
  sendReplyViaEdge,
  updateTicketAccountability,
  uploadTicketAttachment,
} from '../../services/crmService';
import type {
  StaffProfile,
  TicketPriority,
  TicketRecord,
  TicketStatus,
  TicketWorkspaceData,
} from '../../types/platform';
import { buildDirectCustomerWhatsAppUrl } from '../../utils/integrations';

const WORKFLOW_STATUSES: TicketStatus[] = [
  'NEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'WAITING_FOR_CUSTOMER',
  'WAITING_FOR_INTERNAL_TEAM',
  'ADMIN_REVIEW_REQUIRED',
  'RESOLVED',
  'CLOSED',
  'REOPENED',
];

const OUTCOMES = [
  { value: '', label: '-- Select Customer Outcome --' },
  { value: 'INTERESTED', label: 'Interested / Evaluating' },
  { value: 'PROPOSAL_SENT', label: 'Quotation / Proposal Shared' },
  { value: 'WAITING_CLIENT', label: 'Waiting for Client Decision' },
  { value: 'RESOLVED_SATISFIED', label: 'Resolved & Confirmed' },
  { value: 'NOT_INTERESTED', label: 'Not Interested (Reason Required)' },
  { value: 'ESCALATED', label: 'Escalated Internally' },
];

interface TicketWorkspacePanelsProps {
  tickets: TicketRecord[];
  totalTickets: number;
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  currentUser: StaffProfile;
  staffList: StaffProfile[];
  emailConnected: boolean;
  emailProviderLabel: string;
  whatsappConnected: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: TicketStatus | 'ALL';
  onStatusFilterChange: (s: TicketStatus | 'ALL') => void;
  priorityFilter: TicketPriority | 'ALL';
  onPriorityFilterChange: (p: TicketPriority | 'ALL') => void;
  assigneeFilter: string;
  onAssigneeFilterChange: (a: string) => void;
  sortOrder: 'newest' | 'oldest';
  onSortOrderChange: (s: 'newest' | 'oldest') => void;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onOpenCustomerProfile: (customerId: string) => void;
  onTicketMutated: () => void;
  refreshSignal: number;
}

export const TicketWorkspacePanels: FC<TicketWorkspacePanelsProps> = ({
  tickets,
  totalTickets,
  selectedTicketId,
  onSelectTicket,
  currentUser,
  staffList,
  emailConnected,
  emailProviderLabel,
  whatsappConnected,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  sortOrder,
  onSortOrderChange,
  page,
  pageSize,
  onPageChange,
  onOpenCustomerProfile,
  onTicketMutated,
  refreshSignal,
}) => {
  const [mobilePane, setMobilePane] = useState<'list' | 'center' | 'right'>('list');
  const [centerTab, setCenterTab] = useState<'conversation' | 'notes' | 'audit' | 'files'>('conversation');
  const [workspace, setWorkspace] = useState<TicketWorkspaceData | null>(null);
  const [loadingWs, setLoadingWs] = useState(false);
  const [wsError, setWsError] = useState('');

  // Composer State
  const [replyChannel, setReplyChannel] = useState<'EMAIL' | 'WHATSAPP' | 'PHONE'>('EMAIL');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Internal Note State
  const [noteBody, setNoteBody] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);

  // Accountability Form State (PART 8)
  const [reqField, setReqField] = useState('');
  const [askedField, setAskedField] = useState('');
  const [actionField, setActionField] = useState('');
  const [responseField, setResponseField] = useState('');
  const [commChannel, setCommChannel] = useState('EMAIL');
  const [wfStatus, setWfStatus] = useState<TicketStatus>('IN_PROGRESS');
  const [wfPriority, setWfPriority] = useState<TicketPriority>('MEDIUM');
  const [outcome, setOutcome] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [feedbackGiven, setFeedbackGiven] = useState('');
  const [quotationShared, setQuotationShared] = useState('');
  const [pendingReason, setPendingReason] = useState('');
  const [pendingWithWhom, setPendingWithWhom] = useState('');
  const [nextFollowUpAt, setNextFollowUpAt] = useState('');
  const [pendingRespUserId, setPendingRespUserId] = useState('');
  const [notInterestedReason, setNotInterestedReason] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [accBusy, setAccBusy] = useState(false);
  const [accBanner, setAccBanner] = useState<{ ok: boolean; msg: string } | null>(null);

  // Follow-up quick scheduler state
  const [fuReason, setFuReason] = useState('');
  const [fuNextAction, setFuNextAction] = useState('');
  const [fuWhen, setFuWhen] = useState('');
  const [fuChannel, setFuChannel] = useState('EMAIL');
  const [fuBusy, setFuBusy] = useState(false);

  // Admin request update modal inline
  const [adminNote, setAdminNote] = useState('');
  const prevTicketIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedTicketId) return undefined;
    let active = true;
    const ticketChanged = prevTicketIdRef.current !== selectedTicketId;
    prevTicketIdRef.current = selectedTicketId;

    void getTicketWorkspace(selectedTicketId)
      .then((data) => {
        if (!active) return;
        setWorkspace(data);
        setWsError('');
        if (ticketChanged) {
          setReplyFeedback(null);
          setAccBanner(null);
        }
        const t = data.ticket;
        setReqField(t.customer_requirement || '');
        setAskedField(t.what_customer_asked || t.description || '');
        setActionField(t.action_taken || '');
        setResponseField(t.actual_response_provided || '');
        setCommChannel(t.response_channel || (t.channel.includes('WHATSAPP') ? 'WHATSAPP' : 'EMAIL'));
        setWfStatus(t.status);
        setWfPriority(t.priority);
        setOutcome(t.customer_outcome || '');
        setNextAction(t.next_action || '');
        setFeedbackGiven(t.customer_feedback || '');
        setQuotationShared(t.quotation_shared || '');
        setPendingReason(t.pending_reason || '');
        setPendingWithWhom(t.pending_with_whom || '');
        setNextFollowUpAt(t.next_follow_up_at ? t.next_follow_up_at.slice(0, 16) : '');
        setPendingRespUserId(t.pending_responsible_user_id || t.assigned_to || '');
        setNotInterestedReason(t.not_interested_reason || '');
        setResolutionSummary(t.resolution_summary || '');
        setReplySubject(`Re: ${t.subject} [${t.ticket_number}]`);
      })
      .catch((err) => {
        if (!active) return;
        setWsError(err instanceof Error ? err.message : 'Failed loading ticket details');
      })
      .finally(() => {
        if (active) setLoadingWs(false);
      });

    return () => {
      active = false;
    };
  }, [selectedTicketId, refreshSignal]);

  const canAssignOrAdminister =
    currentUser.role === 'ADMIN' || currentUser.role === 'SUPPORT_MANAGER';

  const handleAssign = async (assigneeId: string) => {
    if (!workspace) return;
    setAccBanner(null);
    try {
      await assignTicket(workspace.ticket.id, assigneeId || null, currentUser.id);
      setAccBanner({ ok: true, msg: 'Ticket assignment saved to central database.' });
      onTicketMutated();
    } catch (err) {
      setAccBanner({
        ok: false,
        msg: err instanceof Error ? err.message : 'Failed reassigning ticket.',
      });
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!workspace || replyBusy) return;
    setReplyBusy(true);
    setReplyFeedback(null);

    const t = workspace.ticket;
    const recipient =
      replyChannel === 'WHATSAPP'
        ? t.customer?.phone || t.whatsapp_conversation_id || ''
        : replyChannel === 'EMAIL'
        ? t.customer?.email || ''
        : t.customer?.phone || t.customer?.full_name || 'Phone Caller';

    const res = await sendReplyViaEdge({
      ticketId: t.id,
      channel: replyChannel,
      recipient,
      subject: replyChannel === 'EMAIL' ? replySubject : undefined,
      bodyText: replyBody,
      threadId: t.email_thread_id,
    });

    setReplyBusy(false);

    if (!res.ok || !res.data?.ok) {
      // Preserve replyBody draft cleanly on failure!
      setReplyFeedback({
        ok: false,
        msg:
          res.data?.error ||
          res.error ||
          'Send failed. Draft preserved safely above; review integration status or retry.',
      });
      return;
    }

    setReplyFeedback({
      ok: true,
      msg: `Reply recorded (${res.data.deliveryStatus}). Initial SLA timer updated cleanly.`,
    });
    setReplyBody('');
    onTicketMutated();
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!workspace || !noteBody.trim() || noteBusy) return;
    setNoteBusy(true);
    try {
      await addInternalNote(workspace.ticket.id, currentUser.id, noteBody);
      setNoteBody('');
      onTicketMutated();
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Failed saving internal note');
    } finally {
      setNoteBusy(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !workspace) return;
    try {
      await uploadTicketAttachment(workspace.ticket.id, currentUser.id, file, false);
      onTicketMutated();
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Attachment upload failed.');
    }
    e.target.value = '';
  };

  const handleSaveAccountability = async (completeMode: boolean) => {
    if (!workspace || accBusy) return;
    setAccBusy(true);
    setAccBanner(null);

    try {
      const updated = await updateTicketAccountability(workspace.ticket.id, {
        customer_requirement: reqField,
        what_customer_asked: askedField,
        action_taken: actionField,
        actual_response_provided: responseField,
        response_channel: commChannel,
        status: wfStatus,
        priority: wfPriority,
        customer_outcome: outcome,
        next_action: nextAction,
        customer_feedback: feedbackGiven,
        quotation_shared: quotationShared,
        pending_reason: pendingReason,
        pending_with_whom: pendingWithWhom,
        next_follow_up_at: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : null,
        pending_responsible_user_id: pendingRespUserId || null,
        not_interested_reason: notInterestedReason,
        resolution_summary: resolutionSummary,
        completeness_status: completeMode ? 'COMPLETE' : 'INCOMPLETE',
        last_updated_by: currentUser.id,
      });

      setWorkspace((prev) => (prev ? { ...prev, ticket: updated } : prev));
      if (completeMode && updated.completeness_status === 'INCOMPLETE') {
        setAccBanner({
          ok: false,
          msg: `Saved as INCOMPLETE — missing fields required: ${updated.missing_fields.join(', ')}`,
        });
      } else {
        setAccBanner({
          ok: true,
          msg: `Saved Successfully — Status: ${updated.status} · Completeness: ${updated.completeness_status}`,
        });
      }
      onTicketMutated();
    } catch (err) {
      // Preserves all edits and surfaces real Postgres trigger validation errors!
      setAccBanner({
        ok: false,
        msg: err instanceof Error ? err.message : 'Failed saving update to Supabase.',
      });
    } finally {
      setAccBusy(false);
    }
  };

  const handleScheduleFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!workspace || !fuWhen || !fuReason.trim() || !fuNextAction.trim() || fuBusy) return;
    setFuBusy(true);
    setAccBanner(null);
    try {
      await createFollowUp({
        customer_id: workspace.ticket.customer_id,
        ticket_id: workspace.ticket.id,
        assigned_to: workspace.ticket.assigned_to || currentUser.id,
        created_by: currentUser.id,
        reason: fuReason,
        channel: fuChannel,
        previous_interaction: workspace.ticket.actual_response_provided || workspace.ticket.description,
        next_action: fuNextAction,
        scheduled_at: new Date(fuWhen).toISOString(),
      });
      setFuReason('');
      setFuNextAction('');
      setFuWhen('');
      setAccBanner({ ok: true, msg: 'Follow-up scheduled in central database.' });
      onTicketMutated();
    } catch (err) {
      setAccBanner({
        ok: false,
        msg: err instanceof Error ? err.message : 'Failed scheduling follow-up.',
      });
    } finally {
      setFuBusy(false);
    }
  };

  const handleRequestAdminUpdate = async () => {
    if (!workspace) return;
    try {
      await adminRequestTicketUpdate(
        workspace.ticket.id,
        adminNote.trim() || 'Admin requested completion of missing support details.'
      );
      setAdminNote('');
      setAccBanner({
        ok: true,
        msg: 'Update request recorded in audit trail and agent notified.',
      });
      onTicketMutated();
    } catch (err) {
      setAccBanner({
        ok: false,
        msg: err instanceof Error ? err.message : 'Failed requesting update.',
      });
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalTickets / pageSize));

  return (
    <div className="space-y-3 text-xs">
      {/* Mobile Workspace Pane Switcher */}
      <div className="xl:hidden grid grid-cols-3 gap-1.5 bg-[#101624] p-1.5 rounded-xl border border-white/10">
        {(
          [
            ['list', `Tickets (${tickets.length})`],
            ['center', 'Conversation'],
            ['right', 'Accountability'],
          ] as const
        ).map(([paneId, label]) => (
          <button
            key={paneId}
            type="button"
            onClick={() => setMobilePane(paneId)}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              mobilePane === paneId ? 'bg-white text-black' : 'text-zinc-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* THREE-PANEL WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Search, Filters & Ticket Queue */}
        <section
          aria-label="Ticket Queue Panel"
          className={`xl:col-span-3 rounded-2xl bg-[#101624] border border-white/12 p-3.5 space-y-3 ${
            mobilePane === 'list' ? 'block' : 'hidden xl:block'
          }`}
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search ticket #, customer, email..."
            className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Filter by Status"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as TicketStatus | 'ALL')}
              className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-zinc-200"
            >
              <option value="ALL">All Statuses</option>
              {WORKFLOW_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Priority"
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value as TicketPriority | 'ALL')}
              className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-zinc-200"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">URGENT</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>

            <select
              aria-label="Filter by Assignee"
              value={assigneeFilter}
              onChange={(e) => onAssigneeFilterChange(e.target.value)}
              className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-zinc-200"
            >
              <option value="ALL">All Assignees</option>
              <option value="UNASSIGNED">Unassigned</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort Tickets"
              value={sortOrder}
              onChange={(e) => onSortOrderChange(e.target.value as 'newest' | 'oldest')}
              className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-zinc-200"
            >
              <option value="newest">Newest Activity</option>
              <option value="oldest">Oldest Activity</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-0.5">
            {tickets.length === 0 ? (
              <div className="p-6 text-center text-zinc-400 bg-[#0B101B] rounded-xl border border-white/8">
                No tickets match current filters.
              </div>
            ) : (
              tickets.map((t) => {
                const isSelected = t.id === selectedTicketId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSelectTicket(t.id);
                      setMobilePane('center');
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-emerald-500/12 border-emerald-400/60'
                        : t.is_overdue
                        ? 'bg-[#191014] border-rose-500/35 hover:border-rose-400/60'
                        : 'bg-[#0B101B] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[10px] font-bold text-emerald-400 flex items-center space-x-1">
                        {t.unread_customer_reply && (
                          <span
                            title="Unread customer message"
                            className="w-2 h-2 rounded-full bg-sky-400 inline-block"
                          />
                        )}
                        <span>{t.ticket_number}</span>
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {new Date(t.last_activity_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="font-bold text-white line-clamp-1">
                      {t.customer?.full_name || 'Customer'}
                    </div>
                    <div className="text-[11px] text-zinc-400 line-clamp-1">{t.subject}</div>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-white/8 text-[10px] text-zinc-200">
                        {t.status}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          t.completeness_status === 'COMPLETE'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-400/20 text-amber-300'
                        }`}
                      >
                        {t.completeness_status}
                      </span>
                      {t.is_overdue && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white font-black text-[10px]">
                          OVERDUE
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/8 text-[11px] text-zinc-400">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-2 py-1 rounded bg-white/8 disabled:opacity-40 cursor-pointer inline-flex items-center"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-2 py-1 rounded bg-white/8 disabled:opacity-40 cursor-pointer inline-flex items-center"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* CENTER PANEL: Inquiry, Timeline, Composer, Internal Notes & Attachments */}
        <section
          aria-label="Conversation Workspace"
          className={`xl:col-span-5 rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-4 ${
            mobilePane === 'center' ? 'block' : 'hidden xl:block'
          }`}
        >
          {!selectedTicketId ? (
            <div className="py-20 text-center text-zinc-400">
              Select a ticket from the queue to inspect conversation history, reply, and log support updates.
            </div>
          ) : loadingWs && !workspace ? (
            <div className="py-20 text-center text-zinc-400">Loading ticket conversation...</div>
          ) : workspace ? (
            <>
              <div className="border-b border-white/10 pb-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-black text-emerald-400">
                      {workspace.ticket.ticket_number}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-zinc-200 text-[10px]">
                      {workspace.ticket.channel}
                    </span>
                    {workspace.ticket.is_complaint && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                        Complaint
                      </span>
                    )}
                  </div>
                  {workspace.ticket.first_human_response_at ? (
                    <span className="text-[10px] text-emerald-400 font-mono">
                      First Human Reply: {new Date(workspace.ticket.first_human_response_at).toLocaleTimeString()}
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-300 font-mono">
                      Awaiting First Human Reply
                    </span>
                  )}
                </div>
                <h2 className="text-base font-black text-white">{workspace.ticket.subject}</h2>
                <p className="text-zinc-300 bg-[#0B101B] p-3 rounded-xl border border-white/8 leading-relaxed">
                  {workspace.ticket.description}
                </p>
              </div>

              {wsError && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200">
                  {wsError}
                </div>
              )}

              {/* Sub-navigation Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['conversation', `Messages (${workspace.messages.length})`],
                    ['notes', `Internal Notes (${workspace.notes.length})`],
                    ['audit', `Audit (${workspace.events.length})`],
                    ['files', `Attachments (${workspace.attachments.length})`],
                  ] as const
                ).map(([tid, label]) => (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setCenterTab(tid)}
                    className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                      centerTab === tid ? 'bg-white text-black' : 'bg-[#0B101B] text-zinc-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {centerTab === 'conversation' && (
                <div className="space-y-4">
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {workspace.messages.map((m) => {
                      const isInbound = m.direction === 'INBOUND';
                      const isFailed = m.delivery_status === 'FAILED' || m.delivery_status === 'BOUNCED';
                      return (
                        <div
                          key={m.id}
                          className={`p-3 rounded-xl border space-y-1.5 ${
                            m.is_automated
                              ? 'bg-[#121622] border-sky-500/25'
                              : isFailed
                              ? 'bg-[#1C1013] border-rose-500/45'
                              : isInbound
                              ? 'bg-[#0B101B] border-white/12'
                              : 'bg-[#0D1A18] border-emerald-500/30'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-white">{m.sender_identity}</span>
                              <span className="px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                                {m.channel} · {m.direction}
                              </span>
                              {m.is_automated && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                                  Automated (Excluded from Human SLA)
                                </span>
                              )}
                            </div>
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                                isFailed
                                  ? 'bg-rose-500 text-white'
                                  : m.delivery_status === 'DELIVERED' || m.delivery_status === 'READ' || m.delivery_status === 'SENT'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-white/10 text-zinc-300'
                              }`}
                            >
                              {m.delivery_status}
                            </span>
                          </div>
                          {m.subject && <div className="font-semibold text-zinc-200">{m.subject}</div>}
                          <div className="text-zinc-200 whitespace-pre-wrap leading-relaxed">
                            {m.message_body}
                          </div>
                          {m.delivery_error && (
                            <div className="text-[11px] text-rose-300 font-semibold">
                              Delivery Error: {m.delivery_error}
                            </div>
                          )}
                          <div className="text-[10px] text-zinc-500 font-mono">
                            {new Date(m.created_at).toLocaleString()}
                            {m.provider_message_id ? ` · ID: ${m.provider_message_id}` : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Composer */}
                  <form
                    onSubmit={handleSendReply}
                    className="p-3.5 rounded-xl bg-[#0B101B] border border-white/12 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-white">Send Verified Support Reply</span>
                      <div className="flex gap-1">
                        {(
                          [
                            ['EMAIL', Mail, 'Email'],
                            ['WHATSAPP', MessageCircle, 'WhatsApp'],
                            ['PHONE', Phone, 'Call Log'],
                          ] as const
                        ).map(([ch, Icon, lbl]) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setReplyChannel(ch)}
                            className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center space-x-1 cursor-pointer ${
                              replyChannel === ch
                                ? 'bg-emerald-500 text-zinc-950'
                                : 'bg-white/8 text-zinc-300'
                            }`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{lbl}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {replyChannel === 'EMAIL' && !emailConnected && (
                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px]">
                        Support Email Provider Status: <strong>{emailProviderLabel}</strong>. Outbound sends will fail and stay queued until Resend, Gmail OAuth2, or SMTP Relay secrets are configured.
                      </div>
                    )}

                    {replyChannel === 'WHATSAPP' && !whatsappConnected && (
                      <div className="p-3 rounded-lg bg-rose-500/12 border border-rose-500/35 text-rose-200 text-[11px] space-y-2">
                        <div>
                          <strong>WhatsApp Business Platform: NOT CONNECTED.</strong> Auto background API sends require Meta <code className="text-white">WHATSAPP_ACCESS_TOKEN</code> and <code className="text-white">WHATSAPP_PHONE_NUMBER_ID</code> in Supabase secrets.
                        </div>
                        {(() => {
                          const directWa = buildDirectCustomerWhatsAppUrl(
                            workspace.ticket.customer?.phone,
                            replyBody.trim() ||
                              `Hello ${workspace.ticket.customer?.full_name || 'there'}, regarding ${workspace.ticket.ticket_number}: `
                          );
                          return directWa ? (
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              <a
                                href={directWa}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Open WhatsApp Web / App Now ↗</span>
                              </a>
                              <span className="text-[10px] text-zinc-300">
                                Sends directly from your WhatsApp Web / phone, then log under Call Log.
                              </span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-amber-300">
                              No phone number saved on this customer yet — add phone in Customer Profile to launch WhatsApp Web directly.
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {replyChannel === 'EMAIL' && (
                      <input
                        type="text"
                        value={replySubject}
                        onChange={(e) => setReplySubject(e.target.value)}
                        placeholder="Email subject"
                        className="w-full px-3 py-2 rounded-lg bg-[#101624] border border-white/12 text-white"
                      />
                    )}

                    <textarea
                      rows={3}
                      required
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={
                        replyChannel === 'PHONE'
                          ? 'Summarize phone call discussion with customer (timestamps as human response)...'
                          : 'Write your reply to the customer...'
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#101624] border border-white/12 text-white resize-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 inline-flex items-center space-x-1 cursor-pointer">
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>Attach File</span>
                        <input type="file" onChange={handleFileUpload} className="hidden" />
                      </label>

                      <button
                        type="submit"
                        disabled={replyBusy}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {replyBusy
                            ? 'Dispatching...'
                            : replyChannel === 'PHONE'
                            ? 'Save Call Log'
                            : `Send ${replyChannel === 'WHATSAPP' ? 'WhatsApp' : 'Email'}`}
                        </span>
                      </button>
                    </div>

                    {replyFeedback && (
                      <p
                        className={`p-2 rounded-lg text-[11px] ${
                          replyFeedback.ok
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-200 border border-rose-500/35'
                        }`}
                      >
                        {replyFeedback.msg}
                      </p>
                    )}
                  </form>
                </div>
              )}

              {centerTab === 'notes' && (
                <div className="space-y-3">
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] inline-flex items-center space-x-1.5 w-full">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Internal Team Notes — Never visible to external customers.</span>
                  </div>

                  <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea
                      rows={2}
                      required
                      value={noteBody}
                      onChange={(e) => setNoteBody(e.target.value)}
                      placeholder="Write private coordination note for teammates or Admin..."
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white resize-none"
                    />
                    <button
                      type="submit"
                      disabled={noteBusy}
                      className="px-4 py-2 rounded-xl bg-amber-400 text-zinc-950 font-black cursor-pointer"
                    >
                      {noteBusy ? 'Saving...' : 'Save Internal Note'}
                    </button>
                  </form>

                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {workspace.notes.map((n) => (
                      <div key={n.id} className="p-3 rounded-xl bg-[#161410] border border-amber-500/25">
                        <div className="flex justify-between text-[10px] text-amber-300 mb-1">
                          <span>{n.author?.full_name || 'Staff Member'}</span>
                          <span>{new Date(n.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-zinc-200 whitespace-pre-wrap">{n.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {centerTab === 'audit' && (
                <div className="space-y-2 max-h-[420px] overflow-y-auto">
                  {workspace.events.map((ev) => (
                    <div key={ev.id} className="p-2.5 rounded-xl bg-[#0B101B] border border-white/8 space-y-0.5">
                      <div className="flex justify-between text-[10px] text-zinc-400">
                        <span className="font-mono text-emerald-400">{ev.event_type}</span>
                        <span>{new Date(ev.created_at).toLocaleString()}</span>
                      </div>
                      <div className="text-zinc-200">{ev.description}</div>
                      <div className="text-[10px] text-zinc-500">Actor: {ev.actor_label}</div>
                    </div>
                  ))}
                </div>
              )}

              {centerTab === 'files' && (
                <div className="space-y-3">
                  <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold inline-flex items-center space-x-1.5 cursor-pointer">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Upload Attachment (Max 10MB)</span>
                    <input type="file" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <div className="space-y-2">
                    {workspace.attachments.length === 0 ? (
                      <p className="text-zinc-500">No attachments uploaded yet.</p>
                    ) : (
                      workspace.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="p-3 rounded-xl bg-[#0B101B] border border-white/10 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4 text-sky-400" />
                            <div>
                              <div className="font-bold text-white">{att.file_name}</div>
                              <div className="text-[10px] text-zinc-400">
                                {Math.round(att.file_size_bytes / 1024)} KB · {att.mime_type}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              const url = await getAttachmentSignedUrl(att.storage_path);
                              if (url) window.open(url, '_blank', 'noopener,noreferrer');
                            }}
                            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                          >
                            Open
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </section>

        {/* RIGHT PANEL: Customer Details, Assignment & Mandatory Accountability (PART 8) */}
        <section
          aria-label="Ticket Properties and Support Accountability"
          className={`xl:col-span-4 rounded-2xl bg-[#101624] border border-white/12 p-4 space-y-4 ${
            mobilePane === 'right' ? 'block' : 'hidden xl:block'
          }`}
        >
          {workspace ? (
            <>
              {/* Customer Metadata Card */}
              <div className="p-3.5 rounded-xl bg-[#0B101B] border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{workspace.ticket.customer?.full_name || 'Unknown Customer'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCustomerProfile(workspace.ticket.customer_id)}
                    className="text-[11px] font-bold text-emerald-400 hover:underline inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Master Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-[11px] text-zinc-400 space-y-0.5 font-mono">
                  <div>Ref: {workspace.ticket.customer?.customer_reference}</div>
                  {workspace.ticket.customer?.email && <div>Email: {workspace.ticket.customer.email}</div>}
                  {workspace.ticket.customer?.phone && <div>Phone: {workspace.ticket.customer.phone}</div>}
                  {workspace.ticket.response_due_at && (
                    <div className="flex items-center space-x-1 text-amber-300">
                      <Clock className="w-3 h-3" />
                      <span>SLA Due: {new Date(workspace.ticket.response_due_at).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Assignment Control */}
                <div className="pt-2 border-t border-white/8">
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                    Assigned Handler
                  </label>
                  <select
                    disabled={!canAssignOrAdminister}
                    value={workspace.ticket.assigned_to || ''}
                    onChange={(e) => void handleAssign(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#101624] border border-white/12 text-white disabled:opacity-65"
                  >
                    <option value="">-- Unassigned Queue --</option>
                    {staffList
                      .filter((s) => s.active)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.full_name} ({s.role})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {workspace.ticket.admin_review_requested && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 space-y-1">
                  <div className="font-black flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Admin Update Requested</span>
                  </div>
                  <p className="text-[11px]">{workspace.ticket.admin_review_note}</p>
                </div>
              )}

              {/* Missing Fields Alert */}
              {workspace.ticket.missing_fields.length > 0 && (
                <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 text-rose-200 space-y-1">
                  <div className="font-bold flex items-center space-x-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>
                      Completeness: {workspace.ticket.completeness_status} ({workspace.ticket.missing_fields.length} missing)
                    </span>
                  </div>
                  <div className="text-[11px]">
                    Required before resolving/closing: {workspace.ticket.missing_fields.join(', ')}
                  </div>
                </div>
              )}

              {accBanner && (
                <div
                  className={`p-3 rounded-xl border text-[11px] flex items-start space-x-2 ${
                    accBanner.ok
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {accBanner.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{accBanner.msg}</span>
                </div>
              )}

              {/* Mandatory Part 8 Accountability Update Form */}
              <div className="space-y-2.5 border-t border-white/10 pt-3">
                <div className="font-black text-white">Support Accountability Update</div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">Ticket Status *</label>
                    <select
                      value={wfStatus}
                      onChange={(e) => setWfStatus(e.target.value as TicketStatus)}
                      className="w-full px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    >
                      {WORKFLOW_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">Priority</label>
                    <select
                      value={wfPriority}
                      onChange={(e) => setWfPriority(e.target.value as TicketPriority)}
                      className="w-full px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="URGENT">URGENT</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 mb-0.5">
                    1. Customer Requirement *
                  </label>
                  <input
                    type="text"
                    value={reqField}
                    onChange={(e) => setReqField(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 mb-0.5">
                    2. What Customer Asked *
                  </label>
                  <input
                    type="text"
                    value={askedField}
                    onChange={(e) => setAskedField(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 mb-0.5">3. Action Taken *</label>
                  <input
                    type="text"
                    value={actionField}
                    onChange={(e) => setActionField(e.target.value)}
                    placeholder="e.g., Audited site scope & sent pricing breakdown"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 mb-0.5">
                    4. Actual Response Provided *
                  </label>
                  <textarea
                    rows={2}
                    value={responseField}
                    onChange={(e) => setResponseField(e.target.value)}
                    placeholder="Exact response sent to customer..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">5. Channel *</label>
                    <select
                      value={commChannel}
                      onChange={(e) => setCommChannel(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    >
                      <option value="EMAIL">Email</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="PHONE">Phone Call</option>
                      <option value="MANUAL">In-Person / Manual</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-0.5">6. Outcome *</label>
                    <select
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    >
                      {OUTCOMES.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 mb-0.5">7. Next Action *</label>
                  <input
                    type="text"
                    value={nextAction}
                    onChange={(e) => setNextAction(e.target.value)}
                    placeholder="e.g., Follow up on proposal Friday"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>

                {(wfStatus === 'WAITING_FOR_CUSTOMER' || wfStatus === 'WAITING_FOR_INTERNAL_TEAM') && (
                  <div className="p-3 rounded-xl bg-[#161510] border border-amber-500/30 space-y-2">
                    <div className="text-[10px] font-bold text-amber-300 uppercase">
                      Pending Details (Required while Waiting)
                    </div>
                    <input
                      type="text"
                      value={pendingReason}
                      onChange={(e) => setPendingReason(e.target.value)}
                      placeholder="Reason for pending *"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    />
                    <input
                      type="text"
                      value={pendingWithWhom}
                      onChange={(e) => setPendingWithWhom(e.target.value)}
                      placeholder="Pending with whom * (Customer / Dev / Finance)"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="datetime-local"
                        value={nextFollowUpAt}
                        onChange={(e) => setNextFollowUpAt(e.target.value)}
                        className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                      />
                      <select
                        value={pendingRespUserId}
                        onChange={(e) => setPendingRespUserId(e.target.value)}
                        className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                      >
                        <option value="">Responsible Person *</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.full_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {outcome === 'NOT_INTERESTED' && (
                  <div>
                    <label className="block text-[10px] text-amber-300 mb-0.5">
                      Not Interested Reason (Required) *
                    </label>
                    <input
                      type="text"
                      value={notInterestedReason}
                      onChange={(e) => setNotInterestedReason(e.target.value)}
                      placeholder="Budget / Timing / Chose Competitor..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-amber-400/40 text-white"
                    />
                  </div>
                )}

                {workspace.ticket.is_complaint && (
                  <div>
                    <label className="block text-[10px] text-rose-300 mb-0.5">
                      Complaint Resolution Summary (Required to Resolve)
                    </label>
                    <input
                      type="text"
                      value={resolutionSummary}
                      onChange={(e) => setResolutionSummary(e.target.value)}
                      placeholder="How was the complaint resolved?"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-rose-500/35 text-white"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quotationShared}
                    onChange={(e) => setQuotationShared(e.target.value)}
                    placeholder="Quotation shared (opt.)"
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={feedbackGiven}
                    onChange={(e) => setFeedbackGiven(e.target.value)}
                    placeholder="Customer feedback (opt.)"
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={accBusy}
                    onClick={() => void handleSaveAccountability(false)}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white font-bold cursor-pointer"
                  >
                    Save Incomplete Draft
                  </button>
                  <button
                    type="button"
                    disabled={accBusy}
                    onClick={() => void handleSaveAccountability(true)}
                    className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black cursor-pointer"
                  >
                    {accBusy ? 'Saving...' : 'Submit Complete Update'}
                  </button>
                </div>
              </div>

              {/* Admin / Manager Review Controls */}
              {canAssignOrAdminister && (
                <div className="border-t border-white/10 pt-3 space-y-2">
                  <div className="text-[10px] font-bold uppercase text-amber-300">
                    Admin / Manager Review Actions
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Missing detail instruction for agent..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleRequestAdminUpdate()}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-zinc-950 font-black cursor-pointer shrink-0"
                    >
                      Request Update
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Follow-Up Scheduler */}
              <form
                onSubmit={handleScheduleFollowUp}
                className="border-t border-white/10 pt-3 space-y-2"
              >
                <div className="font-bold text-white flex items-center space-x-1.5">
                  <CalendarPlus className="w-3.5 h-3.5 text-sky-400" />
                  <span>Schedule Follow-Up</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    required
                    value={fuWhen}
                    onChange={(e) => setFuWhen(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                  <select
                    value={fuChannel}
                    onChange={(e) => setFuChannel(e.target.value)}
                    className="px-2 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  >
                    <option value="EMAIL">Email</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="PHONE">Phone Call</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={fuReason}
                  onChange={(e) => setFuReason(e.target.value)}
                  placeholder="Follow-up reason (e.g., Check quotation approval)"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={fuNextAction}
                    onChange={(e) => setFuNextAction(e.target.value)}
                    placeholder="Next action..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0B101B] border border-white/12 text-white"
                  />
                  <button
                    type="submit"
                    disabled={fuBusy}
                    className="px-3 py-1.5 rounded-lg bg-sky-500 text-zinc-950 font-black cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="py-12 text-center text-zinc-500">
              Open a ticket to view customer metadata, assignment, accountability fields, and follow-up controls.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
