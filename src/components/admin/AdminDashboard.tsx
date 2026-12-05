import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Clock,
  Database,
  Download,
  Globe,
  HardDrive,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  Moon,
  PlugZap,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sun,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePortalTheme } from '../../lib/portalTheme';
import { supabase } from '../../lib/supabaseClient';
import {
  adminRequestTicketUpdate,
  fetchSiteAnalyticsSummary,
  getSlaSettings,
  getStaffSessionState,
  inviteStaffMember,
  listAdsAdmin,
  listAllReviewsAdmin,
  listCustomers,
  listFollowUps,
  listIntegrations,
  listOutboundJobs,
  listStaffProfiles,
  listTickets,
  listWebhookEvents,
  signOutStaff,
  subscribeToCrmRealtime,
  triggerSlaCheckNow,
  updateStaffMemberRoleOrActive,
} from '../../services/crmService';
import type { StaffSessionState } from '../../services/crmService';
import type {
  AppRole,
  ClientReview,
  CustomerRecord,
  FollowUpRecord,
  IntegrationStatusRecord,
  OutboundJobRecord,
  SlaSettingsRecord,
  StaffProfile,
  TicketPriority,
  TicketRecord,
  TicketStatus,
  WebsiteAd,
  WebhookEventRecord,
} from '../../types/platform';
import { exportNormalizedCrmWorkbook } from '../../utils/excelExport';
import { AuthGateCard } from '../crm/AuthGateCard';
import { CustomerProfileDrawer } from '../crm/CustomerProfileDrawer';
import { FollowUpManagerPanel } from '../crm/FollowUpManagerPanel';
import { NewManualTicketModal } from '../crm/NewManualTicketModal';
import { TicketWorkspacePanels } from '../crm/TicketWorkspacePanels';
import { AdminGrowthPanels } from './AdminGrowthPanels';
import {
  AdminIntegrationsPanel,
  AdminMigrationPanel,
  AdminSlaSettingsPanel,
} from './AdminOpsPanels';

type AdminSection =
  | 'overview'
  | 'tickets'
  | 'customers'
  | 'follow_ups'
  | 'team'
  | 'sla'
  | 'integrations'
  | 'migration'
  | 'ads'
  | 'reviews'
  | 'seo'
  | 'dns';

export const AdminDashboard: FC = () => {
  const { isLight, toggleTheme } = usePortalTheme();
  const [session, setSession] = useState<StaffSessionState>({
    configured: false,
    authenticated: false,
    profile: null,
  });
  const [sessionLoading, setSessionLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const s = await getStaffSessionState();
    setSession(s);
    setSessionLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void getStaffSessionState().then((s) => {
      if (!active) return;
      setSession(s);
      setSessionLoading(false);
    });
    if (!supabase) return () => { active = false; };
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void getStaffSessionState().then((s) => {
        if (active) {
          setSession(s);
          setSessionLoading(false);
        }
      });
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!session.configured || !session.authenticated || !session.profile || session.profile.role !== 'ADMIN') {
    return (
      <div className={isLight ? 'portal-theme-light' : ''}>
        <AuthGateCard
          portalTitle="Predator Admin Control Center"
          portalSubtitle="Authorized ADMIN authentication required via Supabase Auth"
          requireAdminRole
          session={session}
          loading={sessionLoading}
          onAuthenticated={() => void refreshSession()}
        />
      </div>
    );
  }

  return (
    <AuthenticatedAdminWorkspace
      activeAdmin={session.profile}
      isLight={isLight}
      toggleTheme={toggleTheme}
      onSignedOut={() => void refreshSession()}
    />
  );
};

