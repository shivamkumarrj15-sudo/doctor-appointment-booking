import { useState } from 'react';
import type { FC } from 'react';
import { 
  LifeBuoy, 
  Search, 
  Clock, 
  MessageSquare, 
  Mail, 
  UserCheck,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import type { SupportTicket, TicketStatus } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { exportTicketsToExcel } from '../../../utils/excelExport';

export const SupportDesk: FC = () => {
  const { tickets, updateTicketStatus } = useAgencyData();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [resolutionText, setResolutionText] = useState('');

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.contactValue.includes(searchQuery);

    const isTicketResolved = t.status === 'resolved' || t.status === 'closed';
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'resolved'
        ? isTicketResolved
        : statusFilter === 'unresolved'
        ? !isTicketResolved
        : t.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleResolve = (ticketId: string) => {
    updateTicketStatus(ticketId, 'resolved', resolutionText.trim() || 'Resolved by support engineer.');
    setActiveTicket(null);
    setResolutionText('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Filter */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                <LifeBuoy className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Support Desk & 20-Category Ticket Queue
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Manage client issues, ad disapprovals, website downtime, and SLA resolution notes.
            </p>
          </div>

          <button
            onClick={() => exportTicketsToExcel(filteredTickets)}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer font-bold text-xs"
            title="Download Support Tickets to Microsoft Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Tickets to Excel ({filteredTickets.length})</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Ticket ID, Customer, Category, Problem..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto col-span-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All ({tickets.length})
            </button>
            <button
              onClick={() => setStatusFilter('unresolved')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'unresolved'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
              }`}
            >
              ⚠️ NOT SOLVED / Pending ({tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed').length})
            </button>
            <button
              onClick={() => setStatusFilter('resolved')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === 'resolved'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              ✓ SOLVED ({tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length})
            </button>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Ticket ID / Date</th>
                <th className="py-3 px-4">Customer & Contact</th>
                <th className="py-3 px-4">Issue Category & Details</th>
                <th className="py-3 px-4">Priority & Assigned</th>
                <th className="py-3 px-4">Ticket Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No support tickets matching filters.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* ID */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">{ticket.ticketId}</div>
                      <div className="text-[10px] text-slate-400 flex items-center space-x-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="font-bold text-slate-800">{ticket.customerName}</div>
                      <div className="flex items-center space-x-1 text-[11px] text-slate-500">
                        {ticket.contactMethod === 'whatsapp' ? (
                          <MessageSquare className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Mail className="w-3 h-3 text-blue-600" />
                        )}
                        <span className="font-mono">{ticket.contactValue}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 capitalize">
                        {ticket.customerType.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Category & Description */}
                    <td className="py-3.5 px-4 space-y-1 max-w-xs">
                      <div className="font-bold text-rose-700 text-xs">
                        {ticket.categoryLabel}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {ticket.description}
                      </p>
                      {ticket.resolutionNotes && (
                        <div className="text-[10px] text-emerald-700 bg-emerald-50 p-1.5 rounded border border-emerald-200 mt-1">
                          <strong>Resolution:</strong> {ticket.resolutionNotes}
                        </div>
                      )}
                    </td>

                    {/* Priority & Agent */}
                    <td className="py-3.5 px-4 space-y-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase inline-block ${
                        ticket.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : ticket.priority === 'high'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {ticket.priority}
                      </span>
                      <div className="text-[11px] text-slate-600 flex items-center space-x-1">
                        <UserCheck className="w-3 h-3 text-blue-500" />
                        <span>{ticket.assignedAgent || 'Unassigned'}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 space-y-1.5">
                      {ticket.status === 'resolved' || ticket.status === 'closed' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] inline-flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>SOLVED (हल हो गया)</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px] inline-flex items-center space-x-1">
                          <span>⚠️ NOT SOLVED</span>
                        </span>
                      )}
                      <div>
                        <select
                          value={ticket.status}
                          onChange={(e) => updateTicketStatus(ticket.id, e.target.value as TicketStatus)}
                          className="px-2 py-0.5 rounded-lg text-[11px] font-semibold border border-slate-200 bg-white focus:outline-none"
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="waiting_for_customer">Waiting on Client</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      {ticket.status !== 'resolved' && ticket.status !== 'closed' ? (
                        <button
                          onClick={() => setActiveTicket(ticket)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-bold text-xs flex items-center justify-end space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolution Notes Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                Resolve Ticket: {activeTicket.ticketId}
              </h3>
              <button
                onClick={() => setActiveTicket(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600">
              Customer: <strong>{activeTicket.customerName}</strong> • {activeTicket.categoryLabel}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Resolution Notes / Action Taken
              </label>
              <textarea
                rows={3}
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                placeholder="e.g. Cleared cached SSL certificate on cloudflare, ads resumed impressions after adjusting audience age filter..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setActiveTicket(null)}
                className="px-3 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleResolve(activeTicket.id)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Confirm Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
