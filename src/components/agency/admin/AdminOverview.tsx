import type { FC } from 'react';
import { 
  Users, 
  Briefcase, 
  CreditCard, 
  LifeBuoy, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import type { AdminTab } from './AdminNavbar';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { CRMAnalyticsCharts } from './CRMAnalyticsCharts';

interface AdminOverviewProps {
  onNavigateTab: (tab: AdminTab) => void;
  onOpenCommercialModal: (lead: any) => void;
}

export const AdminOverview: FC<AdminOverviewProps> = ({
  onNavigateTab,
  onOpenCommercialModal,
}) => {
  const { leads, clients, tickets, payments, feedbackTasks, triggerZohoSync, zohoConfig } = useAgencyData();

  // Metrics calculation
  const totalLeads = leads.length;
  const whatsappLeads = leads.filter((l) => l.source === 'whatsapp').length;
  const emailLeads = leads.filter((l) => l.source === 'email_form').length;
  const pendingLeads = leads.filter((l) => l.status !== 'converted' && l.status !== 'rejected').length;
  const staleLeads = leads.filter((l) => l.isStale48h || l.isEscalated72h);

  const activeClients = clients.filter((c) => c.status === 'active' || c.status === 'in_progress').length;
  const totalAgreedRevenue = clients.reduce((acc, c) => acc + c.agreedAmount, 0);
  const totalCollectedRevenue = clients.reduce((acc, c) => acc + c.paidAmount, 0);
  const totalOutstandingBalance = clients.reduce((acc, c) => acc + c.balanceAmount, 0);

  const openTickets = tickets.filter((t) => t.status !== 'closed' && t.status !== 'resolved');
  const urgentTickets = openTickets.filter((t) => t.priority === 'urgent');

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Welcome & Sync Bar */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Executive Command Center • 3 Unified CRMs</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Agency Operations & Commercial Gate
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Real-time tracking of zero-friction WhatsApp/Email inbound leads, active retainer client accounts, support ticket SLAs, and commercial payment balances.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 space-y-3 min-w-[240px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-blue-200">Zoho CRM Sync:</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 uppercase">
              {zohoConfig.status.replace('_', ' ')}
            </span>
          </div>
          <div className="text-[11px] text-slate-300">
            Last Synced: <span className="font-mono">{zohoConfig.lastSyncedAt ? new Date(zohoConfig.lastSyncedAt).toLocaleTimeString() : 'Ready'}</span>
          </div>
          <button
            onClick={triggerZohoSync}
            className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-xs"
          >
            Trigger Manual Zoho Sync
          </button>
        </div>
      </div>

      {/* High-Level Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Inbound Leads */}
        <div 
          onClick={() => onNavigateTab('crm1_leads')}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CRM 1: Inbound Leads</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900">{totalLeads}</div>
            <div className="text-xs text-slate-500 mt-1 flex items-center space-x-2">
              <span className="text-emerald-600 font-semibold">{whatsappLeads} WhatsApp</span>
              <span>•</span>
              <span className="text-blue-600 font-semibold">{emailLeads} Email</span>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-blue-600 font-semibold">
            <span>{pendingLeads} Leads in Pipeline</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 2: Active Retainer Clients */}
        <div 
          onClick={() => onNavigateTab('crm2_clients')}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">CRM 2: Active Clients</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900">{activeClients}</div>
            <div className="text-xs text-slate-500 mt-1">
              Contracted Value: <strong className="text-slate-800">₹{totalAgreedRevenue.toLocaleString('en-IN')}</strong>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-indigo-600 font-semibold">
            <span>Manage Retainers</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 3: Revenue & Balances */}
        <div 
          onClick={() => onNavigateTab('billing')}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Revenue Collected</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-700">₹{totalCollectedRevenue.toLocaleString('en-IN')}</div>
            <div className="text-xs text-rose-600 mt-1 font-semibold">
              Pending Balance: ₹{totalOutstandingBalance.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-700 font-semibold">
            <span>{payments.length} Payments Logged</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* KPI 4: Support Desk */}
        <div 
          onClick={() => onNavigateTab('support')}
          className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Support Desk</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <LifeBuoy className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900">{openTickets.length}</div>
            <div className="text-xs text-slate-500 mt-1">
              Urgent Tickets: <strong className="text-rose-600 font-bold">{urgentTickets.length}</strong>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-rose-600 font-semibold">
            <span>20 Issue Categories Active</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts & Multi-Sheet Master Excel Export */}
      <CRMAnalyticsCharts />

      {/* Critical SLA Alerts & Commercial Action Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Urgent 48h / 72h Stale Leads Attention Box */}
        <div className="bg-white rounded-2xl border border-rose-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">48h Stale & 72h Escalated Leads</h3>
                <p className="text-xs text-slate-500">Requires immediate sales follow-up or commercial decision</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
              {staleLeads.length} Action Needed
            </span>
          </div>

          <div className="space-y-2.5">
            {staleLeads.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>All leads are being followed up on schedule! Zero stale alerts.</span>
              </div>
            ) : (
              staleLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl border border-rose-100 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-slate-900">{lead.enquiryId}</span>
                      <span className="font-semibold text-slate-800">{lead.name}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-800 uppercase">
                        {lead.isEscalated72h ? '>72h Escalated' : '>48h Stale'}
                      </span>
                    </div>
                    <div className="text-slate-500">
                      Service: <strong className="text-slate-700">{lead.service}</strong> • Budget: {lead.statedBudget || 'N/A'}
                    </div>
                  </div>

                  <button
                    onClick={() => onOpenCommercialModal(lead)}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors shrink-0"
                  >
                    Review & Quote
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 60-Day Customer Care & Review Moderation Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">60-Day Retention Checkups</h3>
                <p className="text-xs text-slate-500">Automated post-activation satisfaction tasks</p>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab('feedback')}
              className="text-xs font-bold text-amber-700 hover:underline"
            >
              View All ({feedbackTasks.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {feedbackTasks.slice(0, 3).map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800">{task.clientName}</div>
                  <div className="text-slate-500 text-[11px]">
                    Account Lead: {task.accountManager} • Phone: {task.phoneOrWhatsApp}
                  </div>
                  <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
                    Due Date: {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  task.status === 'due' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
