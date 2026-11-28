import { useState } from 'react';
import type { FC } from 'react';
import { 
  Briefcase, 
  Search, 
  CreditCard, 
  Clock, 
  FileCheck, 
  UserCheck,
  FileSpreadsheet
} from 'lucide-react';
import type { Client } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { exportClientsToExcel } from '../../../utils/excelExport';

interface CRM2ClientsProps {
  onOpenPaymentModal: (client: Client) => void;
}

export const CRM2Clients: FC<CRM2ClientsProps> = ({ onOpenPaymentModal }) => {
  const { clients } = useAgencyData();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.service.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title & Filter Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                CRM 2: Active Retainer Clients & Contract Values
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Only authorized and converted leads appear here. Tracks agreed contract value, paid amount, remaining balance & 60-day care milestones.
            </p>
          </div>

          <button
            onClick={() => exportClientsToExcel(filteredClients)}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer font-bold text-xs"
            title="Download Active Clients directly to Microsoft Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export to Excel ({filteredClients.length})</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clients by Code, Business Name, Service..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Retainer Statuses</option>
            <option value="active">Active Retainer</option>
            <option value="in_progress">In Progress / Launching</option>
            <option value="onboarding">Onboarding</option>
            <option value="completed">Completed / Renewed</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Client Code & Name</th>
                <th className="py-3 px-4">Service & Retainer Plan</th>
                <th className="py-3 px-4">Agreed Value</th>
                <th className="py-3 px-4">Paid vs Balance</th>
                <th className="py-3 px-4">Account Lead & 60d Care</th>
                <th className="py-3 px-4 text-right">Billing Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No active clients matching filters.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Code & Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          {client.clientCode}
                        </span>
                        <span className="font-bold text-slate-900">{client.businessName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Contact: {client.name} • {client.phone}
                      </div>
                    </td>

                    {/* Service & Plan */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="font-semibold text-slate-800">{client.service}</div>
                      <div className="text-[11px] text-slate-500">Plan: {client.package}</div>
                      <div className="text-[10px] text-slate-400 flex items-center space-x-1">
                        <FileCheck className="w-3 h-3" />
                        <span>{client.filesCount} Creative Assets in Vault</span>
                      </div>
                    </td>

                    {/* Agreed Value */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">
                        ₹{client.agreedAmount.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[10px] text-slate-400">Commercial Contract</span>
                    </td>

                    {/* Paid vs Balance */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-emerald-700 font-bold">
                          Paid: ₹{client.paidAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {client.balanceAmount > 0 ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-[11px]">
                            Balance: ₹{client.balanceAmount.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                            Fully Cleared ✓
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Manager & 60d Care */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="flex items-center space-x-1.5 text-slate-700 font-medium">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{client.accountManager}</span>
                      </div>
                      <div className="text-[10px] text-amber-700 font-semibold flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>60d Care: {new Date(client.feedbackDueAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onOpenPaymentModal(client)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all inline-flex items-center space-x-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Record Payment</span>
                      </button>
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
