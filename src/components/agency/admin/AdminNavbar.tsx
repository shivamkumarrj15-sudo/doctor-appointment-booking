import type { FC } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  ShieldCheck, 
  LifeBuoy, 
  CreditCard, 
  MessageSquareCheck, 
  Network, 
  Globe, 
  RotateCcw,
  AlertTriangle,
  Calendar
} from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';

export type AdminTab = 
  | 'overview' 
  | 'crm1_leads' 
  | 'appointments'
  | 'crm2_clients' 
  | 'crm3_team' 
  | 'support' 
  | 'billing' 
  | 'feedback' 
  | 'integrations';

interface AdminNavbarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onSwitchToPublic: () => void;
}

export const AdminNavbar: FC<AdminNavbarProps> = ({
  activeTab,
  onSelectTab,
  onSwitchToPublic,
}) => {
  const { leads, tickets, reviews, feedbackTasks, resetToDemoData } = useAgencyData();

  // Metrics for badges
  const staleLeadsCount = leads.filter((l) => l.isStale48h || l.isEscalated72h).length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'closed' && t.status !== 'resolved').length;
  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending_review').length;
  const pendingFeedbackCount = feedbackTasks.filter((t) => t.status === 'due').length;

  const tabs: { id: AdminTab; label: string; icon: any; badge?: number; badgeColor?: string }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { 
      id: 'crm1_leads', 
      label: 'CRM 1: Leads', 
      icon: Users, 
      badge: staleLeadsCount, 
      badgeColor: 'bg-rose-500 text-white' 
    },
    { id: 'appointments', label: 'Appointments & Calls', icon: Calendar },
    { id: 'crm2_clients', label: 'CRM 2: Active Clients', icon: Briefcase },
    { id: 'crm3_team', label: 'CRM 3: Team', icon: ShieldCheck },
    { 
      id: 'support', 
      label: 'Support Desk', 
      icon: LifeBuoy, 
      badge: openTicketsCount, 
      badgeColor: 'bg-blue-600 text-white' 
    },
    { id: 'billing', label: 'Billing & Invoices', icon: CreditCard },
    { 
      id: 'feedback', 
      label: '60-Day Care & Reviews', 
      icon: MessageSquareCheck, 
      badge: pendingReviewsCount + pendingFeedbackCount, 
      badgeColor: 'bg-amber-500 text-white' 
    },
    { id: 'integrations', label: 'Integrations Hub', icon: Network },
  ];

  const handleReset = () => {
    if (window.confirm('Reset all CRM, client, and ticket databases back to clean initial demo seed data?')) {
      resetToDemoData();
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      {/* Top Admin Status Bar */}
      <div className="px-4 py-2 border-b border-slate-800/80 bg-slate-950 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Single Source of Truth: Active Local Database</span>
          </div>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-slate-400 hidden sm:inline text-[11px]">
            Master Operations Desk • Shivam Web Agency (Sri Ganganagar)
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {staleLeadsCount > 0 && (
            <div className="flex items-center space-x-1 text-rose-400 font-semibold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              <span>{staleLeadsCount} Stale / Escalated Lead Alert</span>
            </div>
          )}

          <button
            onClick={handleReset}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center space-x-1 transition-colors"
            title="Reset database to realistic seed leads"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">Reset Demo Seed</span>
          </button>

          <button
            onClick={onSwitchToPublic}
            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-sm"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </button>
        </div>
      </div>

      {/* Main Admin Tab Navigation Bar */}
      <div className="px-4 sm:px-6">
        <div className="flex items-center space-x-1 overflow-x-auto py-2 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      tab.badgeColor || 'bg-slate-700 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
