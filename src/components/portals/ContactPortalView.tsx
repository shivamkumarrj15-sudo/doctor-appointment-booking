import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sun,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { usePortalTheme } from '../../lib/portalTheme';
import { supabase } from '../../lib/supabaseClient';
import {
  getStaffSessionState,
  listCustomers,
  listIntegrations,
  listNotifications,
  listStaffProfiles,
  listTickets,
  markAllNotificationsRead,
  markNotificationRead,
  signOutStaff,
  subscribeToCrmRealtime,
} from '../../services/crmService';
import type { StaffSessionState } from '../../services/crmService';
import type {
  CrmNotificationRecord,
  CustomerRecord,
  IntegrationStatusRecord,
  StaffProfile,
  TicketPriority,
  TicketRecord,
  TicketStatus,
} from '../../types/platform';
import { AuthGateCard } from '../crm/AuthGateCard';
import { CustomerProfileDrawer } from '../crm/CustomerProfileDrawer';
import { FollowUpManagerPanel } from '../crm/FollowUpManagerPanel';
import { NewManualTicketModal } from '../crm/NewManualTicketModal';
import { TicketWorkspacePanels } from '../crm/TicketWorkspacePanels';

type PortalNavTab =
  | 'overview'
  | 'inbox'
  | 'all'
  | 'mine'
  | 'unassigned'
  | 'complaints'
  | 'follow_ups'
  | 'customers'
  | 'notifications'
  | 'performance';

export const ContactPortalView: FC = () => {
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

  const isSupportRole =
    session.profile?.role === 'SUPPORT_AGENT' ||
    session.profile?.role === 'SUPPORT_MANAGER';

  if (!session.configured || !session.authenticated || !session.profile || !isSupportRole) {
    return (
      <div className={isLight ? 'portal-theme-light' : ''}>
        <AuthGateCard
          portalTitle="GrowthPulse Customer Support CRM"
          portalSubtitle="Authorized Support Team authentication required (Contact Support Portal only)"
          allowedRoles={['SUPPORT_AGENT', 'SUPPORT_MANAGER']}
          session={session}
          loading={sessionLoading}
          onAuthenticated={() => void refreshSession()}
        />
      </div>
    );
  }

  return (
    <AuthenticatedContactWorkspace
      activeUser={session.profile}
      isLight={isLight}
      toggleTheme={toggleTheme}
      onSignedOut={() => void refreshSession()}
    />
  );
};

