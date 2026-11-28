import { useState } from 'react';
import type { FC } from 'react';
import { 
  Users, 
  Search, 
  MessageSquare, 
  Mail, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';
import type { Lead, LeadStatus } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { exportLeadsToExcel } from '../../../utils/excelExport';

interface CRM1LeadsProps {
  onOpenCommercialModal: (lead: Lead) => void;
}

export const CRM1Leads: FC<CRM1LeadsProps> = ({ onOpenCommercialModal }) => {
  const { leads, updateLeadStatus } = useAgencyData();

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.enquiryId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.phone && lead.phone.includes(searchQuery)) ||
      (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (lead.notes && lead.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSource = sourceFilter === 'all' || lead.source === sourceFilter;
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;

    return matchesSearch && matchesSource && matchesStatus;
  });

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'contact_intent':
      case 'message_received':
      case 'contacted':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'proposal_sent':
      case 'negotiation':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'converted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected':
      case 'no_response':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title & Filter Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                CRM 1: Inbound Leads Pipeline & Commercial Gate
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Captures zero-friction WhatsApp clicks and Email proposal forms. Convert approved leads to CRM 2 active clients.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <button
              onClick={() => exportLeadsToExcel(filteredLeads)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer font-bold"
              title="Download Leads directly to Microsoft Excel / CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export to Excel ({filteredLeads.length})</span>
            </button>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center space-x-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp Inbound</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-600" />
              <span>Email Inbound</span>
            </span>
          </div>
        </div>

        {/* Search & Select Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, Name, Service, Phone..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sources (WhatsApp & Email)</option>
            <option value="whatsapp">WhatsApp Direct Inbound</option>
            <option value="email_form">Email Proposal Form</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Lead Statuses</option>
            <option value="new">New Inbound</option>
            <option value="contacted">Contacted</option>
            <option value="proposal_sent">Proposal Sent</option>
            <option value="negotiation">In Negotiation</option>
            <option value="converted">Converted to Client</option>
            <option value="rejected">Rejected / Disqualified</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Enquiry ID / Date</th>
                <th className="py-3 px-4">Lead Name / Source</th>
                <th className="py-3 px-4">Contact Details</th>
                <th className="py-3 px-4">Requested Service & Plan</th>
                <th className="py-3 px-4">Status & SLAs</th>
                <th className="py-3 px-4 text-right">Commercial Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No leads matching current search filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* ID & Date */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">{lead.enquiryId}</div>
                      <div className="text-[10px] text-slate-400 flex items-center space-x-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* Name & Source */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-800 text-sm">
                          {lead.name === 'Unknown' ? (
                            <span className="italic text-slate-400">Anonymous / Unknown</span>
                          ) : (
                            lead.name
                          )}
                        </span>
                      </div>
                      <div className="mt-1">
                        {lead.source === 'whatsapp' ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                            <MessageSquare className="w-3 h-3 text-emerald-600" />
                            <span>WhatsApp Inbound</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800">
                            <Mail className="w-3 h-3 text-blue-600" />
                            <span>Email Form</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Contact Details */}
                    <td className="py-3.5 px-4 space-y-0.5">
                      {lead.phone ? (
                        <div className="font-mono text-slate-700 font-semibold">{lead.phone}</div>
                      ) : (
                        <div className="text-slate-400 italic text-[11px]">Direct WhatsApp Session</div>
                      )}
                      {lead.email && (
                        <div className="text-slate-500 text-[11px] truncate max-w-[160px]">{lead.email}</div>
                      )}
                    </td>

                    {/* Service & Budget */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="font-semibold text-slate-800">{lead.service}</div>
                      <div className="text-[11px] text-slate-500">
                        Plan: {lead.package || 'Custom'}
                      </div>
                      {lead.statedBudget && (
                        <div className="text-[10px] font-bold text-emerald-700">
                          Budget: {lead.statedBudget}
                        </div>
                      )}
                    </td>

                    {/* Status & Alerts */}
                    <td className="py-3.5 px-4 space-y-1.5">
                      <div className="flex items-center space-x-1.5">
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${getStatusBadge(
                            lead.status
                          )} focus:outline-none`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="proposal_sent">Proposal Sent</option>
                          <option value="negotiation">Negotiation</option>
                          <option value="converted">Converted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>

                      {lead.isEscalated72h && (
                        <div className="inline-flex items-center space-x-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          <span>&gt;72h Escalated</span>
                        </div>
                      )}
                      {lead.isStale48h && !lead.isEscalated72h && (
                        <div className="inline-flex items-center space-x-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>&gt;48h Stale</span>
                        </div>
                      )}
                    </td>

                    {/* Commercial Action */}
                    <td className="py-3.5 px-4 text-right">
                      {lead.status === 'converted' ? (
                        <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>In CRM 2</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => onOpenCommercialModal(lead)}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs hover:shadow transition-all inline-flex items-center space-x-1.5"
                          title="Review commercials and convert this lead to an active client"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Review & Convert</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
