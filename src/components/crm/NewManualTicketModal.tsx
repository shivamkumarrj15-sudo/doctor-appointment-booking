import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { createManualTicket } from '../../services/crmService';
import type {
  StaffProfile,
  TicketChannel,
  TicketPriority,
  TicketRecord,
} from '../../types/platform';

interface NewManualTicketModalProps {
  open: boolean;
  currentUser: StaffProfile;
  staffList: StaffProfile[];
  onClose: () => void;
  onCreated: (ticket: TicketRecord) => void;
}

export const NewManualTicketModal: FC<NewManualTicketModalProps> = ({
  open,
  currentUser,
  staffList,
  onClose,
  onCreated,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [channel, setChannel] = useState<TicketChannel>('PHONE');
  const [category, setCategory] = useState('Website Development');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [isComplaint, setIsComplaint] = useState(false);
  const [assignedToId, setAssignedToId] = useState<string>(currentUser.id);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const canAssignOthers =
    currentUser.role === 'ADMIN' || currentUser.role === 'SUPPORT_MANAGER';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const ticket = await createManualTicket({
        customerName,
        customerEmail,
        customerPhone,
        companyName,
        channel,
        subject: subject || `${channel} Inquiry — ${customerName || 'Customer'}`,
        description,
        category,
        priority,
        isComplaint,
        assignedToId: canAssignOthers ? assignedToId || null : currentUser.id,
        createdByUserId: currentUser.id,
      });
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCompanyName('');
      setSubject('');
      setDescription('');
      onCreated(ticket);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed creating ticket.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New Support Ticket"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-[#101624] border border-white/15 p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-white">New Support / Conversation Ticket</h2>
            <p className="text-zinc-400">
              Record phone discussions, direct WhatsApp chats, or offline inquiries into Supabase CRM.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg bg-white/8 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer Full Name *"
            className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Company Name (optional)"
            className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Customer Email (optional)"
            className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Customer Phone / WhatsApp"
            className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-zinc-400 mb-1">Channel</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as TicketChannel)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            >
              <option value="PHONE">Phone Call</option>
              <option value="MANUAL">Manual / In-Person</option>
              <option value="EMAIL">Prior Email</option>
              <option value="WHATSAPP">Direct WhatsApp</option>
            </select>
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </select>
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            />
          </div>
        </div>

        {canAssignOthers && (
          <div>
            <label className="block text-zinc-400 mb-1">Assign To</label>
            <select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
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
        )}

        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ticket Subject *"
          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
        />

        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What did the customer ask or discuss? *"
          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white resize-none"
        />

        <label className="inline-flex items-center space-x-2 text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isComplaint}
            onChange={(e) => setIsComplaint(e.target.checked)}
            className="accent-rose-400"
          />
          <span>Complaint / Escalation Issue</span>
        </label>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{busy ? 'Saving Ticket...' : 'Create Central CRM Ticket'}</span>
        </button>
      </form>
    </div>
  );
};