const AuthenticatedContactWorkspace: FC<{
  activeUser: StaffProfile;
  isLight: boolean;
  toggleTheme: () => void;
  onSignedOut: () => void;
}> = ({ activeUser, isLight, toggleTheme, onSignedOut }) => {
  const [navTab, setNavTab] = useState<PortalNavTab>('inbox');
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [notifications, setNotifications] = useState<CrmNotificationRecord[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatusRecord[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'ALL'>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const [refreshSignal, setRefreshSignal] = useState(0);
  const [loadError, setLoadError] = useState('');

  // Modals / Drawers
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const viewMap: Record<
      string,
      'inbox' | 'all' | 'mine' | 'unassigned' | 'complaints' | undefined
    > = {
      inbox: 'inbox',
      all: 'all',
      mine: 'mine',
      unassigned: 'unassigned',
      complaints: 'complaints',
      overview: 'all',
      performance: 'all',
    };

    const run = async () => {
      try {
        const [tickRes, profRes, notifRes, custRes] = await Promise.all([
          listTickets({
            view: viewMap[navTab] || 'inbox',
            currentUserId: activeUser.id,
            search: searchQuery,
            status: statusFilter,
            priority: priorityFilter,
            assigneeId: assigneeFilter,
            sort: sortOrder,
            limit: pageSize,
            offset: (page - 1) * pageSize,
          }),
          listStaffProfiles(),
          listNotifications(activeUser.id),
          navTab === 'customers' ? listCustomers(customerSearch) : Promise.resolve([]),
        ]);

        if (!active) return;
        setTickets(tickRes.tickets);
        setTotalTickets(tickRes.total);
        setStaffList(profRes);
        setNotifications(notifRes);
        setLoadError('');
        if (navTab === 'customers') {
          setCustomers(custRes);
        }
        if (!selectedTicketId && tickRes.tickets.length > 0) {
          setSelectedTicketId(tickRes.tickets[0].id);
        }

        if (activeUser.role === 'ADMIN') {
          const ints = await listIntegrations();
          if (active) setIntegrations(ints);
        }
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Failed loading CRM workspace.');
        }
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [
    activeUser.id,
    activeUser.role,
    assigneeFilter,
    customerSearch,
    navTab,
    page,
    priorityFilter,
    refreshSignal,
    searchQuery,
    selectedTicketId,
    sortOrder,
    statusFilter,
  ]);

  useEffect(() => {
    return subscribeToCrmRealtime(() => {
      setRefreshSignal((s) => s + 1);
    });
  }, []);

  const myPerf = useMemo(() => {
    const mine = tickets.filter((t) => t.assigned_to === activeUser.id);
    const open = mine.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length;
    const resolved = mine.filter((t) => ['RESOLVED', 'CLOSED'].includes(t.status)).length;
    const overdue = mine.filter((t) => t.is_overdue && !['RESOLVED', 'CLOSED'].includes(t.status)).length;
    const replied = mine.filter((t) => t.first_human_response_at);
    const avgMin = replied.length
      ? Math.round(
          replied.reduce(
            (sum, t) =>
              sum +
              Math.max(
                0,
                (new Date(t.first_human_response_at!).getTime() - new Date(t.created_at).getTime()) /
                  60_000
              ),
            0
          ) / replied.length
        )
      : 0;
    return { assigned: mine.length, open, resolved, overdue, avgFirstReplyMin: avgMin };
  }, [activeUser.id, tickets]);

  const supportEmailInt = integrations.find((i) => i.integration_key === 'support_email');
  const waInt = integrations.find((i) => i.integration_key === 'whatsapp_business');
  const unreadNotifs = notifications.filter((n) => !n.read_status).length;

  const navItems: Array<{
    id: PortalNavTab;
    label: string;
    icon: FC<{ className?: string }>;
    badge?: number;
    hideForAgent?: boolean;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inbox', label: 'Inbox', icon: Inbox },
    { id: 'all', label: 'All Tickets', icon: Layers },
    { id: 'mine', label: 'Assigned to Me', icon: UserCheck },
    { id: 'unassigned', label: 'Unassigned', icon: UserMinus, hideForAgent: activeUser.role === 'SUPPORT_AGENT' },
    { id: 'complaints', label: 'Complaints', icon: ShieldAlert },
    { id: 'follow_ups', label: 'Follow-ups', icon: CalendarClock },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs || undefined },
    { id: 'performance', label: 'My Performance', icon: BarChart3 },
  ];

  const isTicketWorkspaceTab = ['inbox', 'all', 'mine', 'unassigned', 'complaints'].includes(navTab);

  return (
    <div
      className={`min-h-screen bg-[#070B12] text-white flex flex-col text-xs ${
        isLight ? 'portal-theme-light' : ''
      }`}
    >
      {/* Top CRM Header */}
      <header className="sticky top-0 z-30 bg-[#0A0F1A]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <img src="./brand-mark.svg" alt="GrowthPulse" className="w-7 h-7 rounded-md" />
            <div>
              <div className="font-black text-sm text-white">GrowthPulse Support CRM</div>
              <div className="text-[10px] font-mono text-zinc-400">
                {activeUser.full_name} · {activeUser.role} ·{' '}
                <span className="text-emerald-400">Realtime Active</span>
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
              onClick={toggleTheme}
              title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 inline-flex items-center space-x-1 cursor-pointer"
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
              <span>{isLight ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              onClick={() => setRefreshSignal((s) => s + 1)}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-200 inline-flex items-center space-x-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync</span>
            </button>

            <a
              href="./index.html"
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-300 inline-flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Site</span>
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

        {/* Navigation Tab Bar */}
        <nav
          aria-label="CRM Sections"
          className="max-w-[1440px] mx-auto px-4 pb-2 flex items-center gap-1 overflow-x-auto"
        >
          {navItems
            .filter((item) => !item.hideForAgent)
            .map((item) => {
              const Icon = item.icon;
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setNavTab(item.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-black'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-zinc-950 font-black text-[10px]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 py-5 space-y-5">
        {loadError && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {navTab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Visible Tickets</div>
                <div className="text-2xl font-black text-white mt-1">{totalTickets}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Open Queue</div>
                <div className="text-2xl font-black text-sky-400 mt-1">
                  {tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-amber-400/35">
                <div className="text-amber-300 font-bold">Incomplete</div>
                <div className="text-2xl font-black text-amber-400 mt-1">
                  {tickets.filter((t) => t.completeness_status === 'INCOMPLETE').length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-rose-500/35">
                <div className="text-rose-300 font-bold">Overdue (4h+)</div>
                <div className="text-2xl font-black text-rose-400 mt-1">
                  {tickets.filter((t) => t.is_overdue && !['RESOLVED', 'CLOSED'].includes(t.status)).length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Complaints</div>
                <div className="text-2xl font-black text-white mt-1">
                  {tickets.filter((t) => t.is_complaint).length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Resolved</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">
                  {tickets.filter((t) => ['RESOLVED', 'CLOSED'].includes(t.status)).length}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-sm text-white">Priority Action Queue</h2>
                <button
                  type="button"
                  onClick={() => setNavTab('inbox')}
                  className="text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  Open Inbox Workspace →
                </button>
              </div>
              {tickets.slice(0, 6).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTicketId(t.id);
                    setNavTab('inbox');
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[#0B101B] hover:bg-white/[0.04] border border-white/8 flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <span className="font-mono text-emerald-400 mr-2">{t.ticket_number}</span>
                    <span className="font-bold text-white">{t.customer?.full_name}</span>
                    <span className="text-zinc-400 ml-2">— {t.subject}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-white/10">{t.status}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        t.completeness_status === 'COMPLETE'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-400/20 text-amber-300'
                      }`}
                    >
                      {t.completeness_status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* THREE-PANEL WORKSPACE VIEWS */}
        {isTicketWorkspaceTab && (
          <TicketWorkspacePanels
            tickets={tickets}
            totalTickets={totalTickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={setSelectedTicketId}
            currentUser={activeUser}
            staffList={staffList}
            emailConnected={Boolean(supportEmailInt?.connected)}
            emailProviderLabel={supportEmailInt?.provider_name || 'Check Admin Integration Settings'}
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
            onOpenCustomerProfile={(cid) => setActiveCustomerId(cid)}
            onTicketMutated={() => setRefreshSignal((s) => s + 1)}
            refreshSignal={refreshSignal}
          />
        )}

        {/* FOLLOW-UPS */}
        {navTab === 'follow_ups' && (
          <FollowUpManagerPanel
            currentUserId={activeUser.id}
            onOpenTicket={(tid) => {
              setSelectedTicketId(tid);
              setNavTab('all');
            }}
            refreshSignal={refreshSignal}
          />
        )}

        {/* CUSTOMERS DIRECTORY */}
        {navTab === 'customers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black text-white">Customer Master Directory</h2>
              <input
                type="search"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customer ref, name, email, phone..."
                className="px-3.5 py-2 rounded-xl bg-[#101624] border border-white/12 text-white w-72"
              />
            </div>

            {customers.length === 0 ? (
              <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-zinc-400">
                No accessible customer profiles found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {customers.map((c) => (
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
                      <span className="px-2 py-0.5 rounded bg-white/8 text-[10px]">{c.customer_status}</span>
                    </div>
                    <div className="font-black text-sm text-white">{c.full_name}</div>
                    <div className="text-zinc-400 font-mono truncate">{c.email || c.phone || 'No email/phone'}</div>
                    <div className="text-[10px] text-zinc-500">
                      Last contact: {new Date(c.last_contact_at).toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NOTIFICATIONS */}
        {navTab === 'notifications' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-white">Notifications ({unreadNotifs} unread)</h2>
              <button
                type="button"
                onClick={() =>
                  void markAllNotificationsRead(activeUser.id).then(() =>
                    setRefreshSignal((s) => s + 1)
                  )
                }
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 text-white font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
            </div>

            {notifications.length === 0 ? (
              <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-zinc-400">
                No notifications yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                      n.read_status
                        ? 'bg-[#0C101B] border-white/8 text-zinc-400'
                        : 'bg-[#101624] border-amber-400/40 text-white'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px]">
                          {n.notification_type}
                        </span>
                        <span>{n.title}</span>
                      </div>
                      <p className="text-zinc-300">{n.message}</p>
                      <div className="text-[10px] text-zinc-500 font-mono">
                        {new Date(n.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {n.ticket_id && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTicketId(n.ticket_id);
                            setNavTab('all');
                            void markNotificationRead(n.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-black cursor-pointer"
                        >
                          Open Ticket
                        </button>
                      )}
                      {!n.read_status && (
                        <button
                          type="button"
                          onClick={() =>
                            void markNotificationRead(n.id).then(() =>
                              setRefreshSignal((s) => s + 1)
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 text-zinc-200 cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MY PERFORMANCE */}
        {navTab === 'performance' && (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-white">
              My Verified Support Performance ({activeUser.full_name})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Assigned Total</div>
                <div className="text-2xl font-black text-white mt-1">{myPerf.assigned}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Open</div>
                <div className="text-2xl font-black text-sky-400 mt-1">{myPerf.open}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Overdue</div>
                <div className="text-2xl font-black text-rose-400 mt-1">{myPerf.overdue}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Resolved</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">{myPerf.resolved}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#101624] border border-white/12">
                <div className="text-zinc-400">Avg Human Reply</div>
                <div className="text-2xl font-black text-white mt-1">{myPerf.avgFirstReplyMin}m</div>
              </div>
            </div>
            <p className="text-zinc-400 inline-flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                Calculated dynamically from real database timestamps (excluding automated receipts).
              </span>
            </p>
          </div>
        )}
      </main>

      <NewManualTicketModal
        open={newTicketOpen}
        currentUser={activeUser}
        staffList={staffList}
        onClose={() => setNewTicketOpen(false)}
        onCreated={(ticket) => {
          setSelectedTicketId(ticket.id);
          setNavTab('all');
          setRefreshSignal((s) => s + 1);
        }}
      />

      <CustomerProfileDrawer
        customerId={activeCustomerId}
        userRole={activeUser.role}
        onClose={() => setActiveCustomerId(null)}
        onOpenTicket={(tid) => {
          setActiveCustomerId(null);
          setSelectedTicketId(tid);
          setNavTab('all');
        }}
      />
    </div>
  );
};