const AuthenticatedAdminWorkspace: FC<{
  activeAdmin: StaffProfile;
  isLight: boolean;
  toggleTheme: () => void;
  onSignedOut: () => void;
}> = ({ activeAdmin, isLight, toggleTheme, onSignedOut }) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [todayStartMs] = useState<number>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  });

  // Central DB Collections
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [followUps, setFollowUps] = useState<FollowUpRecord[]>([]);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [slaSettings, setSlaSettings] = useState<SlaSettingsRecord | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationStatusRecord[]>([]);
  const [outboundJobs, setOutboundJobs] = useState<OutboundJobRecord[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<WebhookEventRecord[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [ads, setAds] = useState<WebsiteAd[]>([]);
  const [analyticsSummary, setAnalyticsSummary] = useState({ visits: 0, avgDwellSec: 0 });

  // Ticket Workspace Filters
  const [ticketView, setTicketView] = useState<'all' | 'inbox' | 'unassigned' | 'complaints' | 'incomplete' | 'overdue'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'ALL'>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  // Drawers & Modals
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);
  const [newTicketOpen, setNewTicketOpen] = useState(false);

  // Team invite form
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AppRole>('SUPPORT_AGENT');
  const [invitePassword, setInvitePassword] = useState('');
  const [teamMsg, setTeamMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const [
          custs,
          tickRes,
          fus,
          staff,
          sla,
          ints,
          jobs,
          whs,
          revs,
          adList,
          siteStats,
        ] = await Promise.all([
          listCustomers(customerSearch),
          listTickets({
            view: ticketView,
            search: searchQuery,
            status: statusFilter,
            priority: priorityFilter,
            assigneeId: assigneeFilter,
            sort: sortOrder,
            limit: pageSize,
            offset: (page - 1) * pageSize,
          }),
          listFollowUps('all', activeAdmin.id),
          listStaffProfiles(),
          getSlaSettings(),
          listIntegrations(),
          listOutboundJobs(),
          listWebhookEvents(),
          listAllReviewsAdmin(),
          listAdsAdmin(),
          fetchSiteAnalyticsSummary(),
        ]);

        if (!active) return;
        setCustomers(custs);
        setTickets(tickRes.tickets);
        setTotalTickets(tickRes.total);
        setFollowUps(fus);
        setStaffList(staff);
        setSlaSettings(sla);
        setIntegrations(ints);
        setOutboundJobs(jobs);
        setWebhookEvents(whs);
        setReviews(revs);
        setAds(adList);
        setAnalyticsSummary(siteStats);
        setLoadError('');

        if (!selectedTicketId && tickRes.tickets.length > 0) {
          setSelectedTicketId(tickRes.tickets[0].id);
        }
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Failed loading Admin CRM data.');
        }
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [
    activeAdmin.id,
    assigneeFilter,
    customerSearch,
    page,
    priorityFilter,
    refreshSignal,
    searchQuery,
    selectedTicketId,
    sortOrder,
    statusFilter,
    ticketView,
  ]);

  useEffect(() => {
    return subscribeToCrmRealtime(() => setRefreshSignal((s) => s + 1));
  }, []);

  // Real DB-driven Metrics (PART 13)
  const metrics = useMemo(() => {
    const newInquiries = tickets.filter((t) => t.status === 'NEW').length;
    const unassigned = tickets.filter(
      (t) => !t.assigned_to && !['RESOLVED', 'CLOSED'].includes(t.status)
    ).length;
    const pendingResponses = tickets.filter(
      (t) => !t.first_human_response_at && !['RESOLVED', 'CLOSED'].includes(t.status)
    ).length;
    const incomplete = tickets.filter((t) => t.completeness_status === 'INCOMPLETE').length;
    const overdue = tickets.filter(
      (t) => t.is_overdue && !['RESOLVED', 'CLOSED'].includes(t.status)
    ).length;
    const openComplaints = tickets.filter(
      (t) => t.is_complaint && !['RESOLVED', 'CLOSED'].includes(t.status)
    ).length;
    const resolved = tickets.filter((t) =>
      ['RESOLVED', 'CLOSED'].includes(t.status)
    ).length;
    const todayEnd = todayStartMs + 24 * 60 * 60 * 1000;
    const followUpsDueToday = followUps.filter((f) => {
      const ms = new Date(f.scheduled_at).getTime();
      return f.status === 'PENDING' && ms >= todayStartMs && ms < todayEnd;
    }).length;
    const failedJobs = outboundJobs.filter(
      (j) => j.status === 'FAILED' || j.status === 'BOUNCED' || j.status === 'DEAD_LETTER'
    ).length;

    return {
      newInquiries,
      unassigned,
      pendingResponses,
      incomplete,
      overdue,
      openComplaints,
      resolved,
      followUpsDueToday,
      failedJobs,
    };
  }, [followUps, outboundJobs, tickets, todayStartMs]);

  const supportEmailInt = integrations.find((i) => i.integration_key === 'support_email');
  const waInt = integrations.find((i) => i.integration_key === 'whatsapp_business');

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      brand: 'Predator Digital Systems',
      customers,
      tickets,
      followUps,
      outboundJobs,
      webhookEvents,
      reviews,
      slaSettings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `predator-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInviteStaff = async (e: FormEvent) => {
    e.preventDefault();
    setTeamMsg(null);
    const res = await inviteStaffMember({
      fullName: inviteName,
      email: inviteEmail,
      role: inviteRole,
      password: invitePassword.trim() || undefined,
    });
    if (!res.ok || !res.data?.ok) {
      setTeamMsg({ ok: false, text: res.error || res.data?.error || 'Failed adding staff user.' });
    } else {
      setTeamMsg({
        ok: true,
        text: `Staff account ready for ${inviteEmail} (${inviteRole}).`,
      });
      setInviteName('');
      setInviteEmail('');
      setInvitePassword('');
      setRefreshSignal((s) => s + 1);
    }
  };

  const navGroups: Array<{
    id: 'overview' | 'crm' | 'ads' | 'team_ops' | 'growth' | 'system';
    label: string;
    primarySection: AdminSection;
    sections: AdminSection[];
    icon: FC<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      primarySection: 'overview',
      sections: ['overview'],
      icon: LayoutDashboard,
      badge: metrics.overdue || undefined,
    },
    {
      id: 'crm',
      label: 'Inquiries & Customers',
      primarySection: 'tickets',
      sections: ['tickets', 'customers', 'follow_ups'],
      icon: Layers,
      badge: metrics.incomplete + metrics.followUpsDueToday || undefined,
    },
    {
      id: 'ads',
      label: 'Ads & Video Studio',
      primarySection: 'ads',
      sections: ['ads'],
      icon: Megaphone,
      badge: ads.filter((a) => a.active).length || undefined,
    },
    {
      id: 'team_ops',
      label: 'Team & SLA Timings',
      primarySection: 'team',
      sections: ['team', 'sla'],
      icon: Users,
      badge: staffList.length || undefined,
    },
    {
      id: 'growth',
      label: 'Reviews & SEO',
      primarySection: 'reviews',
      sections: ['reviews', 'seo'],
      icon: BarChart3,
      badge: reviews.length || undefined,
    },
    {
      id: 'system',
      label: 'Integrations & Backup',
      primarySection: 'integrations',
      sections: ['integrations', 'migration', 'dns'],
      icon: PlugZap,
      badge: metrics.failedJobs || undefined,
    },
  ];

  const subTabGroups: Array<{
    sections: AdminSection[];
    tabs: Array<{
      id: AdminSection;
      label: string;
      icon: FC<{ className?: string }>;
      badge?: number;
    }>;
  }> = [
    {
      sections: ['tickets', 'customers', 'follow_ups'],
      tabs: [
        { id: 'tickets', label: 'Ticket & Review Queue', icon: Layers, badge: metrics.incomplete || undefined },
        { id: 'customers', label: 'Customer Profiles', icon: Users, badge: customers.length || undefined },
        { id: 'follow_ups', label: 'Follow-Ups', icon: CalendarClock, badge: metrics.followUpsDueToday || undefined },
      ],
    },
    {
      sections: ['team', 'sla'],
      tabs: [
        { id: 'team', label: 'Team & Performance', icon: UserPlus, badge: staffList.length || undefined },
        { id: 'sla', label: 'SLA & Escalation', icon: Clock },
      ],
    },
    {
      sections: ['reviews', 'seo'],
      tabs: [
        { id: 'reviews', label: 'Reviews', icon: BarChart3, badge: reviews.length || undefined },
        { id: 'seo', label: 'Real SEO Topics', icon: Search },
      ],
    },
    {
      sections: ['integrations', 'migration', 'dns'],
      tabs: [
        { id: 'integrations', label: 'Integrations & Jobs', icon: PlugZap, badge: metrics.failedJobs || undefined },
        { id: 'migration', label: 'Backup & Migration', icon: HardDrive },
        { id: 'dns', label: 'Domains & DNS', icon: Globe },
      ],
    },
  ];

  const activeSubGroup = subTabGroups.find((g) => g.sections.includes(section));

  const overdueTickets = tickets.filter(
    (t) => t.is_overdue && !['RESOLVED', 'CLOSED'].includes(t.status)
  );
  const incompleteTickets = tickets.filter((t) => t.completeness_status === 'INCOMPLETE');

  return (
    <div className={`min-h-screen bg-[#070B12] text-white flex flex-col text-xs ${isLight ? 'portal-theme-light' : ''}`}>
      <header className="sticky top-0 z-30 bg-[#0A0F1A]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <img src="./brand-mark.svg" alt="Predator" className="w-7 h-7 rounded-md" />
            <div>
              <div className="text-sm font-black text-white">Predator · Admin CRM Control Center</div>
              <div className="text-[11px] font-mono text-zinc-400">
                {activeAdmin.full_name} ({activeAdmin.email}) · Central PostgreSQL Authority
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNewTicketOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Ticket</span>
            </button>

            <button
              type="button"
              onClick={() =>
                exportNormalizedCrmWorkbook({
                  brandName: 'Predator',
                  customers,
                  tickets,
                  followUps,
                  reviews,
                  outboundJobs,
                })
              }
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-white font-bold inline-flex items-center space-x-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel (.xls)</span>
            </button>

            <button
              type="button"
              onClick={() => void triggerSlaCheckNow().then(() => setRefreshSignal((s) => s + 1))}
              className="px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/35 text-amber-300 font-bold inline-flex items-center space-x-1 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Check SLA Now</span>
            </button>

            <button
              type="button"
              onClick={() => setRefreshSignal((s) => s + 1)}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 inline-flex items-center space-x-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 font-bold inline-flex items-center space-x-1 cursor-pointer"
            >
              {isLight ? (
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>{isLight ? 'Dark' : 'Light'}</span>
            </button>

            <a
              href="./contact.html"
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 font-bold"
            >
              Support Desk
            </a>

            <button
              type="button"
              onClick={() => void signOutStaff().then(onSignedOut)}
              className="px-2.5 py-1.5 rounded-lg bg-[#101624] border border-white/12 text-zinc-300 hover:text-white inline-flex items-center space-x-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Simplified 6-Group Sidebar Navigation */}
        <aside className="lg:col-span-2 space-y-3 lg:sticky lg:top-20">
          <div className="rounded-2xl bg-[#101624] border border-white/12 p-2 space-y-1">
            {navGroups.map((group) => {
              const Icon = group.icon;
              const active = group.sections.includes(section);
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    if (!group.sections.includes(section)) {
                      setSection(group.primarySection);
                    }
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="inline-flex items-center space-x-2">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-black' : 'text-emerald-400'}`} />
                    <span>{group.label}</span>
                  </span>
                  {typeof group.badge === 'number' && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                        active
                          ? 'bg-black text-white'
                          : group.id === 'overview' && metrics.overdue > 0
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-400 text-zinc-950 font-black'
                      }`}
                    >
                      {group.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#101624] border border-white/10 p-3.5 space-y-1 text-[11px] text-zinc-400">
            <div className="font-bold text-white flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Site Activity (DB)</span>
            </div>
            <div>Tracked Visits: <strong className="text-white">{analyticsSummary.visits}</strong></div>
            <div>Avg Dwell: <strong className="text-emerald-400">{analyticsSummary.avgDwellSec}s</strong></div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-10 space-y-5">
          {activeSubGroup && (
            <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#101624] border border-white/12">
              {activeSubGroup.tabs.map((tab) => {
                const TabIcon = tab.icon;
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSection(tab.id)}
                    className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center space-x-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {typeof tab.badge === 'number' && (
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                          active ? 'bg-zinc-950 text-white' : 'bg-white/15 text-white'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {loadError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{loadError}</span>
            </div>
          )}

          {/* 1. EXECUTIVE OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-white">Central CRM Executive Overview</h1>
                <p className="text-zinc-400 mt-0.5">
                  100% PostgreSQL-backed real metrics across customers, tickets, SLAs, follow-ups, and outbox queues.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Total Customers</div>
                  <div className="text-2xl font-black text-white mt-1">{customers.length}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Total Tickets / Leads</div>
                  <div className="text-2xl font-black text-white mt-1">{totalTickets}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">New Inquiries</div>
                  <div className="text-2xl font-black text-sky-400 mt-1">{metrics.newInquiries}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Unassigned</div>
                  <div className="text-2xl font-black text-amber-300 mt-1">{metrics.unassigned}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Pending Human Reply</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">{metrics.pendingResponses}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-amber-400/35">
                  <div className="text-amber-300 font-bold">Incomplete Review</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">{metrics.incomplete}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-rose-500/45">
                  <div className="text-rose-300 font-bold">OVERDUE (4h+)</div>
                  <div className="text-2xl font-black text-rose-400 mt-1">{metrics.overdue}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Open Complaints</div>
                  <div className="text-2xl font-black text-rose-300 mt-1">{metrics.openComplaints}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Resolved Cases</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{metrics.resolved}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Follow-Ups Due Today</div>
                  <div className="text-2xl font-black text-sky-300 mt-1">{metrics.followUpsDueToday}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                  <div className="text-zinc-400">Failed Jobs</div>
                  <div className={`text-2xl font-black mt-1 ${metrics.failedJobs > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {metrics.failedJobs}
                  </div>
                </div>
              </div>

              {/* Overdue SLA Escalations Watchlist */}
              <div className="rounded-2xl bg-[#101624] border border-rose-500/35 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-rose-300 flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Overdue SLA Escalations ({overdueTickets.length})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketView('overdue');
                      setSection('tickets');
                    }}
                    className="text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    Manage Overdue Queue →
                  </button>
                </div>
                {overdueTickets.length === 0 ? (
                  <p className="text-zinc-400">No active 4h+ SLA overdue escalations.</p>
                ) : (
                  <div className="space-y-2">
                    {overdueTickets.slice(0, 6).map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-[#191014] border border-rose-500/35 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-mono text-rose-300 font-bold mr-2">{t.ticket_number}</span>
                          <span className="font-bold text-white mr-2">{t.customer?.full_name}</span>
                          <span className="text-zinc-400">{t.subject}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTicketId(t.id);
                            setSection('tickets');
                          }}
                          className="px-3 py-1 rounded-lg bg-rose-500 text-white font-black cursor-pointer"
                        >
                          Inspect Now
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Incomplete Cases Watchlist (Never Disappears Until Complete!) */}
              <div className="rounded-2xl bg-[#101624] border border-amber-500/35 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-amber-300 flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Admin Review Queue — Incomplete Submissions ({incompleteTickets.length})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketView('incomplete');
                      setSection('tickets');
                    }}
                    className="text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    Open Review Queue →
                  </button>
                </div>

                {incompleteTickets.length === 0 ? (
                  <p className="text-zinc-400">All open tickets have complete support accountability details.</p>
                ) : (
                  <div className="space-y-2">
                    {incompleteTickets.slice(0, 6).map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-[#0B101B] border border-amber-500/30 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div>
                            <span className="font-mono text-emerald-400 mr-2">{t.ticket_number}</span>
                            <span className="font-bold text-white mr-2">{t.customer?.full_name}</span>
                            <span className="text-amber-300">
                              Missing: {t.missing_fields.join(', ')}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            Assigned: {t.assignee?.full_name || 'UNASSIGNED'} · Status: {t.status}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void adminRequestTicketUpdate(
                                t.id,
                                `Please fill missing fields: ${t.missing_fields.join(', ')}`
                              ).then(() => setRefreshSignal((s) => s + 1))
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-400 text-zinc-950 font-black cursor-pointer"
                          >
                            {t.admin_review_requested ? 'Update Requested ✓' : 'Request Update'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTicketId(t.id);
                              setSection('tickets');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold cursor-pointer"
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. TICKET MANAGEMENT & REVIEW QUEUE */}
          {section === 'tickets' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'All Tickets'],
                    ['inbox', 'Open Inbox'],
                    ['incomplete', `Admin Review / Incomplete (${metrics.incomplete})`],
                    ['overdue', `Overdue (${metrics.overdue})`],
                    ['unassigned', `Unassigned (${metrics.unassigned})`],
                    ['complaints', `Complaints (${metrics.openComplaints})`],
                  ] as const
                ).map(([vid, lbl]) => (
                  <button
                    key={vid}
                    type="button"
                    onClick={() => {
                      setTicketView(vid);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                      ticketView === vid
                        ? 'bg-white text-black'
                        : 'bg-[#101624] text-zinc-300 border border-white/10'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <TicketWorkspacePanels
                tickets={tickets}
                totalTickets={totalTickets}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
                currentUser={activeAdmin}
                staffList={staffList}
                emailConnected={Boolean(supportEmailInt?.connected)}
                emailProviderLabel={supportEmailInt?.provider_name || 'Not Connected'}
                whatsappConnected={Boolean(waInt?.connected)}
                searchQuery={searchQuery}
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setPage(1);
                }}
                statusFilter={statusFilter}
                onStatusFilterChange={(s) => {
                  setStatusFilter(s);
                  setPage(1);
                }}
                priorityFilter={priorityFilter}
                onPriorityFilterChange={(p) => {
                  setPriorityFilter(p);
                  setPage(1);
                }}
                assigneeFilter={assigneeFilter}
                onAssigneeFilterChange={(a) => {
                  setAssigneeFilter(a);
                  setPage(1);
                }}
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onOpenCustomerProfile={setActiveCustomerId}
                onTicketMutated={() => setRefreshSignal((s) => s + 1)}
                refreshSignal={refreshSignal}
              />
            </div>
          )}

          {/* 3. CUSTOMER DIRECTORY & MASTER PROFILES */}
          {section === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-white">Customer Management ({customers.length})</h2>
                  <p className="text-zinc-400">
                    Click any customer to view full communication history across website, email, WhatsApp, phone, notes &amp; follow-ups.
                  </p>
                </div>
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search reference, name, email, phone..."
                  className="px-3.5 py-2 rounded-xl bg-[#101624] border border-white/12 text-white w-72"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {customers.map((c) => {
                  const cTickets = tickets.filter((t) => t.customer_id === c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveCustomerId(c.id)}
                      className="text-left p-4 rounded-2xl bg-[#101624] hover:bg-white/[0.04] border border-white/12 space-y-1.5 cursor-pointer"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[10px] text-emerald-400">
                          {c.customer_reference}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/8 text-[10px]">
                          {cTickets.length} tickets
                        </span>
                      </div>
                      <div className="font-black text-sm text-white">{c.full_name}</div>
                      <div className="font-mono text-zinc-400 truncate">
                        {c.email || c.phone || 'No contact info'}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Last Contact: {new Date(c.last_contact_at).toLocaleString()}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. FOLLOW-UPS */}
          {section === 'follow_ups' && (
            <FollowUpManagerPanel
              currentUserId={activeAdmin.id}
              onOpenTicket={(tid) => {
                setSelectedTicketId(tid);
                setSection('tickets');
              }}
              refreshSignal={refreshSignal}
            />
          )}

          {/* 5. TEAM MANAGEMENT & PERFORMANCE METRICS */}
          {section === 'team' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-white">Team Accounts &amp; Real Performance Metrics</h2>
                <p className="text-zinc-400">
                  Manage staff roles (ADMIN, SUPPORT_MANAGER, SUPPORT_AGENT) and monitor genuine resolution/SLA stats from PostgreSQL.
                </p>
              </div>

              <form
                onSubmit={handleInviteStaff}
                className="rounded-2xl bg-[#101624] border border-white/12 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
              >
                <div>
                  <label className="block text-zinc-400 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Agent Name"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="agent@predator.qzz.io"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as AppRole)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  >
                    <option value="SUPPORT_AGENT">SUPPORT_AGENT</option>
                    <option value="SUPPORT_MANAGER">SUPPORT_MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Password (opt. if invite)</label>
                  <input
                    type="password"
                    value={invitePassword}
                    onChange={(e) => setInvitePassword(e.target.value)}
                    placeholder="Min 8 chars or leave blank"
                    className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black cursor-pointer"
                >
                  Add / Invite User
                </button>
              </form>

              {teamMsg && (
                <div
                  className={`p-3 rounded-xl border ${
                    teamMsg.ok
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
                  }`}
                >
                  {teamMsg.text}
                </div>
              )}

              <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Role</th>
                      <th className="py-2 pr-3">Assigned</th>
                      <th className="py-2 pr-3">Open</th>
                      <th className="py-2 pr-3">Pending</th>
                      <th className="py-2 pr-3">Overdue</th>
                      <th className="py-2 pr-3">Resolved</th>
                      <th className="py-2 pr-3">Avg Reply</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((member) => {
                      const assigned = tickets.filter((t) => t.assigned_to === member.id);
                      const open = assigned.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status));
                      const pending = open.filter((t) => !t.first_human_response_at);
                      const overdue = open.filter((t) => t.is_overdue);
                      const resolved = assigned.filter((t) => ['RESOLVED', 'CLOSED'].includes(t.status));
                      const replied = assigned.filter((t) => t.first_human_response_at);
                      const avgMin = replied.length
                        ? Math.round(
                            replied.reduce(
                              (sum, t) =>
                                sum +
                                Math.max(
                                  0,
                                  (new Date(t.first_human_response_at!).getTime() -
                                    new Date(t.created_at).getTime()) /
                                    60_000
                                ),
                              0
                            ) / replied.length
                          )
                        : 0;

                      return (
                        <tr key={member.id} className="border-b border-white/6">
                          <td className="py-2.5 pr-3 font-bold text-white">{member.full_name}</td>
                          <td className="py-2.5 pr-3 font-mono text-zinc-300">{member.email}</td>
                          <td className="py-2.5 pr-3">
                            <select
                              value={member.role}
                              disabled={member.id === activeAdmin.id}
                              onChange={(e) =>
                                void updateStaffMemberRoleOrActive(member.id, {
                                  role: e.target.value as AppRole,
                                }).then(() => setRefreshSignal((s) => s + 1))
                              }
                              className="px-2 py-1 rounded bg-[#0B101B] border border-white/10 text-emerald-300 font-mono"
                            >
                              <option value="ADMIN">ADMIN</option>
                              <option value="SUPPORT_MANAGER">SUPPORT_MANAGER</option>
                              <option value="SUPPORT_AGENT">SUPPORT_AGENT</option>
                            </select>
                          </td>
                          <td className="py-2.5 pr-3 font-bold">{assigned.length}</td>
                          <td className="py-2.5 pr-3 text-sky-400 font-bold">{open.length}</td>
                          <td className="py-2.5 pr-3 text-amber-300 font-bold">{pending.length}</td>
                          <td className="py-2.5 pr-3 text-rose-400 font-bold">{overdue.length}</td>
                          <td className="py-2.5 pr-3 text-emerald-400 font-bold">{resolved.length}</td>
                          <td className="py-2.5 pr-3 font-mono">{avgMin}m</td>
                          <td className="py-2.5">
                            <button
                              type="button"
                              disabled={member.id === activeAdmin.id}
                              onClick={() =>
                                void updateStaffMemberRoleOrActive(member.id, {
                                  active: !member.active,
                                }).then(() => setRefreshSignal((s) => s + 1))
                              }
                              className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                                member.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {member.active ? 'Active' : 'Disabled'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. SLA SETTINGS */}
          {section === 'sla' && (
            <AdminSlaSettingsPanel
              slaSettings={slaSettings}
              onUpdated={() => setRefreshSignal((s) => s + 1)}
            />
          )}

          {/* 7. INTEGRATIONS, OUTBOX & WEBHOOKS */}
          {section === 'integrations' && (
            <AdminIntegrationsPanel
              integrations={integrations}
              outboundJobs={outboundJobs}
              webhookEvents={webhookEvents}
              onRefresh={() => setRefreshSignal((s) => s + 1)}
            />
          )}

          {/* 8. BACKUP & MIGRATION */}
          {section === 'migration' && (
            <AdminMigrationPanel
              onExportJsonBackup={handleExportJsonBackup}
              onImported={() => setRefreshSignal((s) => s + 1)}
            />
          )}

          {/* 9. GROWTH MODULES (ADS, REVIEWS, SEO, DNS) */}
          {(section === 'ads' || section === 'reviews' || section === 'seo' || section === 'dns') && (
            <AdminGrowthPanels
              mode={section}
              userId={activeAdmin.id}
              ads={ads}
              reviews={reviews}
              tickets={tickets}
              onRefresh={() => setRefreshSignal((s) => s + 1)}
            />
          )}
        </main>
      </div>

      <NewManualTicketModal
        open={newTicketOpen}
        currentUser={activeAdmin}
        staffList={staffList}
        onClose={() => setNewTicketOpen(false)}
        onCreated={(t) => {
          setSelectedTicketId(t.id);
          setSection('tickets');
          setRefreshSignal((s) => s + 1);
        }}
      />

      <CustomerProfileDrawer
        customerId={activeCustomerId}
        userRole={activeAdmin.role}
        onClose={() => setActiveCustomerId(null)}
        onOpenTicket={(tid) => {
          setActiveCustomerId(null);
          setSelectedTicketId(tid);
          setSection('tickets');
        }}
      />
    </div>
  );
};
