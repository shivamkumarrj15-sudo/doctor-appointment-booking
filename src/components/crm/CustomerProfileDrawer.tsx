import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  History,
  Mail,
  MessageSquare,
  Phone,
  Save,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import {
  getCustomerMasterProfile,
  updateCustomerRecord,
} from '../../services/crmService';
import type {
  AppRole,
  CustomerMasterProfileData,
  CustomerRecord,
} from '../../types/platform';

interface CustomerProfileDrawerProps {
  customerId: string | null;
  userRole: AppRole;
  onClose: () => void;
  onOpenTicket: (ticketId: string) => void;
}

export const CustomerProfileDrawer: FC<CustomerProfileDrawerProps> = ({
  customerId,
  userRole,
  onClose,
  onOpenTicket,
}) => {
  const [data, setData] = useState<CustomerMasterProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  // Editable customer fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [customerStatus, setCustomerStatus] = useState<CustomerRecord['customer_status']>('ACTIVE');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (!customerId) return undefined;
    let active = true;
    void getCustomerMasterProfile(customerId)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
        setSaveMsg('');
        setFullName(res.customer.full_name);
        setEmail(res.customer.email || '');
        setPhone(res.customer.phone || '');
        setCompanyName(res.customer.company_name || '');
        setCustomerStatus(res.customer.customer_status);
        setAdminNotes(res.customer.notes || '');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed loading customer profile');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [customerId]);

  if (!customerId) return null;

  const canEditCustomer = userRole === 'ADMIN' || userRole === 'SUPPORT_MANAGER' || userRole === 'SUPPORT_AGENT';

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSaveMsg('');
    setError('');
    try {
      const updated = await updateCustomerRecord(data.customer.id, {
        full_name: fullName.trim() || data.customer.full_name,
        email: email.trim() || null,
        phone: phone.trim() || null,
        company_name: companyName.trim(),
        customer_status: userRole === 'ADMIN' ? customerStatus : data.customer.customer_status,
        notes: adminNotes,
      });
      setData((prev) => (prev ? { ...prev, customer: updated } : prev));
      setSaveMsg('Customer profile updated in Supabase.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  // Build unified chronological Customer Timeline (Date -> Channel -> Person -> Action -> Result)
  const timelineItems = data
    ? [
        ...data.messages.map((m) => ({
          id: `msg-${m.id}`,
          at: m.created_at,
          channel: m.channel,
          person: m.sender_identity,
          action: `${m.direction} ${m.sender_type}${m.is_automated ? ' (Automated)' : ''}: ${m.message_body}`,
          result: m.delivery_status,
          ticketId: m.ticket_id,
        })),
        ...data.events.map((ev) => ({
          id: `ev-${ev.id}`,
          at: ev.created_at,
          channel: 'CRM Audit',
          person: ev.actor_label,
          action: ev.description,
          result: ev.event_type,
          ticketId: ev.ticket_id,
        })),
        ...data.followUps.map((f) => ({
          id: `fu-${f.id}`,
          at: f.completed_at || f.scheduled_at,
          channel: `Follow-up (${f.channel})`,
          person: f.assignee?.full_name || 'Assigned Team',
          action: `${f.reason} — ${f.next_action}`,
          result: f.status,
          ticketId: f.ticket_id,
        })),
      ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    : [];

  const activeTickets = data
    ? data.tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status))
    : [];
  const resolvedTickets = data
    ? data.tickets.filter((t) => ['RESOLVED', 'CLOSED'].includes(t.status))
    : [];
  const complaintTickets = data ? data.tickets.filter((t) => t.is_complaint) : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customer Master Profile"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-4xl bg-[#0A0E17] border-l border-white/15 h-full overflow-y-auto p-6 space-y-6 text-xs">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-start space-x-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="font-mono text-[11px] text-emerald-400">
                {data?.customer.customer_reference || 'Loading...'} · MASTER CUSTOMER PROFILE
              </div>
              <h2 className="text-xl font-black text-white">
                {data?.customer.full_name || 'Customer Profile'}
              </h2>
              {data && (
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  First Contact: {new Date(data.customer.first_contact_at).toLocaleString()} · Last Contact:{' '}
                  {new Date(data.customer.last_contact_at).toLocaleString()}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Close customer profile"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading && <div className="text-zinc-400 py-8 text-center">Loading central customer history...</div>}
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {saveMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveMsg}</span>
          </div>
        )}

        {data && (
          <>
            {/* Overview KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[#101624] border border-white/10">
                <div className="text-[10px] text-zinc-400 uppercase">Total Tickets</div>
                <div className="text-xl font-black text-white mt-0.5">{data.tickets.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101624] border border-white/10">
                <div className="text-[10px] text-zinc-400 uppercase">Active</div>
                <div className="text-xl font-black text-amber-400 mt-0.5">{activeTickets.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101624] border border-white/10">
                <div className="text-[10px] text-zinc-400 uppercase">Resolved</div>
                <div className="text-xl font-black text-emerald-400 mt-0.5">{resolvedTickets.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101624] border border-white/10">
                <div className="text-[10px] text-zinc-400 uppercase">Complaints</div>
                <div className="text-xl font-black text-rose-400 mt-0.5">{complaintTickets.length}</div>
              </div>
            </div>

            {/* Identity Channels + Editable Profile */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleSave}
                className="lg:col-span-7 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3"
              >
                <div className="font-black text-sm text-white">Customer Information &amp; Notes</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Company</label>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Email</label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-400 mb-1">Phone</label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                      />
                    </div>
                  </div>
                </div>

                {userRole === 'ADMIN' && (
                  <div>
                    <label className="block text-zinc-400 mb-1">Customer Status</label>
                    <select
                      value={customerStatus}
                      onChange={(e) =>
                        setCustomerStatus(e.target.value as CustomerRecord['customer_status'])
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="VIP">VIP</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="BLOCKED">BLOCKED</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-zinc-400 mb-1">Customer Account Notes</label>
                  <textarea
                    rows={2}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Service purchases, VIP context, account summary..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white resize-none"
                  />
                </div>

                {canEditCustomer && (
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Customer Details</span>
                  </button>
                )}
              </form>

              <div className="lg:col-span-5 rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
                <div className="font-black text-sm text-white">Verified External Channel Identities</div>
                {data.channels.length === 0 ? (
                  <p className="text-zinc-500">No external channel records linked yet.</p>
                ) : (
                  <div className="space-y-2">
                    {data.channels.map((ch) => (
                      <div
                        key={ch.id}
                        className="p-2.5 rounded-xl bg-[#0B101B] border border-white/8 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-[10px] font-bold text-emerald-400">{ch.channel_type}</div>
                          <div className="font-mono text-white">{ch.external_identity}</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                          {ch.verified ? 'Verified' : 'Recorded'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-white/10 font-black text-sm text-white">
                  Associated Tickets ({data.tickets.length})
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {data.tickets.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onOpenTicket(t.id)}
                      className="w-full text-left p-2.5 rounded-xl bg-[#0B101B] hover:bg-white/[0.06] border border-white/10 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <div className="font-mono text-[10px] text-emerald-400">{t.ticket_number}</div>
                        <div className="font-bold text-white line-clamp-1">{t.subject}</div>
                        <div className="text-[10px] text-zinc-400">
                          {t.status} · {t.completeness_status}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Internal Staff Notes */}
            {data.notes.length > 0 && (
              <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-2.5">
                <div className="font-black text-sm text-amber-300 flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Internal Staff Notes ({data.notes.length})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {data.notes.map((n) => (
                    <div key={n.id} className="p-3 rounded-xl bg-[#181510] border border-amber-500/25">
                      <div className="flex justify-between text-[10px] text-amber-300 mb-1">
                        <span>{n.author?.full_name || 'Staff Member'}</span>
                        <span>{new Date(n.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-zinc-200">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Complete Chronological Timeline (Date -> Channel -> Person -> Action -> Result) */}
            <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-black text-sm text-white flex items-center space-x-2">
                  <History className="w-4 h-4 text-sky-400" />
                  <span>Complete Customer Communication &amp; Audit Timeline ({timelineItems.length})</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">
                  Date → Channel → Person → Action → Result
                </span>
              </div>

              {timelineItems.length === 0 ? (
                <p className="text-zinc-500">No interactions recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {timelineItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#0B101B] border border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[10px]">
                          <span className="font-mono text-zinc-400 inline-flex items-center space-x-1">
                            <CalendarClock className="w-3 h-3" />
                            <span>{new Date(item.at).toLocaleString()}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 font-bold">
                            {item.channel}
                          </span>
                          <span className="font-bold text-white">{item.person}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono">
                            {item.result}
                          </span>
                        </div>
                        <p className="text-zinc-200">{item.action}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenTicket(item.ticketId)}
                        className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 font-semibold shrink-0 cursor-pointer"
                      >
                        Open Ticket
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
